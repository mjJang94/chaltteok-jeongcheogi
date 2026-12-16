import type { Metadata } from "next";
import SanangiMock from "@/components/sanangi/SanangiMock";
import TierBadge from "@/components/TierBadge";
import { SANANGI } from "@/lib/exams/registry";
import { SANANGI_WRITTEN } from "@/lib/sanangi/data";

export const metadata: Metadata = {
  title: "산업안전기사 필기 모의고사 | 찰떡산안기",
  description:
    "산업안전기사 필기 5과목 객관식 모의고사. 선지별 해설까지 확인하며 풀어요.",
};

export default async function SanangiMockPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const { subject } = await searchParams;
  // 실제 문제은행 기준 과목별 문항 수 범위 (고정 숫자로 적지 않는다)
  const perSubjectCounts = SANANGI.subjects
    .filter((s) => s.kind === "written")
    .map(
      (s) => SANANGI_WRITTEN.filter((q) => q.subjectId === s.id).length
    );
  const minPerSubject = Math.min(...perSubjectCounts);
  const maxPerSubject = Math.max(...perSubjectCounts);
  return (
    <section className="py-6 sm:py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        산업안전기사 필기 모의고사
        <TierBadge tier="Starter" />
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] text-muted">
        {SANANGI.basisYears} 출제기준 5과목 객관식 문제예요. 현재 총{" "}
        {SANANGI_WRITTEN.length}문제(과목별 {minPerSubject}~
        {maxPerSubject}문제)를 풀 수 있고, 답을 고르면 바로 해설이 나와요.
        풀이 기록은 이 기기에만 저장돼요.
      </p>
      <div className="mt-6">
        <SanangiMock initialSubject={subject} />
      </div>
    </section>
  );
}
