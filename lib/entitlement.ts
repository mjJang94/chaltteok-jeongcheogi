import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { and, desc, eq, gt } from "drizzle-orm";
import { db } from "@/lib/db";
import { entitlements } from "@/lib/db/schema";
import { getAdminUser } from "@/lib/admin";
import { GATING_ENABLED, type Tier } from "@/lib/gating";

// 어드민이 자기 계정 티어를 바꿔 테스트할 때 쓰는 쿠키.
// 어드민 콘솔에서만 설정되고, 어드민 계정일 때만 honoured 된다.
export const ADMIN_TIER_COOKIE = "admin-tier-override";

export type TierInfo = {
  tier: Tier;
  signedIn: boolean;
  isAdmin: boolean;
  /** 어드민 티어 오버라이드 값. 없으면 null(우회 = premium 취급). */
  adminOverride: Tier | null;
};

// 서버에서 현재 사용자의 요금제를 판정한다.
// - 어드민 계정: 요금제 제한을 우회한다(premium 취급). 단, 어드민 콘솔에서
//   티어 오버라이드를 걸면 그 티어 화면을 그대로 테스트할 수 있다.
// - 게이팅 꺼짐: 전부 열린 상태로 취급해 "premium"을 돌려준다.
// - 그 외: 비로그인 free, 유효한 이용권(entitlements)이 있으면 그 plan,
//   없으면 free. 만료된 이용권은 무시한다.
// 종목별 이용권이 원칙이지만 필기/실기 scope를 가리지 않고 가장 높은
// plan을 돌려준다. scope별 세분화는 결제 연동 시점에 다듬는다.
export async function getTier(examId = "jeongcheogi"): Promise<TierInfo> {
  const { userId } = await auth();
  const admin = userId ? await getAdminUser() : null;
  if (admin) {
    const raw = (await cookies()).get(ADMIN_TIER_COOKIE)?.value;
    const override: Tier | null =
      raw === "free" || raw === "starter" || raw === "premium" ? raw : null;
    return {
      tier: override ?? "premium",
      signedIn: true,
      isAdmin: true,
      adminOverride: override,
    };
  }
  if (!GATING_ENABLED)
    return { tier: "premium", signedIn: !!userId, isAdmin: false, adminOverride: null };
  if (!userId || !db)
    return { tier: "free", signedIn: !!userId, isAdmin: false, adminOverride: null };

  const rows = await db
    .select({ plan: entitlements.plan })
    .from(entitlements)
    .where(
      and(
        eq(entitlements.userId, userId),
        eq(entitlements.examId, examId),
        gt(entitlements.expiresAt, new Date())
      )
    )
    .orderBy(desc(entitlements.expiresAt));

  if (rows.some((r) => r.plan === "premium"))
    return { tier: "premium", signedIn: true, isAdmin: false, adminOverride: null };
  if (rows.some((r) => r.plan === "starter"))
    return { tier: "starter", signedIn: true, isAdmin: false, adminOverride: null };
  return { tier: "free", signedIn: true, isAdmin: false, adminOverride: null };
}
