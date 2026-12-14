import ExamList from "@/components/ExamList";
import { QUESTIONS } from "@/lib/questions";

export default function MockPage() {
  const written = QUESTIONS.filter((q) => q.kind === "written");
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">모의고사</h1>
      <p className="mb-6 mt-2 text-muted">
        필기 4과목 시험지예요. 실제 시험은 80문항 2시간, 과목별 40점
        이상·평균 60점 이상 합격. 지금은 문제 은행 {written.length}개로
        구성된 연습 세트예요.
      </p>
      <ExamList questions={written} groupBySubject />
    </section>
  );
}
