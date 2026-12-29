import type { Metadata } from "next";
import Link from "next/link";
import Mochi from "@/components/Mochi";
import { GATING_ENABLED } from "@/lib/gating";
import { EXAMS } from "@/lib/exams/registry";
import { QUESTIONS } from "@/lib/questions";
import {
  SANANGI_PRACTICAL_TASK,
  SANANGI_PRACTICAL_WRITTEN,
  SANANGI_WRITTEN,
} from "@/lib/sanangi/data";

export const metadata: Metadata = {
  title: "찰떡 | 종목 선택",
  description:
    "정보처리기사와 산업안전기사, 준비할 종목을 골라 합격에 찰싹 붙어요.",
};

// 허브: 메인 도메인 루트의 종목 선택 랜딩.
// 서브도메인(jeongcheogi./sanangi.)으로 직접 들어오면 이 화면을 거치지 않는다.
// 도메인 연결 전에는 ?exam= 쿼리로 종목을 기억한다(쿠키 저장).
const CARDS = [
  {
    exam: EXAMS.jeongcheogi,
    href: "/?exam=jeongcheogi",
    desc: "2027년 개편 4과목 필기부터 코딩 실기까지",
    meta: `문제 ${QUESTIONS.length}개 · 필기 모의고사 · 실기 기출 응용 · 코딩 실행 검증`,
  },
  {
    exam: EXAMS.sanangi,
    href: "/sanangi?exam=sanangi",
    desc: "필기 5과목부터 필답형·작업형 실기까지",
    meta: `필기 ${SANANGI_WRITTEN.length}개 · 필답형 ${SANANGI_PRACTICAL_WRITTEN.length}개 · 작업형 ${SANANGI_PRACTICAL_TASK.length}개`,
  },
];

export default function HubPage() {
  return (
    <section className="py-8 sm:py-12">
      <div className="flex flex-col items-center text-center">
        <Mochi size={120} />
        <h1 className="mt-4 text-[32px] font-extrabold leading-[1.15] tracking-tight sm:text-4xl">
          합격에 <em className="not-italic text-gold">찰싹</em> 붙는 자격증 준비
        </h1>
        <p className="mt-3 max-w-lg text-[15px] text-muted sm:text-[17px]">
          준비할 종목을 골라 주세요. 계정은 하나로 쓰고, 문제은행과 기록,
          이용권은 종목별로 따로 관리돼요.
        </p>
        <span className="mt-4 inline-block rounded-full bg-goldsoft px-3 py-1.5 text-xs font-bold text-gold sm:text-[13px]">
          {GATING_ENABLED ? "무료로 시작할 수 있어요" : "체험기간 무료 공개 중"}
        </span>
      </div>

      <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:mt-10 md:grid-cols-2">
        {CARDS.map(({ exam, href, desc, meta }) => (
          <Link
            key={exam.id}
            href={href}
            prefetch={true}
            className="rounded-3xl border border-line bg-card p-6 transition hover:-translate-y-0.5 hover:border-gold sm:p-7"
          >
            <p className="text-sm font-extrabold tracking-wide text-gold">
              {exam.brand}
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight">
              {exam.label}
            </h2>
            <p className="mt-2 text-[15px] text-muted">{desc}</p>
            <p className="mt-4 text-sm font-bold text-faint">{meta}</p>
            <span className="mt-5 inline-block rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff]">
              {exam.label} 준비하기
            </span>
          </Link>
        ))}
      </div>

      <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-faint">
        한 번 고른 종목은 다음 방문 때도 기억해요. 종목은 언제든 메뉴의
        &ldquo;종목 선택&rdquo;에서 바꿀 수 있어요.
      </p>
    </section>
  );
}
