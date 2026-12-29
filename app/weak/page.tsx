import { Suspense } from "react";
import { Show, SignInButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { eq, sql, count, desc, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import { weakUnits, weakSet, predict } from "@/lib/weak";
import ExamList from "@/components/ExamList";
import MochiLoading from "@/components/MochiLoading";
import TierBadge from "@/components/TierBadge";
import GateNotice from "@/components/GateNotice";
import { getTier } from "@/lib/entitlement";
import { canUse } from "@/lib/gating";

async function WeakContent() {
  const { tier, signedIn } = await getTier();
  if (!canUse(tier, "weakAnalysis")) {
    return (
      <GateNotice
        requiredTier="premium"
        title="약점 분석과 맞춤 출제"
        desc="푼 기록을 분석해 약점 단원과 예상 점수를 보여주고, 약한 단원만 골라 맞춤 문제를 출제해요."
        signedIn={signedIn}
      />
    );
  }
  const { userId } = await auth();
  if (!userId || !db) {
    return (
      <p className="mt-4 text-sm text-muted">
        {db
          ? "문제를 풀면 약점 분석이 여기에 쌓여요."
          : "기록 저장소가 아직 연결되지 않았어요."}
      </p>
    );
  }

  const unitRows = await db
    .select({
      unit: attempts.unit,
      total: count(),
      correct: sql<number>`count(*) filter (where ${attempts.correct})`,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
    .groupBy(attempts.unit);

  const subjectRows = await db
    .select({
      subjectId: attempts.subjectId,
      total: count(),
      correct: sql<number>`count(*) filter (where ${attempts.correct})`,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
    .groupBy(attempts.subjectId);

  const recent = await db
    .select({ questionId: attempts.questionId, correct: attempts.correct })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
    .orderBy(desc(attempts.createdAt))
    .limit(1000);
  const latest = new Map<string, boolean>();
  for (const r of recent) {
    if (!latest.has(r.questionId)) latest.set(r.questionId, r.correct);
  }

  const weak = weakUnits(
    unitRows.map((r) => ({ unit: r.unit, total: r.total, correct: Number(r.correct) }))
  );
  const pred = predict(
    subjectRows.map((r) => ({
      subjectId: r.subjectId,
      total: r.total,
      correct: Number(r.correct),
    }))
  );
  const set = weakSet(weak, latest);
  const totalAttempts = unitRows.reduce((a, r) => a + r.total, 0);

  return (
    <>
      {/* 점수 예측 */}
      <div className="mt-6 rounded-3xl border border-line bg-card p-6">
        <div className="flex flex-wrap items-center gap-2">
          <b className="text-lg">점수 예측</b>
          <span className="rounded-full bg-bg2 px-2.5 py-1 text-xs font-bold text-muted">
            기록 {totalAttempts}문제 기준 · 신뢰도 {pred.confidence}
          </span>
        </div>
        {pred.confidence === "부족" && (
          <p className="mt-2 text-sm text-muted">
            아직 기록이 적어서 예측이 흔들릴 수 있어요. 30문제 이상 풀면
            더 정확해져요.
          </p>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-bg2 p-4">
            <p className="text-sm font-bold text-muted">필기 예상 평균</p>
            <p className="mt-1 text-3xl font-extrabold">
              {pred.writtenAvg !== null ? `${pred.writtenAvg}점` : "분석 중"}
            </p>
            <div className="mt-3 grid gap-1.5 text-sm">
              {pred.written.map((w) => (
                <div key={w.subject} className="flex justify-between">
                  <span className="text-muted">{w.subject}</span>
                  <b
                    className={
                      w.rate !== null && w.rate < 40 ? "text-coral" : ""
                    }
                  >
                    {w.rate !== null
                      ? `${w.rate}점${w.rate < 40 ? " 과락 위험" : ""}`
                      : `${w.total}문제 풀이`}
                  </b>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-faint">
              합격 기준 과목별 40점 이상, 평균 60점 이상
            </p>
          </div>
          <div className="rounded-2xl bg-bg2 p-4">
            <p className="text-sm font-bold text-muted">실기 예상 점수</p>
            <p className="mt-1 text-3xl font-extrabold">
              {pred.practicalRate !== null
                ? `${pred.practicalRate}점`
                : "분석 중"}
            </p>
            <p className="mt-3 text-sm text-muted">
              실기 문제 {pred.practicalTotal}개 기록 기준이에요. 주관식 직접
              입력으로 풀면 실제 시험과 더 비슷하게 예측돼요.
            </p>
            <p className="mt-3 text-xs text-faint">합격 기준 60점 이상</p>
          </div>
        </div>
      </div>

      {/* 약점 단원 */}
      <div className="mt-4 rounded-3xl border border-line bg-card p-6">
        <b className="text-lg">약점 단원</b>
        {weak.length === 0 ? (
          <p className="mt-2 text-sm text-muted">
            단원마다 2문제 이상 풀면 약점이 보여요.
          </p>
        ) : (
          <div className="mt-4 grid gap-2.5">
            {weak.slice(0, 5).map((w) => (
              <div key={w.unit} className="flex items-center gap-3">
                <span className="w-28 shrink-0 truncate text-sm font-bold">
                  {w.unit}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-bg2">
                  <div
                    className={`h-full rounded-full ${w.rate < 50 ? "bg-coral" : "bg-gold"}`}
                    style={{ width: `${w.rate}%` }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right text-sm font-bold text-muted">
                  정답률 {w.rate}% ({w.total}문제)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 약점 맞춤 출제 */}
      <h2 className="mb-1 mt-10 text-2xl font-extrabold tracking-tight">
        약점 맞춤 출제
      </h2>
      <p className="mb-5 text-sm text-muted">
        약점 단원에서 틀렸거나 아직 안 푼 문제를 우선으로 20문제를 골랐어요.
      </p>
      <ExamList questions={set} allowWriteMode timeLimitSec={1800} setLabel="약점 맞춤 출제" />
    </>
  );
}

export default function WeakPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        약점 맞춤
        <TierBadge tier="Premium" />
      </h1>
      <p className="mt-2 text-muted">
        푼 기록을 분석해 약점 단원과 예상 점수를 보여주고, 맞춤 문제를
        출제해요.
      </p>
      <Show when="signed-out">
        <div className="mt-8 rounded-3xl border border-line bg-card p-7 text-center">
          <p className="font-bold">로그인하면 내 기록으로 분석해 드려요</p>
          <SignInButton mode="modal">
            <button className="mt-4 cursor-pointer rounded-2xl bg-gold px-6 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]">
              로그인하기
            </button>
          </SignInButton>
        </div>
      </Show>
      <Show when="signed-in">
        <Suspense fallback={<MochiLoading label="약점 분석 중" />}>
          <WeakContent />
        </Suspense>
      </Show>
    </section>
  );
}
