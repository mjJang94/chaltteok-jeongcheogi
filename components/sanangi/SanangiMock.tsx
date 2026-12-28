"use client";

import { useEffect, useMemo, useState } from "react";
import { SANANGI } from "@/lib/exams/registry";
import { withFingerprint } from "@/lib/fingerprint";
import { SANANGI_WRITTEN } from "@/lib/sanangi/data";
import ExplanationDiagram from "@/components/sanangi/ExplanationDiagram";
import ExplanationText from "@/components/ExplanationText";
import { recordAttempt } from "@/lib/pendingAttempts";

// 산안기 필기 모의고사(객관식). 풀이 기록은 exam_id=sanangi로 DB에 저장하고
// (비로그인은 로그인 시 연동), 이어 풀기 상태는 localStorage에 남긴다.
const STORAGE_KEY = "sanangi:mock-picked";

export default function SanangiMock({
  initialSubject,
}: {
  initialSubject?: string;
}) {
  const subjects = SANANGI.subjects.filter((s) => s.kind === "written");
  const [subjectId, setSubjectId] = useState<string>(
    subjects.some((s) => s.id === initialSubject) ? initialSubject! : "all"
  );
  const [order, setOrder] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) { const parsed = JSON.parse(saved); requestAnimationFrame(() => setPicked(parsed)); }
    } catch {
      // 저장값이 깨졌으면 무시하고 새로 시작
    }
  }, []);

  const questions = useMemo(() => {
    const pool =
      subjectId === "all"
        ? SANANGI_WRITTEN
        : SANANGI_WRITTEN.filter((q) => q.subjectId === subjectId);
    if (!order) return pool;
    const byId = new Map(pool.map((q) => [q.id, q]));
    return order
      .map((id) => byId.get(id))
      .filter((q): q is (typeof pool)[number] => Boolean(q));
  }, [subjectId, order]);

  const question = questions[Math.min(index, questions.length - 1)];
  const answered = questions.filter((q) => picked[q.id] !== undefined);
  const correctCount = answered.filter((q) => picked[q.id] === q.answer).length;
  const done = questions.length > 0 && answered.length === questions.length;

  const pick = (optionIndex: number) => {
    if (!question || picked[question.id] !== undefined) return;
    const next = { ...picked, [question.id]: optionIndex };
    setPicked(next);
    recordAttempt({
      questionId: question.id,
      examId: "sanangi",
      picked: optionIndex,
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 저장 실패는 풀이를 막지 않는다
    }
  };

  const restart = (shuffle: boolean) => {
    const pool =
      subjectId === "all"
        ? SANANGI_WRITTEN
        : SANANGI_WRITTEN.filter((q) => q.subjectId === subjectId);
    const ids = pool.map((q) => q.id);
    if (shuffle) {
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
    setOrder(ids);
    setIndex(0);
    const next = { ...picked };
    for (const id of ids) delete next[id];
    setPicked(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 무시
    }
  };

  if (!question) return null;
  const subject = SANANGI.subjects.find((s) => s.id === question.subjectId);
  const myPick = picked[question.id];
  const revealed = myPick !== undefined;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {[{ id: "all", no: "전체", name: "전 과목" }, ...subjects].map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setSubjectId(s.id);
              setOrder(null);
              setIndex(0);
            }}
            className={`cursor-pointer rounded-full px-3.5 py-2 text-sm font-extrabold transition ${
              subjectId === s.id
                ? "bg-gold text-[#ffffff]"
                : "bg-card text-muted hover:text-ink"
            }`}
          >
            {s.no}
            {s.id === "all" ? ` ${SANANGI_WRITTEN.length}문제` : ""}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-bold text-muted">
        <span>
          {index + 1} / {questions.length}문제
        </span>
        <span>
          푼 문제 {answered.length}개 · 맞힌 문제 {correctCount}개
        </span>
        <button
          onClick={() => restart(true)}
          className="ml-auto cursor-pointer rounded-full bg-card px-3.5 py-2 font-extrabold text-muted transition hover:bg-goldsoft hover:text-gold"
        >
          섞어서 다시 풀기
        </button>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-card">
        <div
          className="h-full rounded-full bg-gold transition-all"
          style={{
            width: `${questions.length ? (answered.length / questions.length) * 100 : 0}%`,
          }}
        />
      </div>

      <article className="mt-5 rounded-3xl border border-line bg-card p-5 sm:p-7">
        <div className="flex flex-wrap gap-2 text-xs font-extrabold">
          <span className="rounded-full bg-goldsoft px-2.5 py-1 text-gold">
            {subject?.no} {subject?.name}
          </span>
          {question.unit && (
            <span className="rounded-full bg-card2 px-2.5 py-1 text-muted">
              {question.unit}
            </span>
          )}
          {question.type && (
            <span className="rounded-full bg-card2 px-2.5 py-1 text-muted">
              {question.type}
            </span>
          )}
          {question.difficulty && (
            <span
              className={`rounded-full px-2.5 py-1 ${
                question.difficulty === "쉬움"
                  ? "bg-leaf/15 text-leaf"
                  : question.difficulty === "어려움"
                    ? "bg-coral/15 text-coral"
                    : "bg-goldsoft text-gold"
              }`}
            >
              난이도 {question.difficulty}
            </span>
          )}
        </div>

        <h2 className="mt-4 whitespace-pre-wrap text-lg font-bold leading-relaxed sm:text-xl">
          {withFingerprint(question.question, `sanangi:${question.id}`)}
        </h2>

        <div className="mt-5 grid gap-2.5">
          {question.optionsDetail.map((option, i) => {
            const isAnswer = i === question.answer;
            const isPicked = myPick === i;
            const cls = !revealed
              ? "border-line hover:border-gold"
              : isAnswer
                ? "border-leaf bg-leaf/10"
                : isPicked
                  ? "border-coral bg-coral/10"
                  : "border-line opacity-70";
            return (
              <button
                key={option.id}
                onClick={() => pick(i)}
                disabled={revealed}
                className={`rounded-2xl border-[1.5px] px-4 py-3.5 text-left font-semibold transition ${cls} ${
                  revealed ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <span className="mr-2 font-extrabold text-gold">
                  {["①", "②", "③", "④"][i]}
                </span>
                {option.text}
                {revealed && option.explanation && (
                  <span className="mt-1.5 block text-sm font-medium text-muted">
                    <ExplanationText text={option.explanation} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {revealed && (
          <div className="mt-5 rounded-2xl bg-card2 p-4 sm:p-5">
            <p
              className={`font-extrabold ${
                myPick === question.answer ? "text-leaf" : "text-coral"
              }`}
            >
              {myPick === question.answer ? "정답이에요" : "아쉬워요, 오답이에요"}
            </p>
            <div className="text-[15px] text-muted">
              <ExplanationText text={withFingerprint(question.explanation, `sanangi:${question.id}`)} />
            </div>
            {question.explanationDiagram && (
              <ExplanationDiagram diagram={question.explanationDiagram} />
            )}
            {question.source && (
              <p className="mt-2 text-sm text-faint">
                근거:{" "}
                <a
                  href={question.source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-gold hover:underline"
                >
                  {question.source.name}
                </a>
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex gap-2.5">
          <button
            onClick={() => setIndex(Math.max(0, index - 1))}
            disabled={index === 0}
            className="cursor-pointer rounded-2xl border-[1.5px] border-line px-5 py-3 font-extrabold transition enabled:hover:border-gold enabled:hover:text-gold disabled:opacity-40"
          >
            이전 문제
          </button>
          <button
            onClick={() =>
              setIndex(Math.min(questions.length - 1, index + 1))
            }
            disabled={index >= questions.length - 1}
            className="flex-1 cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] transition hover:bg-[#5b9bff] disabled:opacity-40"
          >
            다음 문제
          </button>
        </div>
      </article>

      {done && (
        <section className="mt-5 rounded-3xl border border-line bg-card p-5 sm:p-7">
          <h2 className="text-xl font-extrabold">모의고사 결과</h2>
          <p className="mt-2 text-muted">
            {questions.length}문제 중 {correctCount}문제를 맞혔어요 (
            {Math.round((correctCount / questions.length) * 100)}점).
            과목별 점수와 과락 판정은 실제 시험 기준이 확정되는 대로
            반영할게요.
          </p>
          <div className="mt-4 grid gap-2">
            {subjects.map((s) => {
              const inSet = questions.filter((q) => q.subjectId === s.id);
              if (inSet.length === 0) return null;
              const right = inSet.filter(
                (q) => picked[q.id] === q.answer
              ).length;
              return (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center gap-2 rounded-2xl bg-card2 px-4 py-3 text-sm font-bold"
                >
                  <span className="text-gold">{s.no}</span>
                  <span className="min-w-0 flex-1 truncate">{s.name}</span>
                  <span>
                    {right} / {inSet.length}
                  </span>
                </div>
              );
            })}
          </div>
          <button
            onClick={() => restart(true)}
            className="mt-5 cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
          >
            섞어서 다시 풀기
          </button>
        </section>
      )}
    </div>
  );
}
