import Quiz from "@/components/Quiz";
import { QUESTIONS } from "@/lib/questions";

export default function QuizPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">오늘의 찰떡 문제</h1>
      <p className="mb-6 mt-2 text-muted">
        매일 새벽 4시에 새 문제가 나와요. 필기와 실기를 섞어서 출제해요.
      </p>
      <Quiz questions={QUESTIONS} />
    </section>
  );
}
