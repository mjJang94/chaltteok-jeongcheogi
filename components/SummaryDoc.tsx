"use client";

import { useState } from "react";
import Link from "next/link";
import { CONCEPTS } from "@/lib/concepts";
import { CHEATSHEET } from "@/lib/cheatsheet";
import TierBadge from "@/components/TierBadge";
import Mochi from "@/components/Mochi";

// 프리미엄 암기 요약본: 개념 핵심 + 함정 포인트를 모아 PDF로 저장(인쇄)하는 페이지
// 인쇄 시 밝은 배경 문서 형태로 전환된다.
function Hideable({ text, hide }: { text: string; hide: boolean }) {
  const [open, setOpen] = useState(false);
  if (!hide || open) return <span>{text}</span>;
  return (
    <button
      onClick={() => setOpen(true)}
      className="cursor-pointer rounded bg-gold px-2 py-0.5 font-bold text-transparent print:hidden"
      title="클릭하면 보여요"
    >
      {text}
    </button>
  );
}

export default function SummaryDoc({ kind }: { kind: "coding" | "theory" }) {
  const [hideMode, setHideMode] = useState(false);
  const isCoding = kind === "coding";
  const categories = isCoding ? [] : Array.from(new Set(CONCEPTS.map((c) => c.category)));
  const today = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (
    <section className="py-10 print:py-0">
      <div className="flex flex-wrap items-end gap-3 print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {isCoding ? "코딩 요약본" : "이론 요약본"}
            <TierBadge tier="Premium" />
          </h1>
          <p className="mt-2 text-muted">
            시험 직전에 외울 핵심과 함정 포인트만 모았어요. PDF로 저장해서
            오프라인에서도 보세요. 개념이 추가될 때마다 요약본도 함께
            늘어나요.
          </p>
        </div>
        <button
          onClick={() => setHideMode(!hideMode)}
          className="ml-auto cursor-pointer rounded-2xl border border-line bg-card px-5 py-3 font-extrabold hover:border-gold"
        >
          {hideMode ? "가림막 끄기" : "가림막 모드"}
        </button>
        <button
          onClick={() => window.print()}
          className="cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#241a08] hover:bg-[#f2b155]"
        >
          PDF로 저장하기
        </button>
      </div>

      <article className="summary-doc mt-8 rounded-[28px] border border-line bg-card px-8 py-10 sm:px-16 sm:py-14 print:mt-0 print:rounded-none print:border-0 print:bg-white print:px-6 print:py-0 print:text-[#1c1813]">
        {/* 표지 */}
        <header className="border-b-2 border-gold pb-6 text-center print:pb-8">
          <div className="flex justify-center print:hidden">
            <Mochi size={72} mood="celebrate" />
          </div>
          <p className="mt-3 text-sm font-bold tracking-wide text-gold">
            합격에 찰싹 붙는 정보처리기사 준비
          </p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            찰떡정처기 {isCoding ? "코딩" : "이론"} 요약본
          </h2>
          <p className="mt-2 text-sm text-muted print:text-[#5c5344]">
            {isCoding ? `코딩 치트시트 ${CHEATSHEET.filter((s) => s.group === "실기 코딩").length}개 영역` : `이론 치트시트 ${CHEATSHEET.filter((s) => s.group === "실기 이론").length}개 영역 · 핵심 개념 ${CONCEPTS.length}개`} · {today} 기준 · 자체 제작 요약
          </p>
        </header>

        {/* 목차 */}
        <nav className="mt-6 rounded-3xl bg-bg2 p-5 print:bg-[#faf6ec]">
          <b className="tracking-tight">목차</b>
          <ol className="mt-2 grid gap-1 text-sm text-muted print:text-[#5c5344] sm:grid-cols-2">
            {Array.from(new Set(CHEATSHEET.map((sec) => sec.group))).map(
              (group) => (
                <li key={group}>
                  ★ {group} 치트시트 (
                  {CHEATSHEET.filter((sec) => sec.group === group).length}개
                  영역)
                </li>
              )
            )}
            {categories.map((cat, i) => (
              <li key={cat}>
                {i + 1}. {cat} (
                {CONCEPTS.filter((c) => c.category === cat).length}개 개념)
              </li>
            ))}
          </ol>
        </nav>

        {[isCoding ? "실기 코딩" : "실기 이론"].map((group) => (
          <div key={group} className="mt-10">
            <h3 className="text-2xl font-extrabold tracking-tight">
              <span className="text-gold">★</span> {group} 치트시트
            </h3>
            {CHEATSHEET.filter((s) => s.group === group).map((sec) => (
              <div key={sec.id} className="mt-6">
                <h4 className="text-lg font-extrabold tracking-tight print:break-after-avoid">
                  {sec.title}
                </h4>
                {sec.tables?.map((t) => (
                  <div key={t.caption} className="mt-3 overflow-x-auto print:break-inside-avoid print:overflow-visible">
                    {t.caption && (
                      <p className="mb-1.5 text-sm font-bold text-gold">
                        {t.caption}
                      </p>
                    )}
                    <table className="w-full border-collapse text-[13px]">
                      <thead>
                        <tr>
                          {t.head.map((h) => (
                            <th
                              key={h}
                              className="border border-line bg-goldsoft px-3 py-2 text-left font-extrabold print:border-[#e8dfc9] print:bg-[#fdf3dd]"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {t.rows.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className="border border-line px-3 py-1.5 leading-relaxed print:break-words print:border-[#e8dfc9]"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
                {sec.codes?.map((c) => (
                  <div key={c.caption} className="mt-3 print:break-inside-avoid">
                    {c.caption && (
                      <p className="mb-1.5 text-sm font-bold text-gold">
                        {c.caption} ({c.lang})
                      </p>
                    )}
                    <pre className="overflow-x-auto rounded-2xl bg-[#14110d] p-4 text-[13px] leading-relaxed text-[#f5ead2] print:overflow-visible print:bg-[#1c1813] print:whitespace-pre-wrap print:break-words">
                      {c.code}
                    </pre>
                  </div>
                ))}
                {sec.notes && (
                  <ul className="mt-3 grid gap-1 rounded-2xl bg-bg2 p-4 print:break-inside-avoid print:bg-[#faf6ec]">
                    {sec.notes.map((n) => (
                      <li key={n} className="flex gap-2 text-sm leading-relaxed">
                        <span className="text-gold">✓</span>
                        <Hideable text={n} hide={hideMode} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ))}

        {categories.map((cat, ci) => (
          <div key={cat} className="mt-10 print:break-before-page">
            <h3 className="flex items-baseline gap-2 text-2xl font-extrabold tracking-tight">
              <span className="text-gold">{ci + 1}</span> {cat}
            </h3>
            <div className="mt-4 grid gap-4">
              {CONCEPTS.filter((c) => c.category === cat).map((c) => {
                const trap = c.sections.find((s) =>
                  s.heading.includes("함정")
                );
                return (
                  <div
                    key={c.slug}
                    className="break-inside-avoid rounded-3xl border border-line bg-bg2 p-5 print:border-[#e8dfc9] print:bg-white"
                  >
                    <b className="text-lg tracking-tight">{c.title}</b>
                    <p className="mt-1 text-sm leading-relaxed text-muted print:text-[#5c5344]">
                      {c.summary}
                    </p>
                    <div className="mt-3 rounded-2xl bg-goldsoft p-4 print:bg-[#fdf3dd]">
                      <p className="text-xs font-extrabold tracking-wide text-gold">
                        시험 직전 체크
                      </p>
                      <ul className="mt-1.5 grid gap-1.5">
                        {c.keyPoints.map((k) => (
                          <li
                            key={k}
                            className="flex gap-2 text-[15px] font-semibold leading-relaxed"
                          >
                            <span className="text-gold">✓</span>
                            <Hideable text={k} hide={hideMode} />
                          </li>
                        ))}
                      </ul>
                    </div>
                    {trap && (
                      <div className="mt-3 rounded-2xl bg-coral/10 p-4 print:bg-[#fdeeea]">
                        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-coral/20 px-2.5 py-1 text-xs font-extrabold leading-none text-coral">
                          함정 포인트
                        </span>
                        <p className="mt-2 text-sm leading-relaxed text-muted print:text-[#5c5344]">
                          {trap.body}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <footer className="mt-12 border-t border-line pt-5 text-center text-sm text-muted print:border-[#e8dfc9] print:text-[#5c5344]">
          찰떡정처기 자체 제작 요약본이에요. 개인 학습 목적으로만 사용해
          주세요. 합격에 찰싹 붙으세요!
        </footer>
      </article>
    </section>
  );
}
