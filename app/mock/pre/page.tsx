import Link from "next/link";
import ExamList from "@/components/ExamList";
import { PRE_MOCK } from "@/lib/mockSets";

export default function PreMockPage() {
  return (
    <section className="py-10">
      <Link href="/mock" className="text-sm font-bold text-muted hover:text-gold">
        ← 모의고사 목록
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        사전 모의고사
      </h1>
      <p className="mb-6 mt-2 text-muted">
        과목별 5문항씩 {PRE_MOCK.length}문항이에요. 틀린 단원은 공부 진행
        상황 칸반에서 복습 필요로 옮겨 두면 좋아요.
      </p>
      <ExamList questions={PRE_MOCK} groupBySubject timeLimitSec={1800} setLabel="사전 모의고사" />
    </section>
  );
}
