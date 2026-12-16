import type { Metadata } from "next";
import SanangiPracticalWritten from "@/components/sanangi/SanangiPracticalWritten";
import TierBadge from "@/components/TierBadge";
import { SANANGI_PRACTICAL_WRITTEN } from "@/lib/sanangi/data";

export const metadata: Metadata = {
  title: "산업안전기사 실기 필답형 | 찰떡산안기",
  description:
    "산업안전기사 실기 필답형 서술 연습. 모범답안과 채점 요소로 스스로 채점해요.",
};

export default function SanangiPracticalWrittenPage() {
  return (
    <section className="py-6 sm:py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        산업안전기사 실기 필답형
        <TierBadge tier="Starter" />
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] text-muted">
        서술 답안을 먼저 써 보고, 모범답안과 채점 요소를 확인하며 스스로
        채점하는 연습이에요. 현재 {SANANGI_PRACTICAL_WRITTEN.length}문제를
        풀 수 있어요. 채점 기준은 서비스 자체 학습용 기준이며 큐넷 공식
        채점 기준이 아니에요.
      </p>
      <div className="mt-6">
        <SanangiPracticalWritten />
      </div>
    </section>
  );
}
