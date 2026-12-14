import { SUBJECTS } from "@/lib/subjects";
import { QUESTIONS } from "@/lib/questions";

function SubjectCard({ id }: { id: string }) {
  const s = SUBJECTS.find((x) => x.id === id)!;
  const count = QUESTIONS.filter((q) => q.subjectId === s.id).length;
  return (
    <div className="rounded-3xl border border-line bg-card p-6">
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
}

export default function StudyPage() {
  const written = SUBJECTS.filter((s) => s.kind === "written");
  const practical = SUBJECTS.filter((s) => s.kind === "practical");
  const practicalCount = QUESTIONS.filter(
    (q) => q.subjectId === "practical"
  ).length;

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">과목별 공부</h1>
      <p className="mt-2 text-muted">
        필기와 실기를 나눠서 준비해요. 단원별 이론과 문제는 계속 채워지고
        있어요.
      </p>

      <div className="mt-10 flex flex-wrap items-end gap-3">
        <h2 className="text-2xl font-extrabold tracking-tight">필기</h2>
        <p className="text-sm text-muted">
          2027년 개편 4과목 · 80문항 · 과목별 40점 이상, 평균 60점 이상 합격
        </p>
      </div>
      <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
        {written.map((s) => (
          <SubjectCard key={s.id} id={s.id} />
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-end gap-3">
        <h2 className="text-2xl font-extrabold tracking-tight">실기</h2>
        <p className="text-sm text-muted">
          정보처리실무 필답형 · 60점 이상 합격 · 코딩과 단답형 이론
        </p>
      </div>
      <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
        {practical.map((s) => (
          <SubjectCard key={s.id} id={s.id} />
        ))}
        <div className="rounded-3xl border border-line bg-card p-6">
          <span className="text-xs font-extrabold tracking-wide text-gold">
            실기 구성
          </span>
          <b className="mt-1.5 block text-lg tracking-tight">
            코딩 + 단답형 이론
          </b>
          <span className="mt-1 block text-sm text-muted">
            C · Java · Python · SQL 실행 검증 문제와 이론 단답형
          </span>
          <span className="mt-4 block text-[13px] font-semibold text-faint">
            지금 풀 수 있는 문제 {practicalCount}개 · 회차별 기출 응용 준비 중
          </span>
        </div>
      </div>
    </section>
  );
}
