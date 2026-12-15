import Link from "next/link";
import TierBadge from "@/components/TierBadge";
import Mochi from "@/components/Mochi";

export default function SummaryPage() {
  return (
    <section className="py-10">
      <div className="flex items-center gap-4">
        <Mochi size={64} mood="celebrate" />
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            암기 요약본
            <TierBadge tier="Premium" />
          </h1>
          <p className="mt-1 text-muted">
            코딩과 이론을 따로 정리했어요. 필요한 요약본을 골라 PDF로
            저장하세요.
          </p>
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/summary/coding"
          className="rounded-3xl border border-line bg-card p-6 transition hover:-translate-y-0.5 hover:border-gold"
        >
          <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
            실기 코딩
          </span>
          <b className="mt-3 block text-xl tracking-tight">코딩 요약본 PDF</b>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            C, Java, Python, SQL 문법표와 코드 예시, 연산자 우선순위,
            자료구조 비교까지 한 번에 정리했어요.
          </p>
          <span className="mt-4 inline-block rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#241a08]">
            보러 가기
          </span>
        </Link>
        <Link
          href="/summary/theory"
          className="rounded-3xl border border-line bg-card p-6 transition hover:-translate-y-0.5 hover:border-gold"
        >
          <span className="rounded-full bg-mint/15 px-2.5 py-1 text-xs font-extrabold text-mint">
            실기 이론
          </span>
          <b className="mt-3 block text-xl tracking-tight">이론 요약본 PDF</b>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            DB, 네트워크·OS, SW 설계, 테스트, 보안 치트시트와 개념별 시험
            직전 체크, 함정 포인트를 모았어요.
          </p>
          <span className="mt-4 inline-block rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#241a08]">
            보러 가기
          </span>
        </Link>
      </div>
    </section>
  );
}
