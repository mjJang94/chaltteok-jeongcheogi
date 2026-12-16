import { Suspense } from "react";
import TierBadge from "@/components/TierBadge";
import { auth } from "@clerk/nextjs/server";
import { eq, sql, count, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import Kanban, { type UnitStat } from "@/components/Kanban";
import MochiLoading from "@/components/MochiLoading";

// 체험기간: 전원 공개. 요금제 활성화 시 Starter 이상 전용으로 잠글 것.
async function Board() {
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
