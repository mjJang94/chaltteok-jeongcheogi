"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { QUESTIONS } from "@/lib/questions";
import { CONCEPTS } from "@/lib/concepts";
import ExamList from "@/components/ExamList";
import EmptyState from "@/components/EmptyState";

export default function SearchPage() {
  const [keyword, setKeyword] = useState("");
  const kw = keyword.trim().toLowerCase();

  const concepts = useMemo(
    () =>
      kw
        ? CONCEPTS.filter(
            (c) =>
              c.title.toLowerCase().includes(kw) ||
              c.summary.toLowerCase().includes(kw) ||
              c.keyPoints.some((k) => k.toLowerCase().includes(kw))
          )
        : [],
    [kw]
  );
  const questions = useMemo(
    () =>
      kw
        ? QUESTIONS.filter(
            (q) =>
              q.question.toLowerCase().includes(kw) ||
              q.unit.toLowerCase().includes(kw) ||
              q.explanation.toLowerCase().includes(kw) ||
              q.options.some((o) => o.toLowerCase().includes(kw))
          ).slice(0, 20)
        : [],
    [kw]
  );

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">문제 검색</h1>
      <p className="mb-6 mt-2 text-muted">
        키워드로 문제와 개념 정리를 찾아요. 예: 정규화, 싱글톤, 포인터. 키보드에서는 ⌘K 또는 Ctrl+K로 빠른 검색을 열 수 있어요.
      </p>
      <input
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="검색어를 입력하세요"
        autoFocus
        className="w-full rounded-2xl border-[1.5px] border-line bg-card px-5 py-4 text-[16px] font-semibold text-ink outline-none placeholder:text-faint focus:border-gold"
      />

      {kw && concepts.length > 0 && (
        <>
          <h2 className="mb-4 mt-10 text-2xl font-extrabold tracking-tight">
            개념 정리 {concepts.length}개
          </h2>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {concepts.map((c) => (
              <Link
                key={c.slug}
                href={`/theory/concept/${c.slug}`}
                className="rounded-3xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-gold"
              >
                <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
                  {c.category}
                </span>
                <b className="mt-2.5 block text-lg tracking-tight">
                  {c.title}
                </b>
                <p className="mt-1.5 text-sm text-muted">{c.summary}</p>
              </Link>
            ))}
          </div>
        </>
      )}

      {kw && (
        <>
          <h2 className="mb-1 mt-10 text-2xl font-extrabold tracking-tight">
            문제 {questions.length}개
          </h2>
          <p className="mb-5 text-sm text-muted">
            {questions.length === 20
              ? "최대 20문제까지 보여줘요. 검색어를 더 구체적으로 써보세요."
              : "바로 풀 수 있어요."}
          </p>
          {questions.length > 0 ? (
            <ExamList
              key={kw}
              questions={questions}
              allowWriteMode
              setLabel={`검색: ${keyword.trim()}`}
            />
          ) : (
            <EmptyState
              title="검색 결과가 없어요"
              desc="다른 키워드로 찾아보세요. 문제는 매일 추가되고 있어요."
              mood="sad"
            />
          )}
        </>
      )}
    </section>
  );
}
