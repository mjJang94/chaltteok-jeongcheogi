"use client";

import { PRACTICAL_MOCK, PRACTICAL_MOCK_SANGI } from "@/lib/mockSets";
import { useExamType, EXAM_LABEL } from "@/lib/exam";
import ExamList from "@/components/ExamList";
import TierBadge from "@/components/TierBadge";

export default function PracticalMockPage() {
  const [examType] = useExamType();
  const set = examType === "sangi" ? PRACTICAL_MOCK_SANGI : PRACTICAL_MOCK;
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        {EXAM_LABEL[examType]} 실기 모의고사
        <TierBadge tier="Starter" note="무제한" />
      </h1>
      <p className="mb-6 mt-2 text-muted">
        출제 빈도가 높은 주제만 추려 이론과 코딩을 섞은 {set.length}
        문제예요. 실제 실기처럼 주관식 직접 입력 모드와 2시간 30분 실전
        타이머를 켜고 풀어보세요.
      </p>
      <ExamList
        key={examType}
        questions={set}
        allowWriteMode
        timeLimitSec={9000}
        setLabel="실기 모의고사"
      />
    </section>
  );
}
