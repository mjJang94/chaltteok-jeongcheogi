"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { QUESTIONS } from "@/lib/questions";
import { loadStudyLog } from "@/lib/studyLog";
import { loadPending } from "@/lib/pendingAttempts";

// 단원별 학습 로드맵: 이 기기에 남은 풀이 기록 기준으로 푼 문제 비율을 보여준다.
// 기록이 없으면 0으로 정직하게 표시한다.
export default function UnitRoadmap() {
  const [solvedIds, setSolvedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const ids = new Set<string>();
    const log = loadStudyLog();
    for (const dayIds of Object.values(log.days)) {
      for (const id of dayIds) ids.add(id);
    }
    for (const p of loadPending()) {
      if ((p.examId ?? "jeongcheogi") === "jeongcheogi") ids.add(p.questionId);
    }
    requestAnimationFrame(() => setSolvedIds(ids));
  }, []);

  const units = useMemo(() => {
    const map = new Map<string, { unit: string; kind: string; total: number; solved: number }>();
    for (const q of QUESTIONS) {
      const key = `${q.kind}:${q.unit}`;
      const row = map.get(key) ?? { unit: q.unit, kind: q.kind, total: 0, solved: 0 };
      row.total += 1;
      if (solvedIds.has(q.id)) row.solved += 1;
      map.set(key, row);
    }
    return [...map.values()].sort((a, b) =>
      a.kind === b.kind ? b.total - a.total : a.kind === "written" ? -1 : 1
    );
  }, [solvedIds]);

  const totalSolved = units.reduce((sum, u) => sum + u.solved, 0);
  const totalAll = units.reduce((sum, u) => sum + u.total, 0);

  return (
    <div className="mb-8 rounded-3xl border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <b className="text-lg tracking-tight">단원별 학습 로드맵</b>
        <span className="rounded-full bg-bg2 px-2.5 py-1 text-xs font-extrabold text-muted">
          이 기기 기록 기준 {totalSolved}/{totalAll}문제
        </span>
      </div>
      <p className="mt-1.5 text-sm text-muted">
        단원을 눌러 집중 퀴즈로 바로 이어가세요. 아직 안 푼 단원은 0%로
        표시돼요.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {units.map((u) => {
          const pct = u.total > 0 ? Math.round((u.solved / u.total) * 100) : 0;
          return (
            <Link
              key={`${u.kind}-${u.unit}`}
              href={`/unit?unit=${encodeURIComponent(u.unit)}&kind=${u.kind}`}
              className="rounded-2xl border border-line bg-bg2 px-4 py-3 transition hover:border-gold"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-sm font-extrabold text-ink">
                  <span className="mr-1.5 rounded-full bg-card px-2 py-0.5 text-[11px] font-extrabold text-muted">
                    {u.kind === "written" ? "필기" : "실기"}
                  </span>
                  {u.unit}
                </span>
                <span className="shrink-0 text-xs font-bold text-muted">
                  {u.solved}/{u.total} · {pct}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-card">
                <div
                  className={`h-full rounded-full ${pct >= 100 ? "bg-leaf" : "bg-gold"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
