"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTier } from "@/lib/useTier";
import { FREE_LIMITS, hasDailySolveLimit } from "@/lib/gating";
import { todaySolvedCount } from "@/lib/studyLog";

/**
 * Free 일일 풀이 한도(하루 30문제) 상태.
 * 게이팅이 꺼져 있거나 유료 티어면 항상 exceeded=false다.
 * 한도는 이 기기의 학습 로그 기준이라 비로그인에게도 적용된다.
 */
export function useDailyLimit() {
  const { tier, loaded } = useTier();
  const [solvedToday, setSolvedToday] = useState(0);

  useEffect(() => {
    const update = () => setSolvedToday(todaySolvedCount());
    update();
    const t = setInterval(update, 5000);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(t);
      window.removeEventListener("focus", update);
    };
  }, []);

  const applies = loaded && hasDailySolveLimit(tier);
  return {
    applies,
    solvedToday,
    limit: FREE_LIMITS.dailySolveLimit,
    exceeded: applies && solvedToday >= FREE_LIMITS.dailySolveLimit,
  };
}

/** 한도에 닿았을 때 풀이 화면 상단에 보여주는 안내. */
export default function DailyLimitNotice() {
  const { exceeded, limit } = useDailyLimit();
  if (!exceeded) return null;
  return (
    <div className="mb-4 rounded-2xl border border-gold bg-goldsoft p-4 text-sm">
      <p className="font-extrabold">
        오늘 무료 풀이 한도 {limit}문제를 다 풀었어요
      </p>
      <p className="mt-1 text-muted">
        내일 자정에 한도가 다시 열려요. Starter 패스부터는 하루 한도 없이
        전체 문제를 풀 수 있어요.
      </p>
      <Link
        href="/pricing"
        className="mt-2 inline-block font-extrabold text-gold hover:underline"
      >
        요금제 보기
      </Link>
    </div>
  );
}
