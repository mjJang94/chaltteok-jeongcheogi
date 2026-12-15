import Link from "next/link";
import { notFound } from "next/navigation";
import { CONCEPTS } from "@/lib/concepts";
import { QUESTIONS } from "@/lib/questions";
import ExamList from "@/components/ExamList";
import TierBadge from "@/components/TierBadge";

export function generateStaticParams() {
  return CONCEPTS.map((c) => ({ slug: c.slug }));
}

export default async function ConceptPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const concept = CONCEPTS.find((c) => c.slug === slug);
  if (!concept) notFound();

  const related = QUESTIONS.filter((q) =>
    concept.relatedUnits.includes(q.unit)
  )
    .sort(
      (a, b) =>
        concept.relatedUnits.indexOf(a.unit) -
        concept.relatedUnits.indexOf(b.unit)
    )
    .slice(0, 10);

  return (
    <section className="py-10">
      <Link href="/theory" className="text-sm font-bold text-muted hover:text-ink">
        실기 이론으로 돌아가기
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
          {concept.category}
        </span>
        <span className="rounded-full bg-bg2 px-2.5 py-1 text-xs font-bold text-muted">
          핵심 개념 정리
        </span>
      </div>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
        {concept.title}
      </h1>
      <p className="mt-2 text-muted">{concept.summary}</p>

      <div className="mt-8 grid gap-4">
        {concept.sections.map((s) => (
          <article
            key={s.heading}
            className="rounded-3xl border border-line bg-card p-6"
          >
            <h2 className="text-lg font-extrabold">{s.heading}</h2>
            <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
          </article>
        ))}
        <article className="rounded-3xl border border-gold/40 bg-goldsoft p-6">
          <h2 className="text-lg font-extrabold text-gold">시험 직전 체크</h2>
          <ul className="mt-3 grid gap-2">
            {concept.keyPoints.map((k) => (
              <li key={k} className="flex gap-2 font-semibold">
                <span className="text-gold">•</span>
                {k}
              </li>
            ))}
          </ul>
        </article>
      </div>

      {related.length > 0 && (
        <>
          <h2 className="mb-1 mt-10 text-2xl font-extrabold tracking-tight">
            연결 문제 풀기
            <TierBadge tier="Starter" />
          </h2>
          <p className="mb-5 text-sm text-muted">
            방금 정리한 개념이 나오는 문제예요.
          </p>
          <ExamList questions={related} allowWriteMode />
        </>
      )}
    </section>
  );
}
