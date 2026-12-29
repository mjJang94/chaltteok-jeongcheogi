import { Suspense } from "react";
import TierBadge from "@/components/TierBadge";
import { ExamName, ExamShort, ExamHeroBadge } from "@/components/ExamName";
import Link from "next/link";
import { connection } from "next/server";
import MochiLoading from "@/components/MochiLoading";
import Mochi from "@/components/Mochi";
import Quiz from "@/components/Quiz";
import DdayCards from "@/components/DdayCards";
import ContinueCard from "@/components/ContinueCard";
import ReviewCard from "@/components/ReviewCard";
import HabitCard from "@/components/HabitCard";
import { QUESTIONS } from "@/lib/questions";
import { dailyQuestions } from "@/lib/daily";
import { SUBJECTS } from "@/lib/subjects";
import { getTier } from "@/lib/entitlement";
import { FREE_LIMITS, GATING_ENABLED } from "@/lib/gating";

const CARD_GROUPS = [
  {
    label: "필기",
    cards: [
      { href: "/mock", title: "필기 모의고사", desc: "출제 빈도 높은 문제만 추려서", icon: "◉" },
      { href: "/mock/cbt", title: "필기 CBT", desc: "문제은행에서 계속 풀어보기", icon: "▦" },
    ],
  },
  {
    label: "실기",
    cards: [
      { href: "/practical-mock", title: "실기 모의고사", desc: "이론과 코딩 섞은 20문제", icon: "✎" },
      { href: "/past", title: "실기 기출", desc: "기출 개념 응용 문제", icon: "▤" },
      { href: "/theory", title: "실기 이론", desc: "단답형 핵심 이론", icon: "☰" },
      { href: "/coding", title: "실기 코딩", desc: "C·Java·Python·SQL 실행 검증", icon: "</>" },
    ],
  },
  {
    label: "공통",
    cards: [
      { href: "/plan", title: "공부 진행 상황", desc: "필기·실기 단원별 칸반", icon: "▥" },
      { href: "/my/wrong", title: "오답노트", desc: "틀린 문제만 모아서 다시 풀기", icon: "↺" },
    ],
  },
];

export default function Home() {
  const latest = [...QUESTIONS].slice(-8).reverse();

  return (
    <>
      <section className="grid items-center gap-6 py-6 sm:gap-9 sm:py-10 md:grid-cols-[1.15fr_.85fr] md:py-14">
        <div>
          <span className="mb-4 inline-block rounded-full bg-goldsoft px-3 py-1.5 text-xs font-bold text-gold sm:mb-5 sm:px-3.5 sm:text-[13px]">
            <ExamHeroBadge count={QUESTIONS.length} />
          </span>
          <h1 className="text-[32px] font-extrabold leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
            합격에 <em className="not-italic text-gold">찰싹</em> 붙는
            <br />
            <ExamName /> 준비
          </h1>
          <p className="mt-4 max-w-lg text-[15px] text-muted sm:mt-5 sm:text-[17px]">
            모의고사부터 실기 기출, 이론, 코딩까지. 필기부터 실기까지
            한곳에서 준비해요.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:gap-3">
            <Link
              href="/quiz"
              prefetch={true}
              className="rounded-2xl bg-gold px-4 py-3.5 text-center font-extrabold text-[#ffffff] hover:bg-[#5b9bff] sm:px-6"
            >
              오늘의 문제 풀기
            </Link>
            <Link
              href="/plan"
              prefetch={true}
              className="rounded-2xl border-[1.5px] border-line px-4 py-3.5 text-center font-extrabold hover:border-gold hover:text-gold sm:px-6"
            >
              내 공부 플랜 보기
            </Link>
          </div>
        </div>
        <div className="rounded-[28px] border border-line bg-gradient-to-br from-card2 to-card p-5 text-center sm:p-7">
          <div className="flex justify-center">
            <Mochi size={140} />
          </div>
          <p className="mt-2 text-xl font-extrabold">찹쌀이</p>
          <p className="mt-1 text-sm text-muted">
            &ldquo;오늘 문제 풀었어? 합격에 찰싹 붙자!&rdquo;
          </p>
          <DdayCards />
        </div>
      </section>

      <HabitCard />

      <section>
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight">
          무엇을 공부할까요?
        </h2>
        {CARD_GROUPS.map((g) => (
          <div key={g.label} className="mb-6">
            <p className="mb-2.5 text-sm font-extrabold tracking-wide text-gold">
              {g.label}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-3">
              {g.cards.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              prefetch={true}
              className="rounded-3xl border border-line bg-card p-4 transition hover:-translate-y-0.5 hover:border-gold sm:p-6"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-goldsoft text-lg font-extrabold text-gold">
                {c.icon}
              </span>
              <b className="mt-3 block text-lg tracking-tight">{g.label !== "공통" && <><ExamShort /> </>}{c.title}</b>
              <span className="mt-1 block text-sm text-muted">{c.desc}</span>
              </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <h2 className="text-2xl font-extrabold tracking-tight">
            새로 업데이트된 문제
          </h2>
          <p className="text-sm text-muted">
            매일 새 문제가 추가돼요 · 전체 {QUESTIONS.length}개
          </p>
          <Link
            href="/updates"
            className="ml-auto rounded-full bg-card px-4 py-2 text-sm font-bold text-muted transition hover:bg-goldsoft hover:text-gold"
          >
            더보기
          </Link>
        </div>
        <div className="grid gap-3">
          {latest.map((q) => (
            <Link
              key={q.id}
              href="/quiz"
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card px-5 py-4 transition hover:border-gold"
            >
              <span className="rounded-full bg-coral/15 px-2.5 py-1 text-xs font-extrabold text-coral">
                NEW
              </span>
              <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-bold text-gold">
                {q.kind === "written" ? "필기" : "실기"} ·{" "}
                {SUBJECTS.find((s) => s.id === q.subjectId)?.name} · {q.unit}
              </span>
              <p className="min-w-0 flex-1 truncate font-semibold">
                {q.question}
              </p>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                  q.difficulty === "쉬움"
                    ? "bg-leaf/15 text-leaf"
                    : q.difficulty === "어려움"
                      ? "bg-coral/15 text-coral"
                      : "bg-goldsoft text-gold"
                }`}
              >
                난이도 {q.difficulty}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Suspense fallback={null}>
        <ReviewCard />
      </Suspense>
      <ContinueCard />

      <section className="mt-12">
        <div className="mb-5 flex flex-wrap items-end gap-3">
          <h2 className="text-2xl font-extrabold tracking-tight">
            오늘의 찰떡 문제
            <TierBadge tier="Starter" note="10문제 전부" />
          </h2>
          <p className="text-sm text-muted">매일 자정에 새 세트로 바뀌어요</p>
        </div>
        <Suspense fallback={<MochiLoading label="오늘의 문제를 준비하고 있어요" />}>
          <DailyQuiz />
        </Suspense>
      </section>

      <section className="mt-12">
        <h2 className="mb-5 text-2xl font-extrabold tracking-tight">
          문제 품질을 지키는 방법
        </h2>
        <div className="grid gap-3.5 md:grid-cols-3">
          {[
            [
              "코딩 문제는 실행 검증",
              "C·Java·Python·SQL 문제는 실제로 코드를 실행해 정답을 확인한 뒤에만 출제해요.",
            ],
            [
              "기출 개념 기반 응용",
              "기출 출제 경향을 분석해 숫자·조건·상황을 바꾼 자체 제작 문제예요. 해설도 직접 써요.",
            ],
            [
              "오류 신고와 즉시 수정",
              "문제마다 신고 버튼이 있고, 정답률이 비정상적인 문제는 자동으로 점검 대상이 돼요.",
            ],
          ].map(([title, body]) => (
            <div
              key={title}
              className="rounded-3xl border border-line bg-card p-6"
            >
              <h3 className="mb-1.5 font-bold">{title}</h3>
              <p className="text-sm text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

// 오늘의 문제는 날짜마다 바뀌므로 요청 시점에 뽑는다
async function DailyQuiz() {
  await connection();
  const all = dailyQuestions();
  // 게이팅 켜짐 + Free: 오늘의 문제는 하루 5문제까지 (요금제 표와 동일).
  if (GATING_ENABLED) {
    const { tier } = await getTier();
    if (tier === "free") {
      return <Quiz questions={all.slice(0, FREE_LIMITS.dailyQuestions)} />;
    }
  }
  return <Quiz questions={all} />;
}
