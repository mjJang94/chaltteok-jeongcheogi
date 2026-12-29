import { Suspense } from "react";
import { Show, SignInButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { eq, asc, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import { QUESTIONS } from "@/lib/questions";
import { reviewSchedule, todayKst } from "@/lib/review";
import ExamList from "@/components/ExamList";
import MochiLoading from "@/components/MochiLoading";
import TierBadge from "@/components/TierBadge";
import EmptyState from "@/components/EmptyState";
import GateNotice from "@/components/GateNotice";
import { getTier } from "@/lib/entitlement";
import { canUse } from "@/lib/gating";

const STAGE_LABEL = ["틀린 문제 복습", "3일 뒤 복습", "7일 뒤 복습", "14일 뒤 마지막 복습"];

async function ReviewContent() {
  const { tier, signedIn } = await getTier();
  if (!canUse(tier, "reviewSchedule")) {
    return (
      <GateNotice
        requiredTier="premium"
        title="망각곡선 자동 복습"
        desc="틀린 문제를 1일, 3일, 7일, 14일 간격으로 다시 출제해요. 맞힐수록 간격이 길어져요."
        signedIn={signedIn}
      />
    );
  }
  const { userId } = await auth();
  if (!userId || !db) {
    return (
      <EmptyState
        title="문제를 풀면 복습 일정이 쌓여요"
        desc="틀린 문제를 망각곡선 간격으로 다시 출제해요."
      />
    );
  }

  const rows = await db
    .select({
      questionId: attempts.questionId,
      correct: attempts.correct,
      createdAt: attempts.createdAt,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
    .orderBy(asc(attempts.createdAt));

  const { due, upcoming } = reviewSchedule(rows, todayKst());
  const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
  const dueQuestions = due
    .map((d) => byId.get(d.questionId))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  return (
    <>
      <div className="mt-6 grid grid-cols-3 gap-3.5">
        <div className="rounded-3xl border border-gold/40 bg-goldsoft p-5 text-center">
          <b className="block text-2xl">{due.length}개</b>
          <span className="text-[13px] text-muted">오늘 복습할 문제</span>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5 text-center">
          <b className="block text-2xl">{upcoming.length}개</b>
          <span className="text-[13px] text-muted">복습 예정</span>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5 text-center">
          <b className="block text-2xl">
            {upcoming[0] ? upcoming[0].dueDate.slice(5).replace("-", "/") : "-"}
          </b>
          <span className="text-[13px] text-muted">다음 복습일</span>
        </div>
      </div>

      {dueQuestions.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="오늘 복습할 문제가 없어요"
            desc={
              upcoming.length > 0
                ? "복습 예정일에 다시 와주세요. 그때 찹쌀이가 기다리고 있을게요."
                : "문제를 풀다가 틀리면 여기에 복습 일정이 생겨요."
            }
            mood="happy"
          />
        </div>
      ) : (
        <>
          <p className="mb-5 mt-6 text-sm text-muted">
            {due
              .slice(0, 3)
              .map((d) => STAGE_LABEL[d.stage])
              .filter((v, i, a) => a.indexOf(v) === i)
              .join(" · ")}
            {due.some((d) => d.overdueDays > 0) &&
              " · 밀린 복습부터 풀어요"}
          </p>
          <ExamList
            questions={dueQuestions}
            allowWriteMode
            setLabel="오늘의 복습"
          />
        </>
      )}
    </>
  );
}

export default function ReviewPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        망각곡선 복습
        <TierBadge tier="Premium" />
      </h1>
      <p className="mt-2 text-muted">
        틀린 문제를 1일, 3일, 7일, 14일 간격으로 다시 출제해요. 맞힐수록
        간격이 길어지고, 마지막까지 맞히면 졸업이에요.
      </p>
      <Show when="signed-out">
        <div className="mt-8 rounded-3xl border border-line bg-card p-7 text-center">
          <p className="font-bold">로그인하면 내 기록으로 복습 일정을 짜드려요</p>
          <SignInButton mode="modal">
            <button className="mt-4 cursor-pointer rounded-2xl bg-gold px-6 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]">
              로그인하기
            </button>
          </SignInButton>
        </div>
      </Show>
      <Show when="signed-in">
        <Suspense fallback={<MochiLoading label="복습 일정 확인 중" />}>
          <ReviewContent />
        </Suspense>
      </Show>
    </section>
  );
}
