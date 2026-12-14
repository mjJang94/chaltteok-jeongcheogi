import Link from "next/link";
import Kanban from "@/components/Kanban";

// 공부 진행 상황은 Starter 이상 전용.
// 결제 연동 전까지는 전원 Free로 취급해 잠금 샘플을 보여준다.
// 결제 붙일 때 entitlement 조회로 교체할 것.
export default function PlanPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">공부 진행 상황</h1>
      <p className="mb-6 mt-2 text-muted">
        시험일까지 세부 단원별로 어디까지 공부했는지, 어디를 더 풀어야 하는지
        칸반 보드로 관리해요.
      </p>

      <div className="relative">
        <div className="pointer-events-none select-none opacity-40 blur-[3px]" aria-hidden>
          <Kanban stats={[]} />
        </div>
        <div className="absolute inset-0 flex items-start justify-center pt-24">
          <div className="mx-4 w-full max-w-md rounded-[28px] border border-line bg-card p-8 text-center shadow-2xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-goldsoft">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8a33d" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </span>
            <h2 className="mt-4 text-xl font-extrabold tracking-tight">
              Starter부터 이용할 수 있어요
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              단원별 칸반 학습 플랜, 정답률 기반 복습 추천, 시험일까지 진도
              관리는 Starter 요금제 기능이에요.
            </p>
            <Link
              href="/pricing"
              className="mt-6 block rounded-2xl bg-gold px-6 py-3.5 font-extrabold text-[#241a08] hover:bg-[#f2b155]"
            >
              요금제 보러 가기
            </Link>
            <p className="mt-3 text-xs text-faint">
              필기·실기 각각 Starter 5,000원 · Premium 10,000원
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
