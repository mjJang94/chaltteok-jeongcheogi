import Quiz from "@/components/Quiz";
import { QUESTIONS } from "@/lib/questions";

export default function PastPage() {
  const practical = QUESTIONS.filter((q) => q.kind === "practical");
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">실기 기출</h1>
      <p className="mb-6 mt-2 text-muted">
        공단 공개 기출의 개념을 응용한 자체 제작 문제예요. 회차별 기출 원문과
        후기 분석은 준비 중이에요.
      </p>
      <Quiz questions={practical} />
    </section>
  );
}
