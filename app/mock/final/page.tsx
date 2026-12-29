"use client";

import Link from "next/link";
import ExamList from "@/components/ExamList";
import { FINAL_MOCK, FINAL_MOCK_SANGI } from "@/lib/mockSets";
import { useExamType, EXAM_LABEL } from "@/lib/exam";

export default function FinalMockPage() {
  const [examType] = useExamType();
  const set = examType === "sangi" ? FINAL_MOCK_SANGI : FINAL_MOCK;
  return (
    <section className="py-10">
      <Link href="/mock" className="text-sm font-bold text-muted hover:text-gold">
        ← 모의고사 목록
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        {EXAM_LABEL[examType]} 파이널 모의고사
      </h1>
      <p className="mb-6 mt-2 text-muted">
        과목별 5문항씩 {set.length}문항이에요. 실제 시험처럼 랜덤 순서로 섞어서 풀어 보세요.
      </p>
      <ExamList
        key={examType}
        questions={set}
        groupBySubject
        subjectBreakdown
        timeLimitSec={examType === "sangi" ? 1320 : 1800}
        setLabel="파이널 모의고사"
      />
    </section>
  );
}
