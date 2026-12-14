"use client";

import { useMemo, useState } from "react";
import { QUESTIONS } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import ExamList from "@/components/ExamList";
import TierBadge from "@/components/TierBadge";

const WRITTEN = QUESTIONS.filter((q) => q.kind === "written");
const SET_SIZE = 20;

// 필기 CBT: 문제은행에서 계속 풀어보는 모드
export default function CbtPage() {
  const [subject, setSubject] = useState("all");
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState<string[]>([]);

  const pool = useMemo(
    () =>
      subject === "all"
        ? WRITTEN
        : WRITTEN.filter((q) => q.subjectId === subject),
    [subject]
  );

  const set = useMemo(() => {
    const unseen = pool.filter((q) => !seen.includes(q.id));
    const source = unseen.length >= SET_SIZE ? unseen : pool;
    return [...source]
      .sort(() => Math.random() - 0.5)
      .slice(0, SET_SIZE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, round]);

  function nextSet() {
    setSeen((prev) => Array.from(new Set([...prev, ...set.map((q) => q.id)])));
    setRound(round + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        필기 CBT
        <TierBadge tier="Starter" note="전체 문제" />
      </h1>
      <p className="mt-2 text-muted">
        문제은행에서 계속 풀어보는 모드예요. 한 세트 {SET_SIZE}문제씩,
        풀었던 문제는 다음 세트에서 제외돼요. 전체 {WRITTEN.length}문제 중{" "}
        {seen.length}문제 풀었어요.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => {
            setSubject("all");
            setRound(round + 1);
          }}
          className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
            subject === "all"
              ? "bg-gold text-[#241a08]"
              : "bg-card text-muted hover:text-ink"
          }`}
        >
          전 과목 섞기
        </button>
        {SUBJECTS.filter((s) => s.kind === "written").map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setSubject(s.id);
              setRound(round + 1);
            }}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
              subject === s.id
                ? "bg-gold text-[#241a08]"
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
          setLabel="필기 CBT"
        />
      </div>

      <button
        onClick={nextSet}
        className="mt-6 w-full cursor-pointer rounded-2xl bg-gold py-4 text-lg font-extrabold text-[#241a08] hover:bg-[#f2b155]"
      >
        다음 {SET_SIZE}문제 풀기
      </button>
    </section>
  );
}
