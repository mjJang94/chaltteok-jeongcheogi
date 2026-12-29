"use client";

import { useEffect, useMemo, useState } from "react";
import { QUESTIONS } from "@/lib/questions";
import { CONCEPTS } from "@/lib/concepts";
import { isWritable } from "@/lib/grade";
import { withFingerprint } from "@/lib/fingerprint";
import TierBadge from "@/components/TierBadge";
import GateNotice from "@/components/GateNotice";
import { useTier } from "@/lib/useTier";
import { canUse } from "@/lib/gating";
import Mochi from "@/components/Mochi";
import EmptyState from "@/components/EmptyState";
import { useExamType } from "@/lib/exam";
import { relatedConcepts } from "@/lib/conceptMatch";
import { loadPending } from "@/lib/pendingAttempts";
import {
  loadStudyLog,
  dueConceptSlugs,
  gradeConceptCard,
} from "@/lib/studyLog";

type Card = {
  id: string;
  category: string;
  front: string;
  back: string;
  detail?: string;
  hard?: boolean;
  conceptSlug?: string;
};

// 이론 문제(짧은 정답)와 개념 핵심 체크로 플래시카드를 만든다
function buildCards(): Card[] {
  const fromQuestions: Card[] = QUESTIONS.filter(
    (q) => q.kind === "practical" && !q.code && isWritable(q)
  ).map((q) => ({
    id: `q-${q.id}`,
    category: q.unit.replace("/", "·"),
    front: q.question,
    back: q.options[q.answer],
    detail: q.explanation,
    hard: q.difficulty === "어려움",
  }));
  const fromConcepts: Card[] = CONCEPTS.map((c) => ({
    id: `c-${c.slug}`,
    conceptSlug: c.slug,
    category: c.category,
    front: `${c.title}에서 시험 직전 꼭 확인할 핵심은?`,
    back: c.keyPoints.join(" · "),
    detail: c.summary,
  }));
  return [...fromQuestions, ...fromConcepts];
}

const ALL = buildCards();

// 틀린 문제의 관련 개념 카드: 기기 로그 일정(오늘 복습분) + 비로그인 오답 기록에서 모은다
function wrongConceptCards(): Card[] {
  const slugs = new Set(dueConceptSlugs(loadStudyLog()));
  for (const p of loadPending()) {
    if ((p.examId ?? "jeongcheogi") !== "jeongcheogi") continue;
    const q = QUESTIONS.find((x) => x.id === p.questionId);
    if (!q) continue;
    const correct =
      typeof p.answerText === "string"
        ? p.answerText.trim() === q.options[q.answer].trim()
        : p.picked === q.answer;
    if (!correct) {
      for (const c of relatedConcepts(q)) slugs.add(c.slug);
    }
  }
  return ALL.filter((c) => c.conceptSlug && slugs.has(c.conceptSlug));
}
const CATEGORIES = ["전체", ...Array.from(new Set(ALL.map((c) => c.category)))];

export default function FlashcardsPage() {
  const { tier, signedIn, loaded } = useTier();
  const [examType] = useExamType();
  const [cat, setCat] = useState("전체");
  const [deck, setDeck] = useState<Card[]>(ALL);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<string[]>([]);
  const [unknown, setUnknown] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [mode, setMode] = useState<"all" | "wrong">("all");
  const [wrongCount, setWrongCount] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("flash-known") ?? "[]");
      requestAnimationFrame(() => {
        setKnown(saved);
        setWrongCount(wrongConceptCards().length);
      });
    } catch {}
  }, []);

  const pool = useMemo(() => {
    const base =
      examType === "sangi" ? ALL.filter((c) => !c.hard) : ALL;
    return cat === "전체" ? base : base.filter((c) => c.category === cat);
  }, [cat, examType]);

  function start(cards: Card[]) {
    setDeck([...cards].sort(() => Math.random() - 0.5));
    setIdx(0);
    setFlipped(false);
    setUnknown([]);
    setFinished(false);
  }

  function answer(know: boolean) {
    const card = deck[idx];
    if (mode === "wrong" && card.conceptSlug) {
      gradeConceptCard(card.conceptSlug, know);
    }
    if (know) {
      const next = Array.from(new Set([...known, card.id]));
      setKnown(next);
      try {
        localStorage.setItem("flash-known", JSON.stringify(next));
      } catch {}
    } else {
      setUnknown((prev) => [...prev, card.id]);
      const next = known.filter((id) => id !== card.id);
      setKnown(next);
      try {
        localStorage.setItem("flash-known", JSON.stringify(next));
      } catch {}
    }
    if (idx + 1 >= deck.length) setFinished(true);
    else {
      setIdx(idx + 1);
      setFlipped(false);
    }
  }

  const card = deck[idx];

  if (loaded && !canUse(tier, "flashcards")) {
    return (
      <section className="py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">
          플래시카드 암기
          <TierBadge tier="Starter" />
        </h1>
        <GateNotice
          requiredTier="starter"
          title="플래시카드 암기 모드"
          desc="카드를 뒤집으며 아는지 모르는지 표시하고, 틀린 문제의 개념은 간격 반복 카드로 다시 나와요."
          signedIn={signedIn}
        />
      </section>
    );
  }

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        플래시카드 암기
        <TierBadge tier="Starter" />
      </h1>
      <p className="mt-2 text-muted">
        카드를 눌러 뒤집고, 아는지 모르는지 표시해요. 모르는 카드만 다시
        돌릴 수 있어요. 전체 {ALL.length}장, 외운 카드 {known.length}장.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => {
            setMode("all");
            start(pool);
          }}
          className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
            mode === "all" ? "bg-ink text-bg" : "bg-card text-muted hover:text-ink"
          }`}
        >
          전체 카드
        </button>
        <button
          onClick={() => {
            const cards = wrongConceptCards();
            setWrongCount(cards.length);
            setMode("wrong");
            start(cards);
          }}
          className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
            mode === "wrong"
              ? "bg-coral text-[#ffffff]"
              : "bg-card text-muted hover:text-ink"
          }`}
        >
          오답 개념 {wrongCount}장
        </button>
      </div>
      <p className="mt-2 text-sm text-muted">
        오답 개념은 틀린 문제와 연결된 개념만 모아 간격 반복으로 다시
        보여줘요. 알면 간격이 길어지고, 모르면 내일 다시 나와요.
      </p>

      {mode === "all" && (
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => {
              setCat(c);
              start(c === "전체" ? ALL : ALL.filter((x) => x.category === c));
            }}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
              cat === c
                ? "bg-gold text-[#ffffff]"
                : "bg-card text-muted hover:text-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      )}

      {finished ? (
        <div className="animate-pop mt-8 rounded-3xl border border-gold/40 bg-goldsoft p-7 text-center">
          <div className="flex justify-center">
            <Mochi size={110} mood={unknown.length === 0 ? "celebrate" : "happy"} />
          </div>
          <p className="mt-2 text-2xl font-extrabold">
            {deck.length}장 중 {deck.length - unknown.length}장 외웠어요
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {unknown.length > 0 && (
              <button
                onClick={() =>
                  start(ALL.filter((c) => unknown.includes(c.id)))
                }
                className="cursor-pointer rounded-2xl bg-gold px-6 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
              >
                모르는 {unknown.length}장만 다시
              </button>
            )}
            <button
              onClick={() =>
                start(mode === "wrong" ? wrongConceptCards() : pool)
              }
              className="cursor-pointer rounded-2xl bg-card px-6 py-3 font-extrabold text-ink hover:bg-card2"
            >
              처음부터 다시
            </button>
          </div>
        </div>
      ) : !card ? (
        <div className="mt-8">
          <EmptyState
          title={
            mode === "wrong"
              ? "오늘 복습할 오답 개념이 없어요"
              : "이 카테고리 카드는 준비 중이에요"
          }
          desc={
            mode === "wrong"
              ? "문제를 풀다가 틀리면 관련 개념 카드가 여기에 쌓여요."
              : undefined
          }
          mood="happy"
        />
        </div>
      ) : (
        <>
          <div className="mt-8 flex items-center gap-3">
            <b className="text-[15px]">
              {idx + 1} / {deck.length}장
            </b>
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-card"
              role="progressbar"
              aria-label="암기 진행률"
              aria-valuenow={idx + 1}
              aria-valuemin={0}
              aria-valuemax={deck.length}
            >
              <div
                className="h-full rounded-full bg-gold transition-all"
                style={{ width: `${((idx + 1) / deck.length) * 100}%` }}
              />
            </div>
            <span className="rounded-full bg-bg2 px-2.5 py-1 text-xs font-bold text-muted">
              {card.category}
            </span>
          </div>

          <button
            onClick={() => setFlipped(!flipped)}
            aria-label="카드 뒤집기"
            className="mt-4 block w-full cursor-pointer [perspective:1200px]"
          >
            <span
              className={`relative block min-h-[280px] transition-transform duration-500 [transform-style:preserve-3d] ${
                flipped ? "[transform:rotateY(180deg)]" : ""
              }`}
            >
              <span className="absolute inset-0 flex flex-col items-center justify-center rounded-[28px] border border-line bg-card p-7 text-center [backface-visibility:hidden]">
                <span className="text-xs font-extrabold text-gold">질문</span>
                <span className="mt-3 text-xl font-extrabold leading-relaxed tracking-tight">
                  {withFingerprint(card.front, card.id)}
                </span>
                <span className="mt-5 text-sm font-semibold text-faint">
                  눌러서 뒤집기
                </span>
              </span>
              <span className="absolute inset-0 flex flex-col items-center justify-center rounded-[28px] border border-gold/40 bg-goldsoft p-7 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="text-xs font-extrabold text-gold">정답</span>
                <span className="mt-3 text-2xl font-extrabold leading-relaxed tracking-tight">
                  {card.back}
                </span>
                {card.detail && (
                  <span className="mt-4 text-sm leading-relaxed text-muted">
                    {card.detail}
                  </span>
                )}
              </span>
            </span>
          </button>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              onClick={() => answer(false)}
              className="cursor-pointer rounded-2xl border-[1.5px] border-coral/50 bg-coral/10 py-4 font-extrabold text-coral hover:bg-coral/20"
            >
              몰라요
            </button>
            <button
              onClick={() => answer(true)}
              className="cursor-pointer rounded-2xl bg-gold py-4 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
            >
              알아요
            </button>
          </div>
          <p className="mt-3 text-center text-sm text-faint">
            뒤집기 전에 먼저 속으로 답을 떠올려보세요.
          </p>
        </>
      )}
    </section>
  );
}
