"use client";

import { useState } from "react";
import TierBadge from "@/components/TierBadge";
import { ExamShort } from "@/components/ExamName";
import Link from "next/link";
import { CONCEPTS } from "@/lib/concepts";
import EmptyState from "@/components/EmptyState";
import ExamList from "@/components/ExamList";
import { QUESTIONS } from "@/lib/questions";
import { useExamType, sangiDifficulty } from "@/lib/exam";

// 카테고리마다 포함하는 단원 목록. 코드 없는 SQL 개념 문제는 DB로 묶어
// 전체 문항 수와 카테고리 합계가 어긋나지 않게 한다.
const CATEGORIES: {
  name: string;
  desc: string;
  units: readonly string[] | null;
}[] = [
  { name: "전체", desc: "모든 이론 문제", units: null },
  { name: "DB", desc: "정규화·트랜잭션·SQL 개념", units: ["DB", "SQL"] },
  { name: "네트워크/OS", desc: "프로토콜·운영체제", units: ["네트워크/OS"] },
  { name: "SW 개발", desc: "테스트·개발 방법론", units: ["SW 개발"] },
  { name: "SW 설계", desc: "디자인 패턴·UML·SOLID", units: ["SW 설계"] },
  { name: "보안/신기술", desc: "암호화·신기술 용어", units: ["보안/신기술"] },
];

function inCategory(unit: string, categoryName: string) {
  const category = CATEGORIES.find((c) => c.name === categoryName);
  return !category?.units || category.units.includes(unit);
}

export default function TheoryPage() {
  const [examType] = useExamType();
  const [cat, setCat] = useState<string>("전체");
  const theory = QUESTIONS.filter(
    (q) =>
      q.kind === "practical" &&
      !q.code &&
      (examType !== "sangi" || sangiDifficulty(q.difficulty)) &&
      inCategory(q.unit, cat)
  );

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight"><ExamShort /> 실기 이론<TierBadge tier="Starter" note="전체 개념·연결 문제" /></h1>
      <p className="mb-6 mt-2 text-muted">
        카테고리를 골라 약한 분야만 집중해서 풀어요. 문제는 매일 추가돼요.
      </p>

      <div className="mb-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => {
          const count = QUESTIONS.filter(
            (q) =>
              q.kind === "practical" &&
              !q.code &&
              inCategory(q.unit, c.name)
          ).length;
          const active = cat === c.name;
          return (
            <button
              key={c.name}
              onClick={() => setCat(c.name)}
              className={`cursor-pointer rounded-3xl border p-5 text-left transition hover:-translate-y-0.5 ${
                active
                  ? "border-gold bg-goldsoft"
                  : "border-line bg-card hover:border-gold"
              }`}
            >
              <div className="flex items-center gap-2">
                <b className="text-lg tracking-tight">{c.name}</b>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                    count > 0
                      ? "bg-gold text-[#ffffff]"
                      : "bg-bg2 text-faint"
                  }`}
                >
                  {count > 0 ? `${count}문제` : "준비 중"}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-muted">{c.desc}</p>
            </button>
          );
        })}
      </div>

      <h2 className="mb-1 text-2xl font-extrabold tracking-tight">
        핵심 개념 정리
      </h2>
      <p className="mb-5 text-sm text-muted">
        주제별 핵심만 정리했어요. 읽고 바로 연결 문제를 풀어보세요. 개념
        페이지는 매일 추가돼요.
      </p>
      <div className="mb-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {CONCEPTS.map((c) => (
          <Link
            key={c.slug}
            href={`/theory/concept/${c.slug}`}
            className="rounded-3xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-gold"
          >
            <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
              {c.category}
            </span>
            <b className="mt-2.5 block text-lg tracking-tight">{c.title}</b>
            <p className="mt-1.5 text-sm text-muted">{c.summary}</p>
          </Link>
        ))}
      </div>

      <h2 className="mb-5 text-2xl font-extrabold tracking-tight">
        이론 문제 풀기
      </h2>
      {theory.length > 0 ? (
        <ExamList key={`${cat}-${examType}`} questions={theory} allowWriteMode />
      ) : (
        <EmptyState
          title={`${cat} 카테고리 문제는 준비 중이에요`}
          desc="매일 새 문제가 추가되니 곧 채워져요."
        />
      )}
    </section>
  );
}
