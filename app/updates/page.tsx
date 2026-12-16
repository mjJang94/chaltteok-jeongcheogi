import Link from "next/link";
import { updateGroups, koreanDate } from "@/lib/updates";
import { SUBJECTS } from "@/lib/subjects";

export default function UpdatesPage() {
  const groups = updateGroups();
  return (
    <section className="py-10">
      <Link href="/" className="text-sm font-bold text-muted hover:text-gold">
        ← 홈
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        새로 업데이트된 문제
      </h1>
      <p className="mb-8 mt-2 text-muted">
        날짜별로 새로 추가된 문제 목록이에요.
      </p>

      {groups.map((g) => (
        <div key={g.date} className="mb-10">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-xl font-extrabold tracking-tight">
              {koreanDate(g.date)}
            </h2>
            <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
              {g.questions.length}문제 추가
            </span>
          </div>
          <div className="grid gap-3">
            {g.questions.map((q) => (
              <Link
                key={q.id}
                href={
                  q.kind === "written"
                    ? `/mock/cbt?q=${q.id}#q-${q.id}`
                    : q.round
                      ? `/past/set?round=${encodeURIComponent(q.round)}#q-${q.id}`
                      : `/past/set#q-${q.id}`
                }
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card px-5 py-4 transition hover:border-gold"
              >
                <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-bold text-gold">
                  {q.kind === "written" ? "필기" : "실기"} ·{" "}
                  {SUBJECTS.find((s) => s.id === q.subjectId)?.name} · {q.unit}
                </span>
                <p className="min-w-0 flex-1 truncate font-semibold">
                  {q.question}
                </p>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                    q.difficulty === "쉬움"
                      ? "bg-leaf/15 text-leaf"
                      : q.difficulty === "어려움"
                        ? "bg-coral/15 text-coral"
                        : "bg-goldsoft text-gold"
                  }`}
                >
                  난이도 {q.difficulty}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
