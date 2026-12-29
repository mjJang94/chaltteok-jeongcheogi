"use client";

import Link from "next/link";
import type { Question } from "@/lib/questions";
import { relatedConcepts } from "@/lib/conceptMatch";

// 해설 아래 관련 이론 개념 링크. 매칭이 없으면 아무것도 표시하지 않는다.
export default function RelatedConcepts({ question }: { question: Question }) {
  const concepts = relatedConcepts(question);
  if (concepts.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <span className="text-xs font-extrabold text-faint">관련 개념</span>
      {concepts.map((c) => (
        <Link
          key={c.slug}
          href={`/theory/concept/${c.slug}`}
          className="rounded-full bg-goldsoft px-3 py-1.5 text-[13px] font-bold text-gold transition hover:opacity-80"
        >
          {c.title}
        </Link>
      ))}
    </div>
  );
}
