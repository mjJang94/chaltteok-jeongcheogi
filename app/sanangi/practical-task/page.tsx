import type { Metadata } from "next";
import SanangiPracticalTask from "@/components/sanangi/SanangiPracticalTask";
import TierBadge from "@/components/TierBadge";
import { SANANGI_PRACTICAL_TASK } from "@/lib/sanangi/data";

export const metadata: Metadata = {
  title: "산업안전기사 실기 작업형 | 찰떡산안기",
  description:
    "산업안전기사 실기 작업형 사진 문제. 현장 이미지에서 위험요인과 안전조치를 찾아요.",
};

export default function SanangiPracticalTaskPage() {
  return (
    <section className="py-6 sm:py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        산업안전기사 실기 작업형
        <TierBadge tier="Starter" />
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] text-muted">
        현장 이미지를 보고 재해 유형과 위험요인·안전조치 쌍을 쓰는
        연습이에요. 현재 {SANANGI_PRACTICAL_TASK.length}문제를 풀 수 있어요.
        이미지는 AI로 생성한 것이며, 채점 기준은 서비스 자체 학습용 기준이에요.
      </p>
      <div className="mt-6">
        <SanangiPracticalTask />
      </div>
    </section>
  );
}
