import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import { QUESTIONS } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import Quiz from "@/components/Quiz";

async function WrongList() {
  const { userId } = await auth();
  if (!userId) {
    return (
      <p className="mt-6 rounded-3xl border border-line bg-card p-8 text-center text-muted">
        로그인하면 틀린 문제가 여기에 모여요.
      </p>
    );
  }
  if (!db) {
    return (
      <p className="mt-6 rounded-3xl border border-line bg-card p-8 text-center text-muted">
        기록 저장소가 아직 연결되지 않았어요.
      </p>
    );
  }

  const rows = await db
    .select()
    .from(attempts)
    .where(eq(attempts.userId, userId))
    .orderBy(desc(attempts.createdAt))
    .limit(500);

  // 문제별 최신 기록만 남기고, 최신이 오답인 문제만 오답노트에 올린다.
  const latest = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    if (!latest.has(row.questionId)) latest.set(row.questionId, row);
  }
  const wrongIds = [...latest.values()]
    .filter((r) => !r.correct)
    .map((r) => r.questionId);
  const wrongQuestions = QUESTIONS.filter((q) => wrongIds.includes(q.id));

  if (wrongQuestions.length === 0) {
    return (
      <p className="mt-6 rounded-3xl border border-line bg-card p-8 text-center text-muted">
        아직 오답이 없어요. 문제를 풀면 틀린 문제가 자동으로 모여요.
      </p>
    );
  }

  return (
    <>
      <p className="mb-4 mt-2 text-muted">
        틀린 문제 {wrongQuestions.length}개예요. 다시 풀어서 맞히면 목록에서
        사라져요.
      </p>
      <div className="mb-6 flex flex-wrap gap-2">
        {wrongQuestions.map((q) => (
          <span
            key={q.id}
            className="rounded-full bg-coral/15 px-3 py-1 text-xs font-bold text-coral"
          >
            {SUBJECTS.find((s) => s.id === q.subjectId)?.name} · {q.unit}
          </span>
        ))}
      </div>
      <Quiz questions={wrongQuestions} />
    </>
  );
}

export default function WrongPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">오답노트</h1>
      <Suspense fallback={<p className="mt-6 text-muted">불러오는 중…</p>}>
        <WrongList />
      </Suspense>
      <p className="mt-6 text-sm">
        <Link href="/my" className="font-bold text-gold hover:underline">
          내 기록으로 돌아가기
        </Link>
      </p>
    </section>
  );
}
