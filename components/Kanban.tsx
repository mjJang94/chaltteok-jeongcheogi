"use client";

import { useEffect, useState } from "react";
import { UNITS } from "@/lib/units";
import { SUBJECTS, EXAM, dday } from "@/lib/subjects";

export type UnitStat = { unit: string; total: number; correct: number };

const COLUMNS = [
  { id: "todo", label: "아직 안 함", color: "text-muted" },
  { id: "doing", label: "공부 중", color: "text-gold" },
  { id: "review", label: "복습 필요", color: "text-coral" },
  { id: "done", label: "완료", color: "text-leaf" },
] as const;

type ColumnId = (typeof COLUMNS)[number]["id"];
type Board = Record<string, ColumnId>;

const STORAGE_KEY = "chaltteok-kanban-v1";

export default function Kanban({ stats }: { stats: UnitStat[] }) {
  const [board, setBoard] = useState<Board>({});
  const [dragId, setDragId] = useState<string | null>(null);
  const [ddays, setDdays] = useState<{ written: number; practical: number } | null>(null);

  useEffect(() => {
    // 계정에 저장된 플랜을 먼저 불러오고, 없으면 브라우저 저장본 사용
    fetch("/api/plan")
      .then((r) => r.json())
      .then((data) => {
        if (data.board && Object.keys(data.board).length > 0) {
          setBoard(data.board);
          return;
        }
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) setBoard(JSON.parse(saved));
        } catch {}
      })
      .catch(() => {
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) setBoard(JSON.parse(saved));
        } catch {}
      });
    const nextDdays = { written: dday(EXAM.writtenStart), practical: dday(EXAM.practical) };
    requestAnimationFrame(() => setDdays(nextDdays));
  }, []);

  function move(unitId: string, col: ColumnId) {
    setBoard((prev) => {
      const next = { ...prev, [unitId]: col };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      // 로그인 상태면 계정에도 저장
      fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId, status: col }),
      }).catch(() => {});
      return next;
    });
  }

  const statMap = new Map(stats.map((s) => [s.unit, s]));
  const doneCount = UNITS.filter((u) => (board[u.id] ?? "todo") === "done").length;
  const progress = Math.round((doneCount / UNITS.length) * 100);

  return (
    <>
      <div className="mb-6 grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-3xl border border-line bg-card p-5">
          <span className="text-xs font-bold text-faint">{EXAM.round} 필기까지</span>
          <b className="block text-2xl tracking-tight">
            {ddays ? `D-${ddays.written}` : "…"}
          </b>
          <span className="text-[13px] text-muted">2월 12일 ~ 3월 2일 CBT</span>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <span className="text-xs font-bold text-faint">{EXAM.round} 실기까지</span>
          <b className="block text-2xl tracking-tight">
            {ddays ? `D-${ddays.practical}` : "…"}
          </b>
          <span className="text-[13px] text-muted">4월 18일 필답형</span>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <span className="text-xs font-bold text-faint">전체 진도</span>
          <b className="block text-2xl tracking-tight">{progress}%</b>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-bg2">
            <div
              className="h-full rounded-full bg-gold transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="mt-1 block text-[13px] text-muted">
            단원 {UNITS.length}개 중 {doneCount}개 완료
          </span>
        </div>
      </div>

      <p className="mb-4 text-sm text-muted">
        카드를 끌어서 옮기거나, 카드 아래 버튼으로 상태를 바꿀 수 있어요.
        정답률이 낮은 단원은 복습 필요로 옮겨두는 걸 추천해요.
      </p>

      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const units = UNITS.filter((u) => (board[u.id] ?? "todo") === col.id);
          return (
            <div
              key={col.id}
              className="min-h-40 rounded-3xl border border-line bg-bg2 p-3"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragId) move(dragId, col.id);
                setDragId(null);
              }}
            >
              <div className="mb-3 flex items-center gap-2 px-2 pt-1">
                <b className={col.color}>{col.label}</b>
                <span className="rounded-full bg-card px-2 py-0.5 text-xs font-bold text-muted">
                  {units.length}
                </span>
              </div>
              <div className="grid gap-2.5">
                {units.map((u) => {
                  const subject = SUBJECTS.find((s) => s.id === u.subjectId);
                  const stat = statMap.get(u.name);
                  const rate =
                    stat && stat.total > 0
                      ? Math.round((stat.correct / stat.total) * 100)
                      : null;
                  return (
                    <div
                      key={u.id}
                      draggable
                      onDragStart={() => setDragId(u.id)}
                      className="cursor-grab rounded-2xl border border-line bg-card p-3.5 active:cursor-grabbing"
                    >
                      <span className="text-[11px] font-extrabold tracking-wide text-gold">
                        {subject?.kind === "practical" ? "실기" : `필기 ${subject?.no}`} · {subject?.name}
                      </span>
                      <b className="mt-0.5 block text-[15px] tracking-tight">
                        {u.name}
                      </b>
                      <span className="mt-1 block text-xs text-muted">
                        {stat && stat.total > 0
                          ? `${stat.total}문제 풀음 · 정답률 ${rate}%`
                          : "아직 푼 문제 없음"}
                      </span>
                      {rate !== null && (
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg2">
                          <div
                            className={`h-full rounded-full ${rate >= 70 ? "bg-leaf" : rate >= 40 ? "bg-gold" : "bg-coral"}`}
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                      )}
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {COLUMNS.filter((c) => c.id !== col.id).map((c) => (
                          <button
                            key={c.id}
                            onClick={() => move(u.id, c.id)}
                            className="cursor-pointer rounded-full bg-bg2 px-2.5 py-1 text-[11px] font-bold text-muted hover:bg-goldsoft hover:text-gold"
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {units.length === 0 && (
                  <p className="px-2 py-4 text-center text-[13px] text-faint">
                    비어 있어요
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
