import { Suspense } from "react";
import TierBadge from "@/components/TierBadge";
import { auth } from "@clerk/nextjs/server";
import { eq, sql, count, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import Kanban, { type UnitStat } from "@/components/Kanban";
import MochiLoading from "@/components/MochiLoading";
import GateNotice from "@/components/GateNotice";
import { getTier } from "@/lib/entitlement";
import { canUse } from "@/lib/gating";

// 게이팅 꺼짐(체험기간)에는 전원 공개. 켜지면 Starter 이상 전용.
async function Board() {
  const { tier, signedIn } = await getTier();
  if (!canUse(tier, "planKanban")) {
    return (
      <GateNotice
        requiredTier="starter"
        title="공부 진행 상황 칸반"
        desc="시험일까지 세부 단원별로 어디까지 공부했는지 칸반으로 관리하고, 단원별 정답률을 카드에서 확인해요."
        signedIn={signedIn}
      />
    );
  }
  const { userId } = await auth();
  let stats: UnitStat[] = [];
  if (userId && db) {
    const rows = await db
      .select({
        unit: attempts.unit,
        total: count(),
        correct: sql<number>`count(*) filter (where ${attempts.correct})`,
      })
      .from(attempts)
      .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
      .groupBy(attempts.unit);
    stats = rows.map((r) => ({
      unit: r.unit,
      total: r.total,
      correct: Number(r.correct),
    }));
  }
  return <Kanban stats={stats} />;
}

export default function PlanPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">공부 진행 상황<TierBadge tier="Starter" /></h1>
      <p className="mb-6 mt-2 text-muted">
        시험일까지 세부 단원별로 어디까지 공부했는지 관리해요. 로그인하면
        단원별 정답률이 카드에 표시돼요.
      </p>
      <Suspense fallback={<MochiLoading label="공부 진행 상황을 불러오고 있어요" />}>
        <Board />
      </Suspense>
    </section>
  );
}
