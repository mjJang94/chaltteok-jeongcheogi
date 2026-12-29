"use client";

import { useEffect, useMemo, useState } from "react";
import { QUESTIONS } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import ExamList from "@/components/ExamList";
import TierBadge from "@/components/TierBadge";
import { useExamType, EXAM_LABEL, SANGI_SUBJECTS, sangiDifficulty } from "@/lib/exam";

const WRITTEN = QUESTIONS.filter((q) => q.kind === "written");
const SET_SIZE = 20;

// 필기 CBT: 문제은행에서 계속 풀어보는 모드
export default function CbtPage() {
  const [examType] = useExamType();
  const sangi = examType === "sangi";
  const [subject, setSubject] = useState("all");
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState<string[]>([]);
  // 업데이트 목록에서 특정 문제를 눌러 들어온 경우(?q=문제ID) 그 문제를 세트에 포함한다.
  const [targetId, setTargetId] = useState<string | null>(null);
  const [seed] = useState(() => Math.random());
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    requestAnimationFrame(() => setTargetId(q));
  }, []);

  const pool = useMemo(() => {
    const base = sangi
      ? WRITTEN.filter((q) => sangiDifficulty(q.difficulty))
      : WRITTEN;
    if (subject === "all") return base;
    if (sangi) {
      const group = SANGI_SUBJECTS.find((g) => g.id === subject);
      return group ? base.filter((q) => group.from.includes(q.subjectId)) : base;
    }
    return base.filter((q) => q.subjectId === subject);
  }, [subject, sangi]);

  const set = useMemo(() => {
    const unseen = pool.filter((q) => !seen.includes(q.id));
    const source = unseen.length >= SET_SIZE ? unseen : pool;
    const rank = (id: string) => {
      let h = Math.floor(seed * 1e9) + round * 7919;
      for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 1000000007;
      return h;
    };
    const shuffled = [...source].sort((a, b) => rank(a.id) - rank(b.id));
    const target =
      round === 0 && targetId
        ? WRITTEN.find((q) => q.id === targetId)
        : undefined;
    if (!target) return shuffled.slice(0, SET_SIZE);
    const rest = shuffled.filter((q) => q.id !== target.id);
    const picked = rest.slice(0, SET_SIZE - 1);
    // 대상 문제가 맨 앞에 고정되지 않도록 세트 안 무작위 위치에 넣는다.
    picked.splice(rank(target.id) % SET_SIZE, 0, target);
    return picked;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, round, targetId]);

  function nextSet() {
    setSeen((prev) => Array.from(new Set([...prev, ...set.map((q) => q.id)])));
    setTargetId(null);
    setRound(round + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        {EXAM_LABEL[examType]} 필기 CBT
        <TierBadge tier="Starter" note="전체 문제" />
      </h1>
      <p className="mt-2 text-muted">
        문제은행에서 계속 풀어보는 모드예요. 한 세트 {SET_SIZE}문제씩,
        다음 세트에서는 봤던 문제를 제외해요. 전체 {pool.length}문제 중{" "}
        {seen.length}문제를 봤어요.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => {
            setSubject("all");
            setRound(round + 1);
          }}
          className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
            subject === "all"
              ? "bg-gold text-[#ffffff]"
              : "bg-card text-muted hover:text-ink"
          }`}
        >
          전 과목 섞기
        </button>
        {(sangi
          ? SANGI_SUBJECTS
          : SUBJECTS.filter((s) => s.kind === "written")
        ).map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setSubject(s.id);
              setRound(round + 1);
            }}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
              subject === s.id
                ? "bg-gold text-[#ffffff]"
                : "bg-card text-muted hover:text-ink"
            }`}
          >
            {s.no} {s.name}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <ExamList
          key={`${subject}-${round}`}
          questions={set}
          subjectBreakdown
          setLabel="필기 CBT"
        />
      </div>

      <button
        onClick={nextSet}
        className="mt-6 w-full cursor-pointer rounded-2xl bg-gold py-4 text-lg font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
      >
        다음 {SET_SIZE}문제 풀기
      </button>
    </section>
  );
}
