"use client";

import { useEffect, useMemo, useState } from "react";
import TierBadge from "@/components/TierBadge";
import UnitRoadmap from "@/components/UnitRoadmap";
import Link from "next/link";
import { EXAM_ROUNDS, buildPlan, type PlanDay } from "@/lib/studyPlan";
import GateNotice from "@/components/GateNotice";
import { useTier } from "@/lib/useTier";
import { canUse } from "@/lib/gating";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export default function CurriculumPage() {
  const { tier, signedIn, loaded } = useTier();
  const [roundId, setRoundId] = useState(EXAM_ROUNDS[0].id);
  const round = EXAM_ROUNDS.find((r) => r.id === roundId)!;
  const plan = useMemo(() => buildPlan(round.examDate), [round.examDate]);
  const byDate = useMemo(
    () => new Map(plan.map((p) => [p.date, p])),
    [plan]
  );
  const todayKey = plan[0]?.date;
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("curriculum-done") ?? "{}");
      requestAnimationFrame(() => setDone(saved));
    } catch {}
  }, []);

  function toggleDone(date: string) {
    setDone((prev) => {
      const next = { ...prev, [date]: !prev[date] };
      localStorage.setItem("curriculum-done", JSON.stringify(next));
      return next;
    });
  }

  const selectedDay: PlanDay | undefined =
    byDate.get(selected ?? todayKey ?? "") ?? plan[0];
  const doneCount = plan.filter((p) => done[p.date]).length;
  const phases = [...new Set(plan.map((p) => p.phase))].filter(
    (p) => p !== "시험일"
  );

  // 달력: 계획 첫 달부터 시험 달까지
  const months: { year: number; month: number }[] = [];
  if (plan.length > 0) {
    const start = new Date(`${plan[0].date}T00:00:00Z`);
    const end = new Date(`${round.examDate}T00:00:00Z`);
    let y = start.getUTCFullYear();
    let m = start.getUTCMonth();
    while (y < end.getUTCFullYear() || (y === end.getUTCFullYear() && m <= end.getUTCMonth())) {
      months.push({ year: y, month: m });
      m++;
      if (m > 11) {
        m = 0;
        y++;
      }
    }
  }

  if (loaded && !canUse(tier, "curriculum")) {
    return (
      <section className="py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">
          공부 커리큘럼
          <TierBadge tier="Starter" />
        </h1>
        <GateNotice
          requiredTier="starter"
          title="시험일까지 일자별 공부 순서"
          desc="실기 시험일까지 남은 기간에 맞춰 코딩 기초부터 이론, 기출 실전, 파이널 정리까지 일자별 순서를 짜드려요."
          signedIn={signedIn}
        />
      </section>
    );
  }

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">공부 커리큘럼</h1>
      <p className="mb-6 mt-2 text-muted">
        실기 시험일까지 남은 기간에 맞춰 일자별 공부 순서를 짜드려요. 코딩
        기초부터 이론, 기출 실전, 파이널 정리 순서예요.
        <TierBadge tier="Starter" />
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {EXAM_ROUNDS.map((r) => (
          <button
            key={r.id}
            onClick={() => {
              setRoundId(r.id);
              setSelected(null);
            }}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
              roundId === r.id
                ? "bg-gold text-[#ffffff]"
                : "bg-card text-muted hover:text-ink"
            }`}
          >
            {r.label} ({r.examDate.slice(5).replace("-", "/")})
          </button>
        ))}
      </div>

      <div className="mb-6 grid gap-3.5 sm:grid-cols-4">
        {phases.map((phase) => {
          const days = plan.filter((p) => p.phase === phase);
          return (
            <div
              key={phase}
              className="rounded-3xl border border-line bg-card p-5"
            >
              <b className="tracking-tight">{phase}</b>
              <p className="mt-1 text-sm text-muted">
                {days.length}일 · {days[0]?.date.slice(5).replace("-", "/")} ~{" "}
                {days[days.length - 1]?.date.slice(5).replace("-", "/")}
              </p>
            </div>
          );
        })}
      </div>

      <UnitRoadmap />

      {selectedDay && (
        <div className="mb-8 rounded-3xl border border-gold/40 bg-goldsoft p-6">
          <div className="flex flex-wrap items-center gap-3">
            <b className="text-lg tracking-tight">
              {selectedDay.date === todayKey
                ? "오늘 공부할 것"
                : `${Number(selectedDay.date.slice(5, 7))}월 ${Number(selectedDay.date.slice(8, 10))}일 공부할 것`}
            </b>
            <span className="rounded-full bg-bg2 px-3 py-1 text-xs font-bold text-muted">
              {selectedDay.phase}
            </span>
            <span className="ml-auto text-sm font-bold text-muted">
              진행 {doneCount}/{plan.length}일
            </span>
          </div>
          <p className="mt-3 text-xl font-extrabold tracking-tight">
            {selectedDay.topic}
          </p>
          <p className="mt-1 text-sm text-muted">{selectedDay.detail}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href={selectedDay.href}
              className="rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
            >
              바로 공부하러 가기
            </Link>
            <button
              onClick={() => toggleDone(selectedDay.date)}
              className={`cursor-pointer rounded-2xl border-[1.5px] px-5 py-3 font-extrabold ${
                done[selectedDay.date]
                  ? "border-leaf bg-leaf/10 text-leaf"
                  : "border-line text-muted hover:border-leaf hover:text-leaf"
              }`}
            >
              {done[selectedDay.date] ? "완료했어요 ✓" : "이 날 분량 완료 체크"}
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6">
        {months.map(({ year, month }) => {
          const first = new Date(Date.UTC(year, month, 1));
          const lastDate = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
          const blanks = first.getUTCDay();
          return (
            <div
              key={`${year}-${month}`}
              className="rounded-3xl border border-line bg-card p-5"
            >
              <b className="mb-4 block text-lg tracking-tight">
                {year}년 {month + 1}월
              </b>
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {WEEKDAYS.map((w) => (
                  <span key={w} className="py-1 text-xs font-bold text-faint">
                    {w}
                  </span>
                ))}
                {Array.from({ length: blanks }).map((_, i) => (
                  <span key={`b${i}`} />
                ))}
                {Array.from({ length: lastDate }).map((_, i) => {
                  const day = i + 1;
                  const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const p = byDate.get(key);
                  const isToday = key === todayKey;
                  const isSelected = key === (selected ?? todayKey);
                  if (!p) {
                    return (
                      <span
                        key={key}
                        className="rounded-xl py-2 text-sm text-faint/50"
                      >
                        {day}
                      </span>
                    );
                  }
                  return (
                    <button
                      key={key}
                      onClick={() => setSelected(key)}
                      className={`cursor-pointer rounded-xl px-1 py-2 text-left transition ${
                        isSelected
                          ? "bg-goldsoft ring-1 ring-gold"
                          : "hover:bg-bg2"
                      } ${done[key] ? "opacity-55" : ""}`}
                    >
                      <span
                        className={`block text-[13px] font-extrabold ${
                          isToday ? "text-gold" : "text-ink"
                        }`}
                      >
                        {day}
                        {isToday && " 오늘"}
                        {done[key] && " ✓"}
                      </span>
                      <span
                        className="mt-0.5 block truncate text-[11px] font-bold"
                        style={{ color: p.color }}
                      >
                        {p.topic}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-muted">
        일요일은 주간 복습일로 비워 뒀어요. 하루를 놓쳤으면 다음 날부터
        이어서 하면 되고, 완료 체크는 이 기기에 저장돼요.
      </p>
    </section>
  );
}
