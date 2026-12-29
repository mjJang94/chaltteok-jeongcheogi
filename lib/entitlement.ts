import { auth } from "@clerk/nextjs/server";
import { and, desc, eq, gt } from "drizzle-orm";
import { db } from "@/lib/db";
import { entitlements } from "@/lib/db/schema";
import { GATING_ENABLED, type Tier } from "@/lib/gating";

// 서버에서 현재 사용자의 요금제를 판정한다.
// - 게이팅 꺼짐(체험기간): 전부 열린 상태로 취급해 "premium"을 돌려준다.
//   화면 코드는 canUse()로만 판정하므로 체험기간 동작은 기존과 동일하다.
// - 게이팅 켜짐: 로그인하지 않았으면 free, 유효한 이용권(entitlements)이
//   있으면 그 plan, 없으면 free. 만료된 이용권은 무시한다.
// 종목별 이용권이 원칙이지만, 필기/실기 scope를 가리지 않고 가장 높은
// plan을 돌려준다. scope별 세분화는 결제 연동 시점에 다듬는다.
export async function getTier(examId = "jeongcheogi"): Promise<{
  tier: Tier;
  signedIn: boolean;
}> {
  const { userId } = await auth();
  if (!GATING_ENABLED) return { tier: "premium", signedIn: !!userId };
  if (!userId || !db) return { tier: "free", signedIn: !!userId };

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
    return { tier: "premium", signedIn: true };
  if (rows.some((r) => r.plan === "starter"))
    return { tier: "starter", signedIn: true };
  return { tier: "free", signedIn: true };
}
