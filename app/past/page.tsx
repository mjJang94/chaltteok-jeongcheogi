import Link from "next/link";
import { QUESTIONS } from "@/lib/questions";

const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020];

export default function PastPage() {
  const practical = QUESTIONS.filter((q) => q.kind === "practical");
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">실기 기출</h1>
      <p className="mb-6 mt-2 text-muted">
        회차별 기출을 랜덤 순서로 풀고 실시간 채점해요. 공단 공개 기출 원문
        세트는 준비 중이고, 지금은 기출 개념 응용 세트를 먼저 풀 수 있어요.
      </p>

      <Link
        href="/past/set"
        className="mb-8 flex flex-wrap items-center gap-4 rounded-3xl border border-gold/40 bg-goldsoft p-6 transition hover:-translate-y-0.5"
      >
        <div className="flex-1">
          <b className="text-lg tracking-tight">기출 응용 세트</b>
          <p className="mt-1 text-sm text-muted">
            공단 기출 개념을 응용한 자체 제작 {practical.length}문제 · 코딩과
            단답형 포함
          </p>
        </div>
        <span className="rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#241a08]">
          풀러 가기
        </span>
      </Link>

      {YEARS.map((year) => (
        <div key={year} className="mb-7">
          <h2 className="mb-3 text-xl font-extrabold tracking-tight">
            {year}년 기출
          </h2>
          <div className="grid gap-3.5 sm:grid-cols-3">
            {[1, 2, 3].map((round) => (
              <div
                key={round}
                className="rounded-3xl border border-line bg-card p-5 opacity-70"
              >
                <div className="flex items-center gap-2">
                  <b className="tracking-tight">
                    {year}년 {round}회
                  </b>
                  <span className="rounded-full bg-bg2 px-2.5 py-1 text-xs font-bold text-faint">
                    준비 중
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">
                  기출 원문과 해설, 회차 분석을 준비하고 있어요.
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
