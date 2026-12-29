"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Mochi from "@/components/Mochi";
import { dailyQuestions } from "@/lib/daily";
import {
  loadStudyLog,
  studyStreak,
  todayKstKey,
  dueConceptSlugs,
} from "@/lib/studyLog";

// 홈 습관 장치: 연속 학습일, 오늘 푼 문제, 오늘의 미션 진행.
// 기기 로그(localStorage) 기준이라 비로그인도 보인다.
export default function HabitCard() {
  const [state, setState] = useState<{
    streak: number;
    todayCount: number;
    missionDone: number;
    missionTotal: number;
    dueCards: number;
  } | null>(null);

  useEffect(() => {
    const log = loadStudyLog();
    const todayIds = new Set(log.days[todayKstKey()] ?? []);
    const daily = dailyQuestions();
    requestAnimationFrame(() =>
      setState({
        streak: studyStreak(log),
        todayCount: todayIds.size,
        missionDone: daily.filter((q) => todayIds.has(q.id)).length,
        missionTotal: daily.length,
        dueCards: dueConceptSlugs(log).length,
      })
    );
  }, []);

  if (!state) return null;
  const missionComplete = state.missionDone >= state.missionTotal;

  return (
    <section className="mb-10 rounded-[28px] border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <Mochi size={64} mood={missionComplete ? "celebrate" : "happy"} />
        <div className="min-w-0 flex-1">
          <b className="text-lg tracking-tight">
            {missionComplete
              ? "오늘의 미션 완료! 찹쌀이가 기뻐해요"
              : state.todayCount > 0
                ? "좋아요, 오늘도 찰싹 붙는 중이에요"
                : "오늘 첫 문제를 풀어볼까요?"}
          </b>
          <p className="mt-0.5 text-sm text-muted">
            {state.streak > 0
              ? `${state.streak}일 연속 학습 중`
              : "오늘 풀면 연속 학습이 시작돼요"}
            {state.streak >= 7
              ? " · 일주일 배지 달성"
              : state.streak >= 3
                ? " · 3일 배지 달성"
                : ""}
          </p>
        </div>
        <Link
          href={missionComplete ? "/flashcards" : "/quiz"}
          className="rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
        >
          {missionComplete ? "오답 개념 카드 보기" : "오늘의 문제 풀기"}
        </Link>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl bg-bg2 px-2 py-3.5">
          <b className="block text-xl">{state.streak}일</b>
          <span className="text-xs font-bold text-muted">연속 학습</span>
        </div>
        <div className="rounded-2xl bg-bg2 px-2 py-3.5">
          <b className="block text-xl">{state.todayCount}개</b>
          <span className="text-xs font-bold text-muted">오늘 푼 문제</span>
        </div>
        <div className="rounded-2xl bg-bg2 px-2 py-3.5">
          <b className="block text-xl">
            {state.missionDone}/{state.missionTotal}
          </b>
          <span className="text-xs font-bold text-muted">오늘의 미션</span>
        </div>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-bg2"
        role="progressbar"
        aria-label="오늘의 미션 진행률"
        aria-valuenow={state.missionDone}
        aria-valuemin={0}
        aria-valuemax={state.missionTotal}
      >
        <div
          className="h-full rounded-full bg-gold transition-all"
          style={{
            width: `${Math.min(100, (state.missionDone / state.missionTotal) * 100)}%`,
          }}
        />
      </div>
      {state.dueCards > 0 && (
        <p className="mt-3 text-sm text-muted">
          복습할 오답 개념 카드가 {state.dueCards}장 있어요.{" "}
          <Link href="/flashcards" className="font-extrabold text-gold">
            플래시카드에서 보기
          </Link>
        </p>
      )}
    </section>
  );
}
