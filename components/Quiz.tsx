"use client";

import { recordAttempt } from "@/lib/pendingAttempts";

import ReportButton from "./ReportButton";
import ExplanationImage from "./ExplanationImage";
import QuestionTables from "./QuestionTables";
import ExplanationText from "./ExplanationText";
import RelatedConcepts from "./RelatedConcepts";
import QuizSettingsBar from "./QuizSettingsBar";
import DailyLimitNotice, { useDailyLimit } from "./DailyLimitNotice";
import { useQuizSettings } from "@/lib/quizSettings";
import { withFingerprint } from "@/lib/fingerprint";

import { useState } from "react";
import type { Question } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";

const MARKS = ["①", "②", "③", "④"];

export default function Quiz({ questions }: { questions: Question[] }) {
  const [cur, setCur] = useState(0);
  const [picked, setPicked] = useState<number[]>(
    () => new Array(questions.length).fill(-1)
  );
  const [revealed, setRevealed] = useState<boolean[]>(
    () => new Array(questions.length).fill(false)
  );
  const [settings] = useQuizSettings();
  const dailyLimit = useDailyLimit();
  const [optionsShown, setOptionsShown] = useState(false);
  const item = questions[cur];
  const subject = SUBJECTS.find((s) => s.id === item.subjectId);
  const done = picked.filter((p) => p !== -1).length;
  const right = picked.filter((p, i) => p === questions[i].answer).length;

  function pick(i: number) {
    if (dailyLimit.exceeded) return;
    if (picked[cur] !== -1 || revealed[cur]) return;
    const next = [...picked];
    next[cur] = i;
    setPicked(next);
    // 로그인 상태면 서버에 풀이 기록 저장 (오답노트·약점 분석용)
    recordAttempt({ questionId: item.id, picked: i });
  }

  function reveal() {
    if (picked[cur] !== -1 || revealed[cur]) return;
    if (
      settings.confirmReveal &&
      !window.confirm("정답과 해설을 먼저 볼까요? 이 문제는 맞힌 것으로 세지 않아요.")
    )
      return;
    const next = [...revealed];
    next[cur] = true;
    setRevealed(next);
  }

  function move(d: number) {
    setOptionsShown(false);
    if (d === 1 && cur === questions.length - 1) setCur(0);
    else setCur(Math.min(questions.length - 1, Math.max(0, cur + d)));
  }

  return (
    <div className="min-w-0 rounded-3xl border border-line bg-card p-4 sm:p-7">
      <DailyLimitNotice />
      <div className="mb-4">
        <QuizSettingsBar />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-goldsoft px-3 py-1 text-xs font-bold text-gold">
          {item.kind === "written" ? "필기" : "실기"} · {subject?.name} · {item.unit}
        </span>
        <span className="rounded-full bg-card2 px-3 py-1 text-xs font-bold text-muted">
          {item.frequency}
          {!settings.hideDifficulty && ` · 난이도 ${item.difficulty}`}
        </span>
        {item.verified && (
          <span className="rounded-full bg-leaf/15 px-3 py-1 text-xs font-bold text-leaf">
            코드 실행 검증 완료
          </span>
        )}
        <span className="rounded-full bg-card2 px-3 py-1 text-xs font-bold text-muted">
          {cur + 1} / {questions.length}
        </span>
      </div>

      <p className="text-lg font-bold tracking-tight">{withFingerprint(item.question, item.id)}</p>
      {item.tables && <QuestionTables tables={item.tables} />}
      {item.code && (
        <pre className="mt-4 max-w-full overflow-x-auto whitespace-pre rounded-2xl border border-line bg-[#0d0b08] p-3.5 font-mono text-[12.5px] leading-relaxed text-[#e8dfca] sm:p-4 sm:text-[13.5px]">
          {item.code}
        </pre>
      )}

      {settings.hideOptions && picked[cur] === -1 && !revealed[cur] && !optionsShown ? (
        <button
          onClick={() => setOptionsShown(true)}
          className="mt-4 w-full cursor-pointer rounded-2xl border-[1.5px] border-dashed border-line bg-bg2 px-4 py-6 text-center text-sm font-bold text-muted transition hover:border-gold hover:text-ink"
        >
          보기가 가려져 있어요. 먼저 답을 떠올린 뒤 눌러서 공개하세요
        </button>
      ) : (
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {item.options.map((opt, i) => {
          let cls =
            "rounded-2xl border-[1.5px] border-line bg-bg2 px-4 py-3.5 text-left text-[15.5px] transition hover:border-gold";
          if (picked[cur] !== -1 || revealed[cur]) {
            if (i === item.answer)
              cls += " border-leaf bg-leaf/10 font-bold hover:border-leaf";
            else if (i === picked[cur])
              cls += " border-coral bg-coral/10 hover:border-coral";
          }
          return (
            <button
              key={i}
              className={cls}
              disabled={picked[cur] !== -1 || revealed[cur]}
              onClick={() => pick(i)}
            >
              {MARKS[i]} {opt}
            </button>
          );
        })}
      </div>
      )}

      {picked[cur] === -1 && !revealed[cur] && (
        <button
          onClick={reveal}
          className="mt-3 cursor-pointer text-[13px] font-bold text-faint underline-offset-2 hover:text-muted hover:underline"
        >
          정답 먼저 보기
        </button>
      )}
      {(picked[cur] !== -1 || revealed[cur]) && (
        <div className="mt-4 rounded-2xl border border-line bg-bg2 p-4 text-[14.5px] text-ink">
          <b className="text-gold">
            {revealed[cur] && picked[cur] === -1
              ? `정답은 ${MARKS[item.answer]}번이에요. 해설을 읽고 다음 문제로 가세요.`
              : picked[cur] === item.answer
                ? "정답이에요! 합격에 찰싹 붙었어요."
                : `아쉬워요. 정답은 ${MARKS[item.answer]}번이에요.`}
          </b>
          <ExplanationText text={withFingerprint(item.explanation, item.id)} />
          {item.explanationImage && (
            <ExplanationImage image={item.explanationImage} />
          )}
          <RelatedConcepts question={item} />
          <ReportButton questionId={item.id} />
        </div>
      )}

      <div className="mt-5 flex gap-3">
        <button
          className="flex-1 cursor-pointer rounded-2xl border-[1.5px] border-line py-3.5 font-extrabold hover:border-gold hover:text-gold disabled:opacity-40"
          onClick={() => move(-1)}
          disabled={cur === 0}
        >
          이전 문제
        </button>
        <button
          className="flex-1 cursor-pointer rounded-2xl bg-gold py-3.5 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
          onClick={() => move(1)}
        >
          {cur === questions.length - 1 ? "처음부터 다시" : "다음 문제"}
        </button>
      </div>
      {done > 0 && (
        <p className="mt-4 text-center text-sm font-semibold text-muted">
          지금까지 {done}문제 풀어서 {right}문제 맞혔어요
        </p>
      )}
    </div>
  );
}
