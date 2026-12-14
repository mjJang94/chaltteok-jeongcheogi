"use client";

import { useState } from "react";
import ExamList from "@/components/ExamList";
import { QUESTIONS } from "@/lib/questions";

const LANGS = ["전체", "C언어", "Java", "Python", "SQL"] as const;

export default function CodingPage() {
  const [lang, setLang] = useState<(typeof LANGS)[number]>("전체");
  const coding = QUESTIONS.filter(
    (q) => q.code && (lang === "전체" || q.unit === lang)
  );

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">실기 코딩</h1>
      <p className="mb-6 mt-2 text-muted">
        C·Java·Python·SQL 코드 실행 결과 문제예요. 실행 검증 배지가 붙은
        문제는 실제로 코드를 돌려 정답을 확인했어요.
      </p>
      <div className="mb-6 flex flex-wrap gap-2">
        {LANGS.map((l) => {
          const count = QUESTIONS.filter(
            (q) => q.code && (l === "전체" || q.unit === l)
          ).length;
          return (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
                lang === l
                  ? "bg-gold text-[#241a08]"
                  : "bg-card text-muted hover:text-ink"
              }`}
            >
              {l} {count}
            </button>
          );
        })}
      </div>
      <ExamList key={lang} questions={coding} />
    </section>
  );
}
