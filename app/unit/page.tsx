"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { QUESTIONS } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import ExamList from "@/components/ExamList";
import EmptyState from "@/components/EmptyState";

const SET_SIZE = 20;

// 단원(또는 과목) 집중 퀴즈. 모의고사 결과의 "다음 한 걸음"에서 이어진다.
function UnitQuiz() {
  const params = useSearchParams();
  const unit = params.get("unit") ?? "";
  const subjectId = params.get("subject") ?? "";
  const kind = params.get("kind") ?? "";
  const [round, setRound] = useState(0);

  const pool = useMemo(
    () =>
      QUESTIONS.filter(
        (q) =>
          (!unit || q.unit === unit) &&
          (!subjectId || q.subjectId === subjectId) &&
          (!kind || q.kind === kind)
      ),
    [unit, subjectId, kind]
  );

  const set = useMemo(() => {
    if (pool.length <= SET_SIZE) return pool;
    const rank = (id: string) => {
      let h = 2166136261 + round * 7919;
      for (const ch of id) h = ((h ^ ch.charCodeAt(0)) * 16777619) >>> 0;
      return h;
    };
    return [...pool].sort((a, b) => rank(a.id) - rank(b.id)).slice(0, SET_SIZE);
  }, [pool, round]);

  const subject = SUBJECTS.find((s) => s.id === subjectId);
  const title = unit
    ? `${unit} 단원 집중 퀴즈`
    : subject
      ? `${subject.no} ${subject.name} 집중 퀴즈`
      : "단원 집중 퀴즈";

  return (
    <section className="py-10">
      <Link href="/mock" className="text-sm font-bold text-muted hover:text-gold">
        ← 모의고사 목록
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mb-6 mt-2 text-muted">
        {pool.length > 0
          ? `이 단원 문제 ${pool.length}개 중 ${set.length}문제를 풀어요. 틀린 문제는 해설 아래 관련 개념까지 같이 보세요.`
          : "아직 이 단원 문제가 없어요."}
      </p>
      {set.length > 0 ? (
        <>
          <ExamList
            key={`${unit}-${subjectId}-${kind}-${round}`}
            questions={set}
            allowWriteMode
            subjectBreakdown={kind === "written" || (!kind && !!subjectId)}
            setLabel={title}
          />
          {pool.length > SET_SIZE && (
            <button
              onClick={() => {
                setRound(round + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-6 w-full cursor-pointer rounded-2xl bg-gold py-4 text-lg font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
            >
              다른 {SET_SIZE}문제 풀기
            </button>
          )}
        </>
      ) : (
        <EmptyState
          title="이 단원 문제는 준비 중이에요"
          desc="매일 새 문제가 추가되니 곧 채워져요."
        />
      )}
    </section>
  );
}

export default function UnitPage() {
  return (
    <Suspense fallback={null}>
      <UnitQuiz />
    </Suspense>
  );
}
