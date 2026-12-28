"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Summary = {
  label: string;
  href: string;
  answered: number;
  total: number;
  updatedAt: number;
};

// 홈 이어 풀기 카드: 풀다 만 세트가 있으면 표시
export default function ContinueCard() {
  const [items, setItems] = useState<Summary[]>([]);

  useEffect(() => {
    try {
      const summaries = JSON.parse(
        localStorage.getItem("exam-progress-summary") ?? "{}"
      ) as Record<string, Summary>;
      const next = Object.values(summaries)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 3);
      requestAnimationFrame(() => setItems(next));
    } catch {}
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-2xl font-extrabold tracking-tight">
        이어서 풀기
      </h2>
      <div className="grid gap-3.5 sm:grid-cols-3">
        {items.map((it) => (
          <Link
            key={it.href + it.label}
            href={it.href}
            className="rounded-3xl border border-gold/40 bg-goldsoft p-5 transition hover:-translate-y-0.5"
          >
            <b className="text-lg tracking-tight">{it.label}</b>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-card">
              <div
                className="h-full rounded-full bg-gold"
                style={{ width: `${(it.answered / it.total) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-bold text-muted">
              {it.answered} / {it.total}문제 풀었어요
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
