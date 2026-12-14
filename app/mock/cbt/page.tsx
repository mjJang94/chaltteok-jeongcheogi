import Link from "next/link";
import { CBT_MOCK } from "@/lib/mockSets";
import ExamList from "@/components/ExamList";
import TierBadge from "@/components/TierBadge";

export default function CbtPage() {
  return (
    <section className="py-10">
      <Link href="/mock" className="text-sm font-bold text-muted hover:text-ink">
        모의고사로 돌아가기
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
        필기 CBT 실전 모드
        <TierBadge tier="Starter" note="무제한" />
      </h1>
      <p className="mb-6 mt-2 text-muted">
        실제 시험처럼 4과목 순서대로 풀어요. 지금은 {CBT_MOCK.length}문제
        축소판이고, 문제은행이 늘면 실제 80문제·2시간으로 확장돼요. 실전
        타이머를 켜고 풀어보세요. 끝나면 과목별 점수와 과락 여부를
        판정해요.
      </p>
      <ExamList
        questions={CBT_MOCK}
        groupBySubject
        timeLimitSec={3600}
        setLabel="필기 CBT 실전 모드"
        subjectBreakdown
      />
    </section>
  );
}
