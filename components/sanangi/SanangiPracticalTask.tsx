"use client";

import { useEffect, useState } from "react";
import { withFingerprint } from "@/lib/fingerprint";
import { SANANGI_PRACTICAL_TASK } from "@/lib/sanangi/data";
import { toUserText } from "@/lib/sanangi/displayText";
import ExplanationDiagram from "@/components/sanangi/ExplanationDiagram";

// 산안기 실기 작업형: AI 생성 현장 이미지 + 상황 설명을 보고
// 재해 유형과 위험요인·안전조치 쌍을 쓰는 문제. 채점 기준은 자체 학습용 기준 표시.
export default function SanangiPracticalTask() {
  const [index, setIndex] = useState(0);
  const [disaster, setDisaster] = useState("");
  const [pairs, setPairs] = useState<{ hazard: string; measure: string }[]>([]);
  const [revealed, setRevealed] = useState(false);
  // 현재 문제 이미지가 다 불러와졌는지. 문제 전환 시 이전 이미지 잔상을 막는다.
  const [loadedId, setLoadedId] = useState<string | null>(null);

  const question = SANANGI_PRACTICAL_TASK[index];
  const rows =
    pairs.length === question.requiredCount
      ? pairs
      : Array.from({ length: question.requiredCount }, (_, i) => pairs[i] ?? { hazard: "", measure: "" });

  // 다음 문제 이미지를 미리 불러와 전환 시 빈 화면 시간을 줄인다.
  useEffect(() => {
    const nextQuestion = SANANGI_PRACTICAL_TASK[index + 1];
    if (nextQuestion) {
      const preload = new window.Image();
      preload.src = nextQuestion.imageFile;
    }
  }, [index]);

  const move = (next: number) => {
    if (next === index) return;
    setIndex(next);
    setDisaster("");
    setPairs([]);
    setRevealed(false);
    setLoadedId(null);
    // 새 문제의 이미지가 화면 밖에 남지 않도록 맨 위로 이동한다.
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const scored = question.validAnswers.filter((v) => !v.scoringExcluded);
  const excluded = question.validAnswers.filter((v) => v.scoringExcluded);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-muted">
        <span>
          {index + 1} / {SANANGI_PRACTICAL_TASK.length}문제
        </span>
        <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
          위험요인·안전조치 {question.requiredCount}쌍
        </span>
      </div>

      <article className="mt-4 rounded-3xl border border-line bg-card p-5 sm:p-7">
        <figure>
          {/* 작업형 이미지는 AI 생성 이미지임을 항상 표시한다 */}
          <div className="relative">
            {loadedId !== question.id && (
              <div
                aria-live="polite"
                className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-line bg-card2 text-sm font-bold text-muted"
              >
                이미지를 불러오는 중이에요
              </div>
            )}
            {/* key를 문제마다 바꿔 이전 문제 이미지가 남지 않게 한다 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={question.id}
              src={question.imageFile}
              alt={`작업형 문제 현장 이미지: ${question.publicSituation}`}
              onLoad={() => setLoadedId(question.id)}
              onError={() => setLoadedId(question.id)}
              ref={(img) => {
                // 이미 다 불러온 뒤 화면이 붙은 경우에도 로딩 표시가 남지 않게 한다
                if (img?.complete && loadedId !== question.id) {
                  setLoadedId(question.id);
                }
              }}
              className={
                loadedId === question.id
                  ? "w-full rounded-2xl border border-line object-cover"
                  : "absolute inset-0 h-full w-full rounded-2xl border border-line object-cover opacity-0"
              }
            />
          </div>
          <figcaption className="mt-2 text-sm font-bold text-faint">
            AI로 생성한 이미지예요. 실제 시험 사진과 다를 수 있어요.
          </figcaption>
        </figure>

        <p className="mt-4 rounded-2xl bg-card2 px-4 py-3 text-[15px] font-semibold">
          {question.publicSituation}
        </p>
        <h2 className="mt-4 whitespace-pre-wrap text-lg font-bold leading-relaxed sm:text-xl">
          {withFingerprint(question.question, `sanangi:${question.id}`)}
        </h2>

        <div className="mt-5 grid gap-4">
          <label className="block text-sm font-extrabold text-muted">
            재해 유형
            <input
              value={disaster}
              onChange={(e) => setDisaster(e.target.value)}
              placeholder="예: 추락"
              className="mt-2 w-full rounded-2xl border-[1.5px] border-line bg-bg2 px-4 py-3 text-[15px] font-medium text-ink outline-none transition placeholder:text-faint focus:border-gold"
            />
          </label>
          {rows.map((row, i) => (
            <div key={i} className="grid gap-2.5 sm:grid-cols-2">
              <label className="block text-sm font-extrabold text-muted">
                위험요인 {i + 1}
                <input
                  value={row.hazard}
                  onChange={(e) => {
                    const next = [...rows];
                    next[i] = { ...next[i], hazard: e.target.value };
                    setPairs(next);
                  }}
                  placeholder="사진에서 찾은 위험요인"
                  className="mt-2 w-full rounded-2xl border-[1.5px] border-line bg-bg2 px-4 py-3 text-[15px] font-medium text-ink outline-none transition placeholder:text-faint focus:border-gold"
                />
              </label>
              <label className="block text-sm font-extrabold text-muted">
                안전조치 {i + 1}
                <input
                  value={row.measure}
                  onChange={(e) => {
                    const next = [...rows];
                    next[i] = { ...next[i], measure: e.target.value };
                    setPairs(next);
                  }}
                  placeholder="대응하는 안전조치"
                  className="mt-2 w-full rounded-2xl border-[1.5px] border-line bg-bg2 px-4 py-3 text-[15px] font-medium text-ink outline-none transition placeholder:text-faint focus:border-gold"
                />
              </label>
            </div>
          ))}
        </div>

        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="mt-5 w-full cursor-pointer rounded-2xl bg-gold px-5 py-3.5 font-extrabold text-[#ffffff] hover:bg-[#5b9bff] sm:w-auto sm:px-8"
          >
            유효 답안과 채점 기준 보기
          </button>
        ) : (
          <div className="mt-5 grid gap-4">
            {question.disasterType.modelAnswer && (
              <div className="rounded-2xl bg-card2 p-4 sm:p-5">
                <p className="font-extrabold text-gold">재해 유형 모범답안</p>
                <p className="mt-1.5 text-[15px]">
                  {question.disasterType.modelAnswer}
                  {question.disasterType.acceptedVariants.length > 0 &&
                    ` (인정 표현: ${question.disasterType.acceptedVariants.join(" · ")})`}
                </p>
                {question.disasterType.scoringBasis && (
                  <p className="mt-1.5 text-sm text-muted">
                    {toUserText(question.disasterType.scoringBasis)}
                  </p>
                )}
              </div>
            )}

            <div className="rounded-2xl border border-line p-4 sm:p-5">
              <p className="font-extrabold">유효 답안 (위험요인 · 안전조치)</p>
              <div className="mt-3 grid gap-2">
                {scored.map((v) => (
                  <div
                    key={v.groupId}
                    className="rounded-2xl bg-card2 px-4 py-3 text-[15px]"
                  >
                    <b>{v.hazard}</b>
                    <span className="mt-0.5 block text-muted">{v.measure}</span>
                  </div>
                ))}
              </div>
              {excluded.map((v) => (
                <p key={v.groupId} className="mt-3 text-sm text-muted">
                  참고: {v.hazard} · {v.measure}
                  {v.scoringExcludedNotice && (
                    <span className="mt-0.5 block text-faint">
                      {toUserText(v.scoringExcludedNotice)}
                    </span>
                  )}
                </p>
              ))}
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
              move(Math.min(SANANGI_PRACTICAL_TASK.length - 1, index + 1))
            }
            disabled={index >= SANANGI_PRACTICAL_TASK.length - 1}
            className="flex-1 cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] transition hover:bg-[#5b9bff] disabled:opacity-40"
          >
            다음 문제
          </button>
        </div>
      </article>
    </div>
  );
}
