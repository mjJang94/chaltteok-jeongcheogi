"use client";

import Link from "next/link";
import TierBadge from "@/components/TierBadge";
import { PRE_MOCK, FINAL_MOCK, PRE_MOCK_SANGI, FINAL_MOCK_SANGI } from "@/lib/mockSets";
import { useExamType, EXAM_LABEL } from "@/lib/exam";

const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020];

export default function MockPage() {
  const [examType] = useExamType();
  const sangi = examType === "sangi";
  const pre = sangi ? PRE_MOCK_SANGI : PRE_MOCK;
  const final = sangi ? FINAL_MOCK_SANGI : FINAL_MOCK;
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">{EXAM_LABEL[examType]} 필기 모의고사<TierBadge tier="Starter" note="무제한" /></h1>
      <p className="mb-6 mt-2 text-muted">
        {sangi
          ? "산업기사 3과목 구성으로 출제 빈도가 높은 문제만 추렸어요. 실제 시험은 60문항 90분, 과목별 40점 이상·평균 60점 이상 합격이에요."
          : "출제 빈도가 높은 문제만 추려 엄선한 세트예요. 실제 시험은 80문항 2시간, 과목별 40점 이상·평균 60점 이상 합격이에요."}{" "}
        문제은행에서 계속 풀고 싶으면 필기 CBT를 이용하세요.
      </p>

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/mock/pre"
          className="rounded-3xl border border-line bg-card p-6 transition hover:-translate-y-0.5"
        >
          <span className="rounded-full bg-mint/15 px-2.5 py-1 text-xs font-extrabold text-mint">
            진단용
          </span>
          <b className="mt-3 block text-xl tracking-tight">사전 모의고사</b>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            공부 시작 전에 현재 실력을 점검해요. 과목별 5문항, 쉬움·보통
            난이도에서 자주 출제되는 주제 위주로 {pre.length}문항을
            엄선했어요.
          </p>
          <span className="mt-4 inline-block rounded-2xl bg-bg2 px-5 py-3 font-extrabold text-ink">
            풀러 가기
          </span>
        </Link>
        <Link
          href="/mock/final"
          className="rounded-3xl border border-gold/40 bg-goldsoft p-6 transition hover:-translate-y-0.5"
        >
          <span className="rounded-full bg-coral/15 px-2.5 py-1 text-xs font-extrabold text-coral">
            실전용
          </span>
          <b className="mt-3 block text-xl tracking-tight">파이널 모의고사</b>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            시험 직전 최종 점검이에요. 과목별 5문항, {sangi ? "보통·쉬움" : "어려움·보통"} 난이도에서
            자주 출제되는 주제 위주로 {final.length}문항을 엄선했어요.
            사전 세트와 겹치지 않아요.
          </p>
          <span className="mt-4 inline-block rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff]">
            풀러 가기
          </span>
        </Link>
      </div>

      <h2 className="mb-1 text-xl font-extrabold tracking-tight">
        연도별 기출 응용 세트
      </h2>
      <p className="mb-4 text-sm text-muted">
        필기 CBT 문제는 공단이 공개하지 않아요. 회차별 출제 경향을 분석해
        같은 주제·유형의 자체 제작 응용 문제로 채워 나갈게요.
      </p>
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {YEARS.map((year) => (
          <div
            key={year}
            className="rounded-3xl border border-line bg-card p-6 opacity-80"
          >
            <div className="flex items-center gap-2">
              <b className="text-lg tracking-tight">{year}년 기출 응용</b>
              {year === 2026 ? (
                <span className="rounded-full bg-coral/15 px-2.5 py-1 text-xs font-extrabold text-coral">
                  업데이트 예정
                </span>
              ) : (
                <span className="rounded-full bg-bg2 px-2.5 py-1 text-xs font-bold text-faint">
                  준비 중
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-muted">
              {year === 2026
                ? "최신 회차부터 응용 세트를 만들고 있어요."
                : "회차별 응용 세트를 준비하고 있어요."}
            </p>
            <div className="mt-4 flex gap-2">
              {[1, 2, 3].map((round) => (
                <span
                  key={round}
                  className="rounded-full bg-bg2 px-3 py-1.5 text-[13px] font-bold text-faint"
                >
                  {round}회
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
