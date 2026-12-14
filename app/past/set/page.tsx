import Link from "next/link";
import ExamList from "@/components/ExamList";
import { QUESTIONS } from "@/lib/questions";

export default function PastSetPage() {
  const practical = QUESTIONS.filter((q) => q.kind === "practical");
  return (
    <section className="py-10">
      <Link href="/past" className="text-sm font-bold text-muted hover:text-gold">
        ← 실기 기출 목록
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        기출 응용 세트
      </h1>
      <p className="mb-6 mt-2 text-muted">
        공단 공개 기출의 개념을 응용한 자체 제작 문제 {practical.length}
        개예요. 랜덤 순서로 섞어서 풀 수도 있어요.
      </p>
      <ExamList questions={practical} />
    </section>
  );
}
