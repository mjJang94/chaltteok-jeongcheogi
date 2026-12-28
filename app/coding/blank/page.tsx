"use client";

import { useState } from "react";
import Link from "next/link";
import { BLANKS } from "@/lib/blanks";
import { normalizeAnswer } from "@/lib/grade";
import TierBadge from "@/components/TierBadge";
import Mochi from "@/components/Mochi";
import ExplanationText from "@/components/ExplanationText";

const LANGS = ["전체", "C언어", "Java", "Python", "SQL"];

export default function BlankPage() {
  const [lang, setLang] = useState("전체");
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});

  const shown = BLANKS.filter((b) => lang === "전체" || b.lang === lang);
  const answered = Object.keys(results).length;
  const correct = Object.values(results).filter(Boolean).length;

  function grade(id: string) {
    const b = BLANKS.find((x) => x.id === id)!;
    const mine = normalizeAnswer(inputs[id] ?? "");
    if (!mine) return;
    const ok = b.answers[0].some((a) => normalizeAnswer(a) === mine);
    setResults((prev) => ({ ...prev, [id]: ok }));
  }

  return (
    <section className="py-10">
      <Link href="/coding" className="text-sm font-bold text-muted hover:text-ink">
        실기 코딩으로 돌아가기
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
        코드 빈칸 채우기
        <TierBadge tier="Starter" />
      </h1>
      <p className="mt-2 text-muted">
        실제 실기처럼 코드 빈칸에 들어갈 내용을 직접 입력해요. {answered}/
        {shown.length}문제 채점, {correct}문제 정답.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {LANGS.map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
              lang === l
                ? "bg-gold text-[#ffffff]"
                : "bg-card text-muted hover:text-ink"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4">
        {shown.map((b, i) => {
          const result = results[b.id];
          return (
            <article
              key={b.id}
              className={`min-w-0 rounded-3xl border bg-card p-4 sm:p-6 ${
                result === undefined
                  ? "border-line"
                  : result
                    ? "border-leaf/50"
                    : "border-coral/50"
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-goldsoft text-sm font-extrabold text-gold">
                  {i + 1}
                </span>
                <span className="rounded-full bg-bg2 px-2.5 py-1 text-xs font-bold text-muted">
                  {b.lang}
                </span>
                <b>{b.title}</b>
                {result !== undefined && (
                  <span className="animate-pop ml-auto flex items-center gap-1.5">
                    <Mochi size={30} mood={result ? "happy" : "sad"} />
                    <span
                      className={`text-sm font-extrabold ${result ? "text-leaf" : "text-coral"}`}
                    >
                      {result ? "정답" : "오답"}
                    </span>
                  </span>
                )}
              </div>
              <pre className="max-w-full overflow-x-auto rounded-2xl bg-[#0d0b08] p-3.5 font-mono text-[12.5px] leading-relaxed text-[#f0e6d2] sm:p-4 sm:text-[13.5px]">
                {b.code}
              </pre>
              <div className="mt-4 flex gap-2">
                <input
                  value={inputs[b.id] ?? ""}
                  onChange={(e) =>
                    setInputs((prev) => ({ ...prev, [b.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") grade(b.id);
                  }}
                  disabled={result !== undefined}
                  placeholder="빈칸에 들어갈 내용을 입력하세요"
                  className={`min-w-0 flex-1 rounded-2xl border-[1.5px] bg-bg2 px-4 py-3 font-mono text-[15px] font-semibold text-ink outline-none placeholder:font-sans placeholder:text-faint ${
                    result === undefined
                      ? "border-line focus:border-gold"
                      : result
                        ? "border-leaf"
                        : "border-coral"
                  }`}
                />
                <button
                  onClick={() => grade(b.id)}
                  disabled={result !== undefined}
                  className="shrink-0 cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff] disabled:cursor-default disabled:opacity-50"
                >
                  채점
                </button>
              </div>
              {result !== undefined && (
                <div className="animate-fade-up mt-4 rounded-2xl bg-bg2 p-4 text-sm leading-relaxed text-muted">
                  {!result && (
                    <p className="mb-1.5 font-bold text-coral">
                      정답은 {b.answers[0][0]} 이에요
                    </p>
                  )}
                  <b className="text-gold">해설</b>
                  <ExplanationText text={b.explanation} />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
