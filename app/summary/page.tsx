"use client";

import { CONCEPTS } from "@/lib/concepts";
import TierBadge from "@/components/TierBadge";
import Mochi from "@/components/Mochi";

// 프리미엄 암기 요약본: 개념 핵심 체크를 모아 PDF로 저장(인쇄)할 수 있는 페이지
export default function SummaryPage() {
  const categories = Array.from(new Set(CONCEPTS.map((c) => c.category)));
  return (
    <section className="py-10">
      <div className="flex flex-wrap items-end gap-3 print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            암기 요약본
            <TierBadge tier="Premium" />
          </h1>
          <p className="mt-2 text-muted">
            시험 직전에 외울 핵심만 모았어요. PDF로 저장해서 오프라인에서도
            보세요. 개념이 추가될 때마다 요약본도 함께 늘어나요.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="ml-auto cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#241a08] hover:bg-[#f2b155]"
        >
          PDF로 저장하기
        </button>
      </div>

      <div className="mt-8 grid gap-6 print:mt-0">
        <div className="hidden print:block">
          <b className="text-2xl">찰떡정처기 암기 요약본</b>
          <p className="text-sm text-muted">
            합격에 찰싹 붙는 정보처리기사 준비 · 자체 제작 요약
          </p>
        </div>
        {categories.map((cat) => (
          <div key={cat}>
            <h2 className="mb-3 text-xl font-extrabold tracking-tight text-gold">
              {cat}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 print:grid-cols-2">
              {CONCEPTS.filter((c) => c.category === cat).map((c) => (
                <div
                  key={c.slug}
                  className="break-inside-avoid rounded-3xl border border-line bg-card p-5"
                >
                  <b className="tracking-tight">{c.title}</b>
                  <p className="mt-1 text-sm text-muted">{c.summary}</p>
                  <ul className="mt-3 grid gap-1.5">
                    {c.keyPoints.map((k) => (
                      <li key={k} className="flex gap-2 text-sm leading-relaxed">
                        <span className="text-gold">✓</span>
                        <span>{k}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="flex items-center gap-3 rounded-3xl border border-line bg-card p-5 print:hidden">
          <Mochi size={48} mood="happy" />
          <p className="text-sm text-muted">
            요약본은 개념 페이지 {CONCEPTS.length}개 기준이에요. 매일 새
            개념이 추가되니 시험 직전에 다시 저장해 주세요.
          </p>
        </div>
      </div>
    </section>
  );
}
