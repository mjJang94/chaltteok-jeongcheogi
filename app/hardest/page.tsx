import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { eq, sql, count } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import { QUESTIONS } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import MochiLoading from "@/components/MochiLoading";

export const metadata: Metadata = {
  title: "오답률 TOP 문제",
  description:
    "찰떡정처기 수험생들이 가장 많이 틀린 문제를 실제 풀이 기록 집계로 보여줘요.",
};

// 순위에 올리려면 최소 이만큼은 풀린 문제여야 한다. 표본이 적으면 순위가 흔들린다.
const MIN_ATTEMPTS = 5;
const TOP_N = 30;

function questionHref(q: (typeof QUESTIONS)[number]) {
  return q.kind === "written"
    ? `/mock/cbt?q=${q.id}#q-${q.id}`
    : q.round
      ? `/past/set?round=${encodeURIComponent(q.round)}#q-${q.id}`
      : `/past/set#q-${q.id}`;
}

async function HardestList() {
  await connection();
  if (!db) {
    return (
      <p className="rounded-3xl border border-line bg-card p-6 text-muted">
        풀이 기록 저장소가 아직 연결되지 않아 순위를 만들 수 없어요.
      </p>
    );
  }

  const [summary] = await db
    .select({ total: count() })
    .from(attempts)
    .where(eq(attempts.examId, "jeongcheogi"));
  const totalAttempts = summary?.total ?? 0;

  const rows = await db
    .select({
      questionId: attempts.questionId,
      total: count(),
      correct: sql<number>`count(*) filter (where ${attempts.correct})`,
    })
    .from(attempts)
    .where(eq(attempts.examId, "jeongcheogi"))
    .groupBy(attempts.questionId);

  const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
  const ranked = rows
    .filter((r) => r.total >= MIN_ATTEMPTS && byId.has(r.questionId))
    .map((r) => ({
      question: byId.get(r.questionId)!,
      total: r.total,
      wrongRate: Math.round(((r.total - Number(r.correct)) / r.total) * 100),
    }))
    .sort((a, b) => b.wrongRate - a.wrongRate || b.total - a.total)
    .slice(0, TOP_N);

  if (ranked.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-card p-6">
        <b className="text-lg">아직 순위를 만들 만큼 기록이 쌓이지 않았어요</b>
        <p className="mt-2 leading-relaxed text-muted">
          지금까지 쌓인 풀이 기록은 {totalAttempts.toLocaleString()}건이에요.
          한 문제가 최소 {MIN_ATTEMPTS}번 이상 풀려야 순위에 올라요. 표본이
          적은 순위는 믿을 수 없어서, 기록이 쌓이면 그때부터 보여줄게요.
          로그인하고 문제를 풀면 기록이 쌓여요.
        </p>
        <Link
          href="/mock/cbt"
          className="mt-4 inline-block rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
        >
          문제 풀러 가기
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-5 text-sm text-muted">
        실제 풀이 기록 {totalAttempts.toLocaleString()}건 집계 · 최소{" "}
        {MIN_ATTEMPTS}번 이상 풀린 문제만 순위에 올려요.
      </p>
      <ol className="grid gap-3">
        {ranked.map(({ question: q, total, wrongRate }, i) => (
          <li key={q.id}>
            <Link
              href={questionHref(q)}
              className="flex flex-wrap items-center gap-3 rounded-3xl border border-line bg-card px-5 py-4 transition hover:border-gold"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                  i < 3 ? "bg-coral text-[#ffffff]" : "bg-bg2 text-muted"
                }`}
              >
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="mb-1 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-goldsoft px-2.5 py-0.5 text-xs font-bold text-gold">
                    {q.kind === "written" ? "필기" : "실기"} ·{" "}
                    {SUBJECTS.find((s) => s.id === q.subjectId)?.name} · {q.unit}
                  </span>
                  <span className="rounded-full bg-bg2 px-2.5 py-0.5 text-xs font-bold text-muted">
                    난이도 {q.difficulty}
                  </span>
                </span>
                <span className="block truncate font-semibold">{q.question}</span>
              </span>
              <span className="shrink-0 text-right">
                <b className="block text-lg text-coral">오답률 {wrongRate}%</b>
                <span className="text-xs font-bold text-faint">{total}번 풀이</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function HardestPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">오답률 TOP 문제</h1>
      <p className="mb-6 mt-2 text-muted">
        수험생들이 가장 많이 틀린 문제예요. 눌러서 바로 풀어보고 해설까지
        확인하세요. 개인 기록은 보여주지 않고 전체 집계만 써요.
      </p>
      <Suspense fallback={<MochiLoading label="오답률을 집계하고 있어요" />}>
        <HardestList />
      </Suspense>
    </section>
  );
}
