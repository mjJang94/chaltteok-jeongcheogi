"use client";

import { useState } from "react";
import Link from "next/link";
import { CHEATSHEET, CHEATSHEET_UPDATED } from "@/lib/cheatsheet";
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
  const [uy, um, ud] = CHEATSHEET_UPDATED.split("-").map(Number);
  const updatedLabel = `${uy}년 ${um}월 ${ud}일`;
  return (
    <section className="py-10 print:py-0">
      <div className="flex flex-wrap items-end gap-3 print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {isCoding ? "코딩 요약본" : "이론 요약본"}
            <TierBadge tier="Premium" />
          </h1>
          <p className="mt-2 text-muted">
            시험 직전에 외울 핵심만 엄선했어요. PDF로 저장해서 오프라인에서도
            보세요.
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
          className="cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
        >
          PDF로 저장하기
        </button>
      </div>

      <article className="summary-doc mt-8 rounded-[28px] border border-line bg-card px-8 py-10 sm:px-16 sm:py-14 print:mt-0 print:rounded-none print:border-0 print:bg-white print:!p-[15mm] print:text-[#161a21]">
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
          <p className="mt-2 text-sm text-muted print:text-[#6b7684]">
            {isCoding ? `코딩 치트시트 ${CHEATSHEET.filter((s) => s.group === "실기 코딩").length}개 영역` : `이론 핵심 ${CHEATSHEET.filter((s) => s.group === "실기 이론").length}개 영역`} · 최종 수정 {updatedLabel} · 자체 제작 요약
          </p>
        </header>

        {/* 목차 */}
        <nav className="mt-6 rounded-3xl bg-bg2 p-5 print:bg-[#faf6ec]">
          <b className="tracking-tight">목차</b>
          <ol className="mt-2 grid gap-1 text-sm text-muted print:text-[#6b7684] sm:grid-cols-2">
            {CHEATSHEET.filter(
              (sec) => sec.group === (isCoding ? "실기 코딩" : "실기 이론")
            ).map((sec, i) => (
              <li key={sec.id}>
                <a
                  href={`#summary-${sec.id}`}
                  className="hover:text-gold hover:underline print:text-inherit print:no-underline"
                >
                  {i + 1}. {sec.title}
                </a>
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
              <div key={sec.id} id={`summary-${sec.id}`} className="mt-6 scroll-mt-24">
                <h4 className="text-lg font-extrabold tracking-tight print:break-after-avoid">
                  <a
                    href={`#summary-${sec.id}`}
                    className="hover:text-gold print:text-inherit"
                    title="이 섹션 링크"
                  >
                    {sec.title}
                  </a>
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
                    <pre className="overflow-x-auto rounded-2xl bg-[#101318] p-4 text-[13px] leading-relaxed text-[#f5ead2] print:overflow-visible print:bg-[#161a21] print:whitespace-pre-wrap print:break-words">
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

        <footer className="mt-12 border-t border-line pt-5 text-center text-sm text-muted print:border-[#e8dfc9] print:text-[#6b7684]">
          찰떡정처기 자체 제작 요약본이에요. 개인 학습 목적으로만 사용해
          주세요. 합격에 찰싹 붙으세요!
        </footer>
      </article>
    </section>
  );
}
