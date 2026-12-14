import Link from "next/link";
import ExamList from "@/components/ExamList";
import { QUESTIONS } from "@/lib/questions";

export default async function PastSetPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { round } = await searchParams;
  const roundLabel = typeof round === "string" ? round : undefined;
  const practical = QUESTIONS.filter(
    (q) =>
      q.kind === "practical" && (!roundLabel || q.round === roundLabel)
  );
  return (
    <section className="py-10">
      <Link href="/past" className="text-sm font-bold text-muted hover:text-gold">
        ← 실기 기출 목록
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        {roundLabel ? `${roundLabel} 응용 세트` : "기출 응용 세트"}
      </h1>
      <p className="mb-6 mt-2 text-muted">
        {roundLabel
          ? `${roundLabel} 출제 경향을 분석한 자체 제작 응용 문제 ${practical.length}개예요. 랜덤 순서로 섞어서 풀 수도 있어요.`
          : `기출 개념과 출제 경향을 응용한 자체 제작 문제 ${practical.length}개예요. 랜덤 순서로 섞어서 풀 수도 있어요.`}
      </p>
      <ExamList questions={practical} allowWriteMode timeLimitSec={9000} setLabel="실기 기출 응용 세트" />
    </section>
  );
}
