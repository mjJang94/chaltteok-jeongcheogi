import { SUBJECTS } from "@/lib/subjects";
import { QUESTIONS } from "@/lib/questions";

export default function StudyPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">과목별 공부</h1>
      <p className="mb-6 mt-2 text-muted">
        2027년 개편 4과목과 실기예요. 단원별 이론과 문제는 계속 채워지고
        있어요.
      </p>
      <div className="grid gap-3.5 sm:grid-cols-2">
        {SUBJECTS.map((s) => {
          const count = QUESTIONS.filter((q) => q.subjectId === s.id).length;
          return (
            <div
              key={s.id}
              className="rounded-3xl border border-line bg-card p-6"
            >
              <span className="text-xs font-extrabold tracking-wide text-gold">
                {s.no}
              </span>
              <b className="mt-1.5 block text-lg tracking-tight">{s.name}</b>
              <span className="mt-1 block text-sm text-muted">{s.topics}</span>
              <span className="mt-4 block text-[13px] font-semibold text-faint">
                지금 풀 수 있는 문제 {count}개 · 이론 정리 준비 중
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
