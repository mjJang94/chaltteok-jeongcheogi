import SummaryDoc from "@/components/SummaryDoc";
import GateNotice from "@/components/GateNotice";
import { getTier } from "@/lib/entitlement";
import { canUse } from "@/lib/gating";
import Link from "next/link";

// 게이팅 꺼짐(체험기간)에는 전체 공개. 켜지면 Premium 전용,
// Free·Starter는 /summary 미리보기까지만 본다.
export default async function CodingSummaryPage() {
  const { tier, signedIn } = await getTier();
  if (!canUse(tier, "summaryPdf")) {
    return (
      <section className="py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">
          실기 코딩 암기 요약본
        </h1>
        <GateNotice
          requiredTier="premium"
          title="암기 요약본 전체와 가림막 모드"
          desc="시험 직전에 외울 핵심만 엄선한 요약본 전체와, 키워드를 가리고 떠올리는 가림막 모드를 사용할 수 있어요."
          signedIn={signedIn}
        />
        <p className="mt-6 text-sm">
          <Link href="/summary" className="font-bold text-gold hover:underline">
            요약본 미리보기로 돌아가기
          </Link>
        </p>
      </section>
    );
  }
  return <SummaryDoc kind="coding" />;
}
