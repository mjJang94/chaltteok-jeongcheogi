"use client";

import Link from "next/link";
import ExamList from "@/components/ExamList";
import { PRE_MOCK, PRE_MOCK_SANGI } from "@/lib/mockSets";
import { useExamType, EXAM_LABEL } from "@/lib/exam";

export default function PreMockPage() {
  const [examType] = useExamType();
  const set = examType === "sangi" ? PRE_MOCK_SANGI : PRE_MOCK;
  return (
    <section className="py-10">
      <Link href="/mock" className="text-sm font-bold text-muted hover:text-gold">
        ← 모의고사 목록
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        {EXAM_LABEL[examType]} 사전 모의고사
      </h1>
      <p className="mb-6 mt-2 text-muted">
        과목별 5문항씩 {set.length}문항이에요. 틀린 단원은 공부 진행 상황 칸반에서 복습 필요로 옮겨 두면 좋아요.
      </p>
      <ExamList
        key={examType}
        questions={set}
        groupBySubject
        subjectBreakdown
        timeLimitSec={examType === "sangi" ? 1320 : 1800}
        setLabel="사전 모의고사"
      />
    </section>
  );
}
