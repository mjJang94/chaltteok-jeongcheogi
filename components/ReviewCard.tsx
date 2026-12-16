import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { eq, asc, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import { reviewSchedule, todayKst } from "@/lib/review";
import Mochi from "./Mochi";

// 홈 오늘 복습 카드: 복습할 문제가 있을 때만 표시
export default async function ReviewCard() {
  const { userId } = await auth();
  if (!userId || !db) return null;

  const rows = await db
    .select({
      questionId: attempts.questionId,
      correct: attempts.correct,
      createdAt: attempts.createdAt,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
    .orderBy(asc(attempts.createdAt));

  const { due } = reviewSchedule(rows, todayKst());
  if (due.length === 0) return null;

  return (
    <section className="mt-10">
      <Link
        href="/review"
        className="flex items-center gap-4 rounded-3xl border border-gold/40 bg-goldsoft p-5 transition hover:-translate-y-0.5"
      >
        <Mochi size={64} mood="happy" />
        <span>
          <b className="block text-lg tracking-tight">
            오늘 복습할 문제 {due.length}개
          </b>
          <span className="text-sm text-muted">
            망각곡선 간격으로 다시 출제됐어요. 지금 풀면 오래 기억나요.
          </span>
        </span>
        <span className="ml-auto shrink-0 rounded-full bg-gold px-4 py-2 text-sm font-extrabold text-[#ffffff]">
          복습하기
        </span>
      </Link>
    </section>
  );
}
