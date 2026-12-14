import Quiz from "@/components/Quiz";
import { QUESTIONS } from "@/lib/questions";

export default function CodingPage() {
  const coding = QUESTIONS.filter((q) => q.code);
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">실기 코딩</h1>
      <p className="mb-6 mt-2 text-muted">
        C·Java·Python·SQL 코드 실행 결과 문제예요. 실행 검증 배지가 붙은
        문제는 실제로 코드를 돌려 정답을 확인했어요.
      </p>
      <Quiz questions={coding} />
    </section>
  );
}
