"use client";

import { useState } from "react";
import Link from "next/link";
import TierBadge from "@/components/TierBadge";
import { ExamShort } from "@/components/ExamName";
import ExamList from "@/components/ExamList";
import { QUESTIONS } from "@/lib/questions";
import { CURRICULUM, QUESTION_TOPIC } from "@/lib/curriculum";
import { useExamType, sangiDifficulty } from "@/lib/exam";

const IMPORTANCE_STYLE: Record<string, string> = {
  필수: "bg-coral/15 text-coral",
  자주: "bg-goldsoft text-gold",
  가끔: "bg-bg2 text-faint",
};

export default function CodingPage() {
  const [examType] = useExamType();
  const [lang, setLang] = useState("C언어");
  const [topic, setTopic] = useState<string | null>(null);

  const language = CURRICULUM.find((l) => l.name === lang)!;
  const langQuestions = QUESTIONS.filter(
    (q) =>
      q.code &&
      q.unit === lang &&
      (examType !== "sangi" || sangiDifficulty(q.difficulty))
  );
  const shown = topic
    ? langQuestions.filter((q) => QUESTION_TOPIC[q.id] === topic)
    : langQuestions;

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight"><ExamShort /> 실기 코딩<TierBadge tier="Starter" note="전체 문제" /></h1>
      <p className="mb-6 mt-2 text-muted">
        언어별 단원과 세부 주제를 골라 집중해서 풀어요. 필수 배지는 거의
        매회 출제되는 주제예요.
      </p>
      <Link
        href="/coding/blank"
        className="mb-8 flex items-center gap-3 rounded-3xl border border-gold/40 bg-goldsoft p-5 transition hover:-translate-y-0.5"
      >
        <span>
          <b className="block text-lg tracking-tight">코드 빈칸 채우기</b>
          <span className="text-sm text-muted">
            실제 실기처럼 빈칸에 들어갈 코드를 직접 입력해요.
          </span>
        </span>
        <span className="ml-auto shrink-0 rounded-full bg-gold px-4 py-2 text-sm font-extrabold text-[#241a08]">
          풀어보기
        </span>
      </Link>

      <div className="mb-6 flex flex-wrap gap-2">
        {CURRICULUM.map((l) => {
          return (
            <button
              key={l.name}
              onClick={() => {
                setLang(l.name);
                setTopic(null);
              }}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
                lang === l.name
                  ? "bg-gold text-[#241a08]"
                  : "bg-card text-muted hover:text-ink"
              }`}
            >
              {l.name}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* 커리큘럼 메뉴 */}
        <aside className="h-fit rounded-3xl border border-line bg-card p-4 lg:sticky lg:top-4">
          <button
            onClick={() => setTopic(null)}
            className={`mb-2 w-full cursor-pointer rounded-2xl px-4 py-3 text-left font-extrabold ${
              topic === null
                ? "bg-goldsoft text-gold"
                : "text-ink hover:bg-bg2"
            }`}
          >
            {lang} 전체 문제
            <span className="ml-2 text-sm text-faint">
              {langQuestions.length}문제
            </span>
          </button>
          {language.chapters.map((ch) => (
            <div key={ch.name} className="mt-4">
              <p className="px-4 text-xs font-extrabold tracking-wide text-faint">
                {ch.name}
              </p>
              <div className="mt-1.5 grid gap-0.5">
                {ch.topics.map((tp) => {
                  const count = langQuestions.filter(
                    (q) => QUESTION_TOPIC[q.id] === tp.name
                  ).length;
                  const active = topic === tp.name;
                  return (
                    <button
                      key={tp.name}
                      onClick={() => setTopic(tp.name)}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-left text-[14.5px] font-semibold ${
                        active
                          ? "bg-goldsoft text-gold"
                          : "text-muted hover:bg-bg2 hover:text-ink"
                      }`}
                    >
                      <span className="flex-1">{tp.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${IMPORTANCE_STYLE[tp.importance]}`}
                      >
                        {tp.importance}
                      </span>
                      <span className="w-6 text-right text-xs text-faint">
                        {count > 0 ? count : "·"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* 문제 목록 */}
        <div>
          <h2 className="mb-4 text-xl font-extrabold tracking-tight">
            {lang}
            {topic ? ` · ${topic}` : " 전체"}
            <span className="ml-2 text-sm font-bold text-faint">
              {shown.length}문제
            </span>
          </h2>
          {shown.length > 0 ? (
            <ExamList key={`${lang}-${topic ?? "all"}-${examType}`} questions={shown} allowWriteMode />
          ) : (
            <div className="rounded-3xl border border-line bg-card p-8 text-center text-muted">
              이 주제 문제는 준비 중이에요. 매일 새 문제가 추가되니 곧
              채워져요.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
