"use client";

import { useMemo, useState } from "react";
import type { Question } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import ReportButton from "./ReportButton";

// 시험지 목록형: 전체 문제를 한 화면에 나열하고 실시간 채점
export default function ExamList({
  questions,
  groupBySubject = false,
}: {
  questions: Question[];
  groupBySubject?: boolean;
}) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [order, setOrder] = useState<Question[]>(questions);
  const [random, setRandom] = useState(false);

  const answered = Object.keys(picked).length;
  const correct = order.filter((q) => picked[q.id] === q.answer).length;
  const score =
    order.length > 0 ? Math.round((correct / order.length) * 100) : 0;
  const done = answered === order.length && order.length > 0;

  function toggleRandom() {
    if (random) {
      setOrder(questions);
      setRandom(false);
    } else {
      setOrder([...questions].sort(() => Math.random() - 0.5));
      setRandom(true);
    }
    setPicked({});
  }

  function pick(q: Question, idx: number) {
    if (picked[q.id] !== undefined) return;
    setPicked((prev) => ({ ...prev, [q.id]: idx }));
    fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: q.id, picked: idx }),
    }).catch(() => {});
  }

  const groups = useMemo(() => {
    if (!groupBySubject) return [{ subject: null, items: order }];
    return SUBJECTS.map((s) => ({
      subject: s,
      items: order.filter((q) => q.subjectId === s.id),
    })).filter((g) => g.items.length > 0);
  }, [order, groupBySubject]);

  let numbering = 0;

  return (
    <div>
      {/* 상단 고정 채점 바 */}
      <div className="sticky top-14 z-10 mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-bg2/95 px-5 py-3.5 backdrop-blur md:top-4">
        <b className="text-[15px]">
          {answered} / {order.length}문제
        </b>
        <div className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-card">
          <div
            className="h-full rounded-full bg-gold transition-all"
            style={{
              width: `${order.length ? (answered / order.length) * 100 : 0}%`,
            }}
          />
        </div>
        <span className="text-[15px] font-extrabold text-leaf">
          실시간 {score}점
        </span>
        <button
          onClick={toggleRandom}
          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-bold ${
            random ? "bg-goldsoft text-gold" : "bg-card text-muted hover:text-ink"
          }`}
        >
          랜덤 순서 {random ? "켜짐" : "꺼짐"}
        </button>
        <button
          onClick={() => setPicked({})}
          className="cursor-pointer rounded-full bg-card px-3.5 py-1.5 text-[13px] font-bold text-muted hover:text-ink"
        >
          처음부터
        </button>
      </div>

      {groups.map((g) => (
        <div key={g.subject?.id ?? "all"} className="mb-8">
          {g.subject && (
            <h2 className="mb-4 text-xl font-extrabold tracking-tight">
              {g.subject.no} {g.subject.name}
              <span className="ml-2 text-sm font-bold text-faint">
                {g.items.length}문제
              </span>
            </h2>
          )}
          <div className="grid gap-4">
            {g.items.map((q) => {
              numbering += 1;
              const num = numbering;
              const my = picked[q.id];
              const isCorrect = my === q.answer;
              return (
                <article
                  key={q.id}
                  className={`rounded-3xl border bg-card p-6 ${
                    my === undefined
                      ? "border-line"
                      : isCorrect
                        ? "border-leaf/50"
                        : "border-coral/50"
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-goldsoft text-sm font-extrabold text-gold">
                      {num}
                    </span>
                    <span className="rounded-full bg-bg2 px-2.5 py-1 text-xs font-bold text-muted">
                      {q.unit}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                        q.difficulty === "쉬움"
                          ? "bg-leaf/15 text-leaf"
                          : q.difficulty === "어려움"
                            ? "bg-coral/15 text-coral"
                            : "bg-goldsoft text-gold"
                      }`}
                    >
                      난이도 {q.difficulty}
                    </span>
                    {q.frequency === "자주 나와요" && (
                      <span className="rounded-full bg-coral/15 px-2.5 py-1 text-xs font-extrabold text-coral">
                        자주 출제
                      </span>
                    )}
                    {q.verified && (
                      <span className="rounded-full bg-leaf/15 px-2.5 py-1 text-xs font-extrabold text-leaf">
                        실행 검증 완료
                      </span>
                    )}
                    {my !== undefined && (
                      <span
                        className={`ml-auto text-sm font-extrabold ${isCorrect ? "text-leaf" : "text-coral"}`}
                      >
                        {isCorrect ? "정답" : "오답"}
                      </span>
                    )}
                  </div>

                  <p className="whitespace-pre-line text-[16px] font-semibold leading-relaxed">
                    {q.question}
                  </p>
                  {q.code && (
                    <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#0d0b08] p-4 font-mono text-[13.5px] leading-relaxed text-[#f0e6d2]">
                      {q.code}
                    </pre>
                  )}

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => {
                      let cls =
                        "border-line bg-bg2 hover:border-gold text-ink";
                      if (my !== undefined) {
                        if (idx === q.answer)
                          cls = "border-leaf bg-leaf/10 text-ink";
                        else if (idx === my)
                          cls = "border-coral bg-coral/10 text-ink";
                        else cls = "border-line bg-bg2 text-faint";
                      }
                      return (
                        <button
                          key={idx}
                          onClick={() => pick(q, idx)}
                          disabled={my !== undefined}
                          className={`cursor-pointer rounded-2xl border-[1.5px] px-4 py-3 text-left text-[15px] font-semibold transition disabled:cursor-default ${cls}`}
                        >
                          <span className="mr-2 font-extrabold text-faint">
                            {idx + 1}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {my !== undefined && (
                    <div className="mt-4 rounded-2xl bg-bg2 p-4 text-sm leading-relaxed text-muted">
                      <b className="text-gold">해설</b> {q.explanation}
                      <ReportButton questionId={q.id} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ))}

      {done && (
        <div className="rounded-3xl border border-gold/40 bg-goldsoft p-7 text-center">
          <p className="text-sm font-bold text-gold">채점 완료</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight">
            {score}점
          </p>
          <p className="mt-2 text-muted">
            {order.length}문제 중 {correct}문제 정답
            {score >= 60 ? " · 합격선 통과!" : " · 60점까지 조금만 더!"}
          </p>
          <button
            onClick={() => setPicked({})}
            className="mt-5 cursor-pointer rounded-2xl bg-gold px-6 py-3 font-extrabold text-[#241a08] hover:bg-[#f2b155]"
          >
            다시 풀기
          </button>
        </div>
      )}
    </div>
  );
}
