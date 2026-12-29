import { NextResponse } from "next/server";
import { getTier } from "@/lib/entitlement";
import { GATING_ENABLED } from "@/lib/gating";

// 클라이언트 컴포넌트(북마크·커리큘럼·플래시카드·일일 한도)가 요금제를
// 확인할 때 쓴다. 게이팅이 꺼져 있으면 tier는 premium으로 내려가 전부 열리고,
// 어드민 계정은 우회(premium) 또는 콘솔에서 건 티어 오버라이드로 내려간다.
export async function GET() {
  const { tier, signedIn, isAdmin, adminOverride } = await getTier();
  return NextResponse.json(
    { gating: GATING_ENABLED, tier, signedIn, isAdmin, adminOverride },
    { headers: { "Cache-Control": "no-store" } }
  );
}
