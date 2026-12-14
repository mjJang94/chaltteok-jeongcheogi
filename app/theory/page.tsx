import ExamList from "@/components/ExamList";
import { QUESTIONS } from "@/lib/questions";

export default function TheoryPage() {
  const theory = QUESTIONS.filter((q) => q.kind === "practical" && !q.code);
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">실기 이론</h1>
      <p className="mb-6 mt-2 text-muted">
        실기 단답형 이론 문제예요. 실제 시험처럼 이론 문제가 한 세트로
        출제돼요. 개념별 이론 정리 페이지는 매일 채워지고 있어요.
      </p>
      <ExamList questions={theory} />
    </section>
  );
}
