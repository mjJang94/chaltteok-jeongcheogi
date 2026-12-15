"use client";

import { useExamType, EXAM_LABEL } from "@/lib/exam";

// 선택 종목명을 텍스트로 표시 (서버 컴포넌트에서 사용)
export function ExamName() {
  const [examType] = useExamType();
  return <>{EXAM_LABEL[examType]}</>;
}

export function ExamShort() {
  const [examType] = useExamType();
  return <>{examType === "sangi" ? "산업기사" : "기사"}</>;
}

export function ExamHeroBadge({ count }: { count: number }) {
  const [examType] = useExamType();
  return (
    <>
      {examType === "sangi"
        ? `산업기사 3과목 기준 · 기출 응용 문제 ${count}개`
        : `2027년 개편 4과목 기준 · 기출 응용 문제 ${count}개`}
    </>
  );
}
