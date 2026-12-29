"use client";

import { recordAttempt } from "@/lib/pendingAttempts";
import Link from "next/link";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Question } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import { gradeWritten, isWritable } from "@/lib/grade";
import ReportButton from "./ReportButton";
import ExplanationImage from "./ExplanationImage";
import QuestionTables from "./QuestionTables";
import ExplanationText from "./ExplanationText";
import TierBadge from "./TierBadge";
import RelatedConcepts from "./RelatedConcepts";
import QuizSettingsBar from "./QuizSettingsBar";
import DailyLimitNotice, { useDailyLimit } from "./DailyLimitNotice";
import { useQuizSettings } from "@/lib/quizSettings";
import { relatedConcepts } from "@/lib/conceptMatch";
import Mochi from "./Mochi";
import { withFingerprint } from "@/lib/fingerprint";

// 시험지 목록형: 전체 문제를 한 화면에 나열하고 실시간 채점
// allowWriteMode: 실기 주관식 직접 입력 채점 모드 토글 제공
export default function ExamList({
  questions,
  groupBySubject = false,
  allowWriteMode = false,
  timeLimitSec,
  setLabel,
  subjectBreakdown = false,
}: {
  questions: Question[];
  groupBySubject?: boolean;
  allowWriteMode?: boolean;
  timeLimitSec?: number;
  setLabel?: string;
  subjectBreakdown?: boolean;
}) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [order, setOrder] = useState<Question[]>(questions);
  const [random, setRandom] = useState(false);
  const [writeMode, setWriteMode] = useState(false);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [written, setWritten] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [settings] = useQuizSettings();
  const dailyLimit = useDailyLimit();
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [timeUp, setTimeUp] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [optionsShown, setOptionsShown] = useState<Record<string, boolean>>({});
  const restored = useRef(false);
  const scrolledTo = useRef("");

  // 앵커(#q-문제ID)로 들어오면 해당 문제 위치로 스크롤하고 잠시 강조한다.
  // 문제 목록이 뒤늦게 바뀌는 화면(CBT 등)에서도 대상이 나타나면 스크롤한다.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#q-")) return;
    const targetId = decodeURIComponent(hash.slice(3));
    if (!questions.some((q) => q.id === targetId)) return;
    const key = `${hash}:${questions.map((q) => q.id).join(",")}`;
    if (scrolledTo.current === key) return;
    scrolledTo.current = key;
    const t = setTimeout(() => {
      document
        .getElementById(`q-${targetId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      setHighlightId(targetId);
    }, 80);
    const clear = setTimeout(() => setHighlightId(null), 2800);
    return () => {
      clearTimeout(t);
      clearTimeout(clear);
    };
  }, [questions]);
  const progressKey =
    typeof window !== "undefined"
      ? `exam-progress:${window.location.pathname}:${questions.map((q) => q.id).join(",")}`
      : "";

  // 이어 풀기: 저장된 진행 상황 복원
  useEffect(() => {
    try {
      const raw = localStorage.getItem(progressKey);
      if (raw) {
        const saved = JSON.parse(raw);
        requestAnimationFrame(() => {
          setPicked(saved.picked ?? {});
          setWritten(saved.written ?? {});
          setInputs(saved.inputs ?? {});
          setRevealed(saved.revealed ?? {});
          if (saved.writeMode) setWriteMode(true);
        });
      }
      const savedBookmarks = JSON.parse(localStorage.getItem("bookmarks") ?? "[]");
      requestAnimationFrame(() => setBookmarks(savedBookmarks));
    } catch {}
    restored.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 진행 상황 저장 (홈 이어 풀기 카드용 요약 포함)
  useEffect(() => {
    if (!restored.current || !progressKey) return;
    const answeredCount = new Set([
      ...Object.keys(picked),
      ...Object.keys(written),
      ...Object.keys(revealed),
    ]).size;
    try {
      if (answeredCount === 0) {
        localStorage.removeItem(progressKey);
      } else {
        localStorage.setItem(
          progressKey,
          JSON.stringify({ picked, written, inputs, writeMode, revealed })
        );
      }
      const summaries = JSON.parse(
        localStorage.getItem("exam-progress-summary") ?? "{}"
      );
      if (answeredCount === 0 || answeredCount >= questions.length) {
        delete summaries[progressKey];
      } else {
        summaries[progressKey] = {
          label: setLabel ?? document.title.replace(" | 찰떡정처기", ""),
          href: window.location.pathname + window.location.search,
          answered: answeredCount,
          total: questions.length,
          updatedAt: Date.now(),
        };
      }
      localStorage.setItem("exam-progress-summary", JSON.stringify(summaries));
    } catch {}
  }, [picked, written, inputs, writeMode, revealed, progressKey, questions.length, setLabel]);

  // 실전 타이머
  useEffect(() => {
    if (remaining === null || remaining <= 0) return;
    const t = setTimeout(() => {
      if (remaining === 1) setTimeUp(true);
      setRemaining(remaining - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [remaining]);

  function toggleBookmark(id: string) {
    setBookmarks((prev) => {
      const next = prev.includes(id)
        ? prev.filter((b) => b !== id)
        : [...prev, id];
      try {
        localStorage.setItem("bookmarks", JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  const answeredIds = new Set([
    ...Object.keys(picked),
    ...Object.keys(written),
    ...Object.keys(revealed),
  ]);
  const answered = answeredIds.size;
  const correct = order.filter(
    (q) => picked[q.id] === q.answer || written[q.id] === true
  ).length;
  const score =
    order.length > 0 ? Math.round((correct / order.length) * 100) : 0;
  const done = answered === order.length && order.length > 0;

  function reset() {
    setPicked({});
    setWritten({});
    setInputs({});
    setRevealed({});
    setRemaining(null);
    setTimeUp(false);
  }

  function toggleRandom() {
    if (random) {
      setOrder(questions);
      setRandom(false);
    } else {
      setOrder([...questions].sort(() => Math.random() - 0.5));
      setRandom(true);
    }
    reset();
  }

  function pick(q: Question, idx: number) {
    if (dailyLimit.exceeded) return;
    if (timeUp || picked[q.id] !== undefined || written[q.id] !== undefined || revealed[q.id])
      return;
    setPicked((prev) => ({ ...prev, [q.id]: idx }));
    recordAttempt({ questionId: q.id, picked: idx });
  }

  function submitWritten(q: Question) {
    if (dailyLimit.exceeded) return;
    const input = inputs[q.id] ?? "";
    if (timeUp || !input.trim() || written[q.id] !== undefined || revealed[q.id]) return;
    setWritten((prev) => ({ ...prev, [q.id]: gradeWritten(q, input) }));
    recordAttempt({ questionId: q.id, answerText: input });
  }

  // 정답 먼저 보기: 풀이 기록에는 남기지 않고 해설만 연다.
  function reveal(q: Question) {
    if (revealed[q.id] || picked[q.id] !== undefined || written[q.id] !== undefined) return;
    if (
      settings.confirmReveal &&
      !window.confirm("정답과 해설을 먼저 볼까요? 이 문제는 맞힌 것으로 세지 않아요.")
    )
      return;
    setRevealed((prev) => ({ ...prev, [q.id]: true }));
  }

  const [shared, setShared] = useState(false);

  // 결과 공유 카드: 점수 이미지를 만들어 공유하거나 저장한다
  async function shareResult() {
    const label = setLabel ?? "찰떡정처기";
    const text = `${label} ${score}점! ${order.length}문제 중 ${correct}문제 정답. 합격에 찰싹 붙는 정보처리기사 준비, 찰떡정처기`;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#101318";
      ctx.fillRect(0, 0, 1080, 1080);
      ctx.fillStyle = "#1b1f26";
      ctx.beginPath();
      ctx.roundRect(90, 180, 900, 720, 60);
      ctx.fill();
      ctx.strokeStyle = "#3b8bff";
      ctx.lineWidth = 4;
      ctx.stroke();
      // 찹쌀이
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(540, 430, 165, 135, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#111111";
      for (const cx of [496, 584]) {
        ctx.beginPath();
        ctx.arc(cx, 430, 15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(540, 452, 34, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.fillStyle = "#ffc7d6";
      for (const cx of [460, 620]) {
        ctx.beginPath();
        ctx.ellipse(cx, 466, 24, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = "center";
      ctx.fillStyle = "#b0b8c1";
      ctx.font = "bold 44px sans-serif";
      ctx.fillText(label, 540, 640);
      ctx.fillStyle = "#f2f4f6";
      ctx.font = "800 150px sans-serif";
      ctx.fillText(`${score}점`, 540, 790);
      ctx.fillStyle = "#3b8bff";
      ctx.font = "bold 40px sans-serif";
      ctx.fillText(
        score >= 60 ? "합격선 통과! 찰싹 붙었어요" : "60점까지 조금만 더!",
        540,
        860
      );
      ctx.fillStyle = "#b0b8c1";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText("찰떡정처기 · chaltteok-exam.vercel.app", 540, 990);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (blob) {
        const file = new File([blob], "chaltteok-result.png", {
          type: "image/png",
        });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], text });
          setShared(true);
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "chaltteok-result.png";
        a.click();
        URL.revokeObjectURL(url);
        setShared(true);
        return;
      }
      throw new Error("no-blob");
    } catch {
      try {
        await navigator.clipboard.writeText(
          `${text}\nhttps://chaltteok-exam.vercel.app`
        );
        setShared(true);
      } catch {}
    }
  }

  const groups = useMemo(() => {
    if (!groupBySubject) return [{ subject: null, items: order }];
    return SUBJECTS.map((s) => ({
      subject: s,
      items: order.filter((q) => q.subjectId === s.id),
    })).filter((g) => g.items.length > 0);
  }, [order, groupBySubject]);


  // 다음 한 걸음: 가장 약한 단원을 찾아 그 단원 문제와 관련 개념으로 바로 연결한다.
  const unitStats = useMemo(() => {
    const map = new Map<string, { unit: string; kind: string; total: number; correct: number; firstWrong?: Question }>();
    for (const q of order) {
      const answeredQ = picked[q.id] !== undefined || written[q.id] !== undefined || revealed[q.id];
      if (!answeredQ) continue;
      const key = `${q.kind}:${q.unit}`;
      const row = map.get(key) ?? { unit: q.unit, kind: q.kind, total: 0, correct: 0 };
      row.total += 1;
      if (picked[q.id] === q.answer || written[q.id] === true) row.correct += 1;
      else if (!row.firstWrong) row.firstWrong = q;
      map.set(key, row);
    }
    return [...map.values()].sort(
      (a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total
    );
  }, [order, picked, written, revealed]);
  const weakest = unitStats.find((u) => u.correct < u.total);
  const weakestConcept = weakest?.firstWrong
    ? relatedConcepts(weakest.firstWrong, 1)[0]
    : undefined;

  const nextStep = weakest ? (
    <div className="mx-auto mt-5 max-w-md rounded-2xl bg-card px-5 py-4 text-left">
      <p className="text-xs font-extrabold text-gold">다음 한 걸음</p>
      <p className="mt-1 font-bold">
        {weakest.unit} 단원이 가장 약해요 ({weakest.total}문제 중 {weakest.correct}문제 정답)
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={`/unit?unit=${encodeURIComponent(weakest.unit)}&kind=${weakest.kind}`}
          className="rounded-full bg-gold px-4 py-2 text-sm font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
        >
          {weakest.unit} 문제 더 풀기
        </Link>
        {weakestConcept && (
          <Link
            href={`/theory/concept/${weakestConcept.slug}`}
            className="rounded-full bg-goldsoft px-4 py-2 text-sm font-extrabold text-gold hover:opacity-80"
          >
            {weakestConcept.title} 개념 정리
          </Link>
        )}
      </div>
    </div>
  ) : answered > 0 ? (
    <div className="mx-auto mt-5 max-w-md rounded-2xl bg-card px-5 py-4 text-left">
      <p className="text-xs font-extrabold text-gold">다음 한 걸음</p>
      <p className="mt-1 font-bold">전부 맞혔어요. 한 단계 어려운 세트로 가볼까요?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={order[0]?.kind === "practical" ? "/past" : "/mock/final"}
          className="rounded-full bg-gold px-4 py-2 text-sm font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
        >
          {order[0]?.kind === "practical" ? "실기 기출 응용 풀기" : "파이널 모의고사 풀기"}
        </Link>
      </div>
    </div>
  ) : null;

  return (
    <div>
      <DailyLimitNotice />
      <div className="mb-3">
        <QuizSettingsBar />
      </div>
      {/* 상단 고정 채점 바 */}
      <div className="sticky top-16 z-10 mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-bg2/95 px-4 py-3 backdrop-blur sm:gap-3 sm:px-5 sm:py-3.5 md:top-4">
        <b className="text-[15px]">
          {answered} / {order.length}문제
        </b>
        <div
          className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-card"
          role="progressbar"
          aria-label="풀이 진행률"
          aria-valuenow={answered}
          aria-valuemin={0}
          aria-valuemax={order.length}
        >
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
        {allowWriteMode && (
          <span className="flex overflow-hidden rounded-full bg-card text-[13px] font-bold">
            <button
              onClick={() => {
                setWriteMode(false);
                reset();
              }}
              className={`cursor-pointer px-3.5 py-1.5 ${
                !writeMode ? "bg-gold text-[#ffffff]" : "text-muted hover:text-ink"
              }`}
            >
              객관식
            </button>
            <button
              onClick={() => {
                setWriteMode(true);
                reset();
              }}
              className={`cursor-pointer px-3.5 py-1.5 ${
                writeMode ? "bg-gold text-[#ffffff]" : "text-muted hover:text-ink"
              }`}
            >
              주관식 직접 입력
            </button>
          </span>
        )}
        {timeLimitSec && remaining === null && !timeUp && (
          <button
            onClick={() => setRemaining(timeLimitSec)}
            className="cursor-pointer rounded-full bg-card px-3.5 py-1.5 text-[13px] font-bold text-muted hover:text-ink"
          >
            실전 타이머 시작 ({Math.round(timeLimitSec / 60)}분)
            <span className="ml-1.5 rounded-full bg-goldsoft px-2 py-0.5 text-[11px] font-extrabold text-gold">
              체험기간 무료 · Starter부터
            </span>
          </button>
        )}
        {remaining !== null && (
          <span
            className={`rounded-full px-3.5 py-1.5 text-[13px] font-extrabold ${
              remaining <= 60 ? "bg-coral/15 text-coral" : "bg-card text-ink"
            }`}
          >
            남은 시간 {String(Math.floor(remaining / 60)).padStart(2, "0")}:
            {String(remaining % 60).padStart(2, "0")}
          </span>
        )}
        <button
          onClick={toggleRandom}
          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-bold ${
            random ? "bg-goldsoft text-gold" : "bg-card text-muted hover:text-ink"
          }`}
        >
          랜덤 순서 {random ? "켜짐" : "꺼짐"}
        </button>
        <button
          onClick={reset}
          className="cursor-pointer rounded-full bg-card px-3.5 py-1.5 text-[13px] font-bold text-muted hover:text-ink"
        >
          처음부터
        </button>
      </div>

      {writeMode && (
        <p className="mb-5 text-sm text-muted">
          실제 실기처럼 답을 직접 입력해 보세요. 용어, 코드 출력 결과, SQL
          결과를 그대로 쓰면 돼요. 공백과 대소문자 차이는 채점에서 무시해요.
          <TierBadge tier="Starter" />
        </p>
      )}

      {groups.map((g, gi) => (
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
            {g.items.map((q, qi) => {
              const num =
                groups.slice(0, gi).reduce((sum, x) => sum + x.items.length, 0) +
                qi +
                1;
              const my = picked[q.id];
              const myWritten = written[q.id];
              const isRevealed = !!revealed[q.id] && my === undefined && myWritten === undefined;
              const isAnswered = my !== undefined || myWritten !== undefined || isRevealed;
              const isCorrect =
                my === q.answer || myWritten === true;
              const writable = writeMode && isWritable(q);
              return (
                <article
                  key={q.id}
                  id={`q-${q.id}`}
                  style={{
                    contentVisibility: "auto",
                    containIntrinsicSize: "auto 360px",
                  }}
                  className={`min-w-0 scroll-mt-40 rounded-3xl border bg-card p-4 transition-shadow sm:p-6 md:scroll-mt-32 ${
                    highlightId === q.id
                      ? "border-gold shadow-[0_0_0_3px_var(--color-goldsoft)]"
                      : !isAnswered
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
                    {!settings.hideDifficulty && (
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
                    )}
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
                    <button
                      onClick={() => toggleBookmark(q.id)}
                      aria-label="북마크"
                      aria-pressed={bookmarks.includes(q.id)}
                      className={`ml-auto cursor-pointer rounded-full px-2.5 py-1 text-xs font-extrabold ${
                        bookmarks.includes(q.id)
                          ? "bg-gold text-[#ffffff]"
                          : "bg-bg2 text-muted hover:text-ink"
                      }`}
                    >
                      {bookmarks.includes(q.id) ? "북마크됨" : "북마크"}
                    </button>
                    {isAnswered && (
                      <span className="animate-pop flex items-center gap-1.5">
                        <Mochi size={30} mood={isRevealed ? "default" : isCorrect ? "happy" : "sad"} />
                        <span
                          className={`text-sm font-extrabold ${isRevealed ? "text-muted" : isCorrect ? "text-leaf" : "text-coral"}`}
                        >
                          {isRevealed ? "정답 확인" : isCorrect ? "정답" : "오답"}
                        </span>
                      </span>
                    )}
                  </div>

                  <p className="text-[15px] font-semibold leading-relaxed break-words whitespace-pre-line sm:text-[16px]">
                    {withFingerprint(q.question, q.id)}
                  </p>
                  {q.tables && <QuestionTables tables={q.tables} />}
                  {q.code && (
                    <pre className="mt-4 max-w-full overflow-x-auto rounded-2xl bg-[#0d0b08] p-3.5 font-mono text-[12.5px] leading-relaxed text-[#f0e6d2] sm:p-4 sm:text-[13.5px]">
                      {q.code}
                    </pre>
                  )}

                  {writable ? (
                    <div className="mt-4">
                      <div className="flex gap-2">
                        <input
                          value={inputs[q.id] ?? ""}
                          onChange={(e) =>
                            setInputs((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") submitWritten(q);
                          }}
                          disabled={myWritten !== undefined}
                          placeholder="답을 직접 입력하세요"
                          className={`min-w-0 flex-1 rounded-2xl border-[1.5px] bg-bg2 px-4 py-3 text-[15px] font-semibold text-ink outline-none placeholder:text-faint ${
                            myWritten === undefined
                              ? "border-line focus:border-gold"
                              : isCorrect
                                ? "border-leaf"
                                : "border-coral"
                          }`}
                        />
                        <button
                          onClick={() => submitWritten(q)}
                          disabled={myWritten !== undefined}
                          className="shrink-0 cursor-pointer rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff] disabled:cursor-default disabled:opacity-50"
                        >
                          채점
                        </button>
                      </div>
                      {(isRevealed || (myWritten !== undefined && !isCorrect)) && (
                        <p className="mt-2.5 text-sm font-bold text-coral">
                          정답은 {q.options[q.answer]} 이에요
                        </p>
                      )}
                    </div>
                  ) : (
                    <>
                      {writeMode && (
                        <p className="mt-3 text-[13px] font-semibold text-faint">
                          이 문제는 객관식으로 풀어요
                        </p>
                      )}
                      {settings.hideOptions && !isAnswered && !optionsShown[q.id] ? (
                        <button
                          onClick={() =>
                            setOptionsShown((prev) => ({ ...prev, [q.id]: true }))
                          }
                          className="mt-4 w-full cursor-pointer rounded-2xl border-[1.5px] border-dashed border-line bg-bg2 px-4 py-5 text-center text-sm font-bold text-muted transition hover:border-gold hover:text-ink"
                        >
                          보기가 가려져 있어요. 먼저 답을 떠올린 뒤 눌러서 공개하세요
                        </button>
                      ) : (
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, idx) => {
                          let cls =
                            "border-line bg-bg2 hover:border-gold text-ink";
                          if (my !== undefined || isRevealed) {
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
                              disabled={isAnswered}
                              className={`cursor-pointer rounded-2xl border-[1.5px] px-3.5 py-3 text-left text-[14.5px] font-semibold break-words transition disabled:cursor-default sm:px-4 sm:text-[15px] ${cls}`}
                            >
                              <span className="mr-2 font-extrabold text-faint">
                                {idx + 1}
                              </span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      )}
                    </>
                  )}

                  {!isAnswered && !timeUp && (
                    <button
                      onClick={() => reveal(q)}
                      className="mt-3 cursor-pointer text-[13px] font-bold text-faint underline-offset-2 hover:text-muted hover:underline"
                    >
                      정답 먼저 보기
                    </button>
                  )}
                  {isAnswered && (
                    <div className="animate-fade-up mt-4 rounded-2xl bg-bg2 p-4 text-sm leading-relaxed text-muted">
                      <b className="text-gold">해설</b>
                      <ExplanationText text={withFingerprint(q.explanation, q.id)} />
                      {q.explanationImage && (
                        <ExplanationImage image={q.explanationImage} />
                      )}
                      <RelatedConcepts question={q} />
                      <ReportButton questionId={q.id} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ))}

      {timeUp && !done && (
        <div className="animate-pop rounded-3xl border border-coral/40 bg-coral/10 p-7 text-center">
          <div className="flex justify-center">
            <Mochi size={100} mood="sad" />
          </div>
          <p className="mt-2 text-sm font-bold text-coral">시간 종료</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight">
            {score}점
          </p>
          <p className="mt-2 text-muted">
            {order.length}문제 중 {answered}문제 풀고 {correct}문제 정답
          </p>
          {nextStep}
          <button
            onClick={reset}
            className="mt-5 cursor-pointer rounded-2xl bg-gold px-6 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
          >
            다시 풀기
          </button>
        </div>
      )}

      {done && (
        <div className="animate-pop rounded-3xl border border-gold/40 bg-goldsoft p-7 text-center">
          <div className="flex justify-center">
            <Mochi size={110} mood={score >= 60 ? "celebrate" : "sad"} />
          </div>
          <p className="mt-2 text-sm font-bold text-gold">채점 완료</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight">
            {score}점
          </p>
          <p className="mt-2 text-muted">
            {order.length}문제 중 {correct}문제 정답
            {score >= 60 ? " · 합격선 통과!" : " · 60점까지 조금만 더!"}
          </p>
          {subjectBreakdown &&
            (() => {
              const failed = SUBJECTS.filter((sub) => sub.kind === "written").some(
                (sub) => {
                  const items = order.filter((q) => q.subjectId === sub.id);
                  if (items.length === 0) return false;
                  const got = items.filter(
                    (q) => picked[q.id] === q.answer || written[q.id] === true
                  ).length;
                  return Math.round((got / items.length) * 100) < 40;
                }
              );
              return (
                <p className={`mt-1 text-sm font-extrabold ${score >= 60 && !failed ? "text-leaf" : "text-coral"}`}>
                  {score >= 60 && !failed
                    ? "합격 판정: 평균과 과목별 기준을 모두 넘었어요"
                    : failed
                      ? "불합격 판정: 40점 미만 과목이 있어 과락이에요"
                      : "불합격 판정: 평균 60점에 못 미쳤어요"}
                </p>
              );
            })()}
          {subjectBreakdown && (
            <div className="mx-auto mt-5 grid max-w-md gap-2 text-left">
              {SUBJECTS.filter((sub) => sub.kind === "written").map((sub) => {
                const items = order.filter((q) => q.subjectId === sub.id);
                if (items.length === 0) return null;
                const got = items.filter(
                  (q) => picked[q.id] === q.answer || written[q.id] === true
                ).length;
                const subScore = Math.round((got / items.length) * 100);
                return (
                  <div key={sub.id} className="rounded-2xl bg-card px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">
                        {sub.no} {sub.name}
                        <span className="ml-2 text-xs font-bold text-faint">
                          {items.length}문제 중 {got}문제 정답
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {subScore < 40 && (
                          <span className="rounded-full bg-coral/15 px-2 py-0.5 text-xs font-extrabold text-coral">
                            과락
                          </span>
                        )}
                        <b className={subScore < 40 ? "text-coral" : "text-leaf"}>
                          {subScore}점
                        </b>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg2">
                      <div
                        className={`h-full rounded-full ${subScore < 40 ? "bg-coral" : "bg-leaf"}`}
                        style={{ width: `${subScore}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              <p className="text-center text-xs text-muted">
                합격 기준: 과목별 40점 이상, 평균 60점 이상
              </p>
            </div>
          )}
          {nextStep}
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              onClick={shareResult}
              className="cursor-pointer rounded-2xl bg-gold px-6 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
            >
              {shared ? "공유했어요" : "결과 공유 카드 만들기"}
            </button>
            <button
              onClick={reset}
              className="cursor-pointer rounded-2xl bg-card px-6 py-3 font-extrabold text-ink hover:bg-card2"
            >
              다시 풀기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
