"use client";

import { useState } from "react";
import { withFingerprint } from "@/lib/fingerprint";
import { SANANGI_PRACTICAL_WRITTEN } from "@/lib/sanangi/data";
import { toUserText } from "@/lib/sanangi/displayText";
import ExplanationDiagram from "@/components/sanangi/ExplanationDiagram";

// 산안기 실기 필답형: 서술 답안 입력 후 모범답안·채점 요소를 보여주고
// 스스로 체크하는 자체 채점 방식. 채점 기준은 서비스 자체 학습용 기준임을 표시한다.
export default function SanangiPracticalWritten() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const question = SANANGI_PRACTICAL_WRITTEN[index];
  const move = (next: number) => {
    setIndex(next);
    setAnswer("");
    setRevealed(false);
    setChecked({});
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-muted">
        <span>
          {index + 1} / {SANANGI_PRACTICAL_WRITTEN.length}문제
        </span>
        <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
          {question.answerMode === "choose_n"
            ? `${question.requiredCount}가지 골라 쓰기`
            : `${question.requiredCount}가지 모두 쓰기`}
        </span>
      </div>

      <article className="mt-4 rounded-3xl border border-line bg-card p-5 sm:p-7">
        <h2 className="whitespace-pre-wrap text-lg font-bold leading-relaxed sm:text-xl">
          {withFingerprint(question.question, `sanangi:${question.id}`)}
        </h2>

        <label className="mt-5 block text-sm font-extrabold text-muted">
          내 답안
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={6}
            placeholder="답안을 한 줄에 하나씩 써 보세요."
            className="mt-2 w-full rounded-2xl border-[1.5px] border-line bg-bg2 px-4 py-3.5 text-[15px] font-medium text-ink outline-none transition placeholder:text-faint focus:border-gold"
          />
        </label>

        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="mt-4 w-full cursor-pointer rounded-2xl bg-gold px-5 py-3.5 font-extrabold text-[#ffffff] hover:bg-[#5b9bff] sm:w-auto sm:px-8"
          >
            모범답안과 채점 기준 보기
          </button>
        ) : (
          <div className="mt-5 grid gap-4">
            <div className="rounded-2xl bg-card2 p-4 sm:p-5">
              <p className="font-extrabold text-gold">모범답안</p>
              <p className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed">
                {withFingerprint(question.modelAnswer, `sanangi:${question.id}`)}
              </p>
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

            <div className="rounded-2xl border border-line p-4 sm:p-5">
              <p className="font-extrabold">채점 요소 체크</p>
              <p className="mt-1 text-sm text-muted">
                내 답안에 들어간 요소를 눌러 스스로 채점해 보세요.
              </p>
              <div className="mt-3 grid gap-2">
                {question.requiredElements.map((element) => (
                  <label
                    key={element}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border-[1.5px] px-4 py-3 font-semibold transition ${
                      checked[element]
                        ? "border-leaf bg-leaf/10"
                        : "border-line hover:border-gold"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checked[element])}
                      onChange={(e) =>
                        setChecked({ ...checked, [element]: e.target.checked })
                      }
                      className="mt-1 h-4 w-4 shrink-0 accent-[#22c55e]"
                    />
                    {element}
                  </label>
                ))}
              </div>
              <p className="mt-3 text-sm font-bold text-muted">
                {question.requiredElements.filter((e) => checked[e]).length} /{" "}
                {question.requiredElements.length}개 요소 포함
              </p>
              {question.acceptedVariants.length > 0 && (
                <p className="mt-2 text-sm text-muted">
                  인정 표현: {question.acceptedVariants.join(" · ")}
                </p>
              )}
              {question.validAnswerPool && question.validAnswerPool.length > 0 && (
                <p className="mt-2 text-sm text-muted">
                  유효 답안 예시: {question.validAnswerPool.join(" · ")}
                </p>
              )}
              {question.insufficientExamples.length > 0 && (
                <p className="mt-2 text-sm text-muted">
                  부족한 답안 예시: {question.insufficientExamples.join(" · ")}
                </p>
              )}
            </div>

            {question.explanation && (
              <div className="rounded-2xl bg-card2 p-4 sm:p-5">
                <p className="font-extrabold text-gold">해설</p>
                <p className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed text-muted">
                  {withFingerprint(
                    question.explanation,
                    `sanangi:${question.id}`
                  )}
                </p>
                {question.explanationDiagram && (
                  <ExplanationDiagram diagram={question.explanationDiagram} />
                )}
              </div>
            )}

            <p className="rounded-2xl bg-goldsoft px-4 py-3 text-sm font-bold text-gold">
              {toUserText(question.scoringBasis)}
            </p>
          </div>
        )}

        <div className="mt-6 flex gap-2.5">
          <button
            onClick={() => move(Math.max(0, index - 1))}
            disabled={index === 0}
            className="cursor-pointer rounded-2xl border-[1.5px] border-line px-5 py-3 font-extrabold transition enabled:hover:border-gold enabled:hover:text-gold disabled:opacity-40"
          >
            이전 문제
          </button>
          <button
            onClick={() =>
              move(Math.min(SANANGI_PRACTICAL_WRITTEN.length - 1, index + 1))
            }
            disabled={index >= SANANGI_PRACTICAL_WRITTEN.length - 1}
            className="flex-1 cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] transition hover:bg-[#5b9bff] disabled:opacity-40"
          >
            다음 문제
          </button>
        </div>
      </article>
    </div>
  );
}
