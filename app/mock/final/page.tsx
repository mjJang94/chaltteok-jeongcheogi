import Link from "next/link";
import ExamList from "@/components/ExamList";
import { FINAL_MOCK } from "@/lib/mockSets";

export default function FinalMockPage() {
  return (
    <section className="py-10">
      <Link href="/mock" className="text-sm font-bold text-muted hover:text-gold">
        ← 모의고사 목록
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        파이널 모의고사
      </h1>
      <p className="mb-6 mt-2 text-muted">
        과목별 5문항씩 {FINAL_MOCK.length}문항이에요. 실제 시험처럼 랜덤
        순서로 섞어서 풀어 보세요.
      </p>
      <ExamList questions={FINAL_MOCK} groupBySubject timeLimitSec={1800} setLabel="파이널 모의고사" />
    </section>
  );
}
