import { Fragment } from "react";
import { GATING_ENABLED } from "@/lib/gating";

const TIERS = [
  {
    name: "Free",
    price: "무료",
    priceNote: "무료",
    desc: "맛보기로 시작해요",
    features: [
      "오늘의 문제 하루 5문제",
      "하루 총 30문제까지 풀이",
      "과목별 맛보기 문제",
      "오답노트 최근 10개",
      "모의고사 월 1회",
      "광고 표시",
    ],
    highlight: false,
  },
  {
    name: "Starter",
    price: "4,400원",
    priceNote: "부가세 포함",
    desc: "광고 없이 전부 풀어요",
    features: [
      "광고 없음",
      "전체 문제와 이론",
      "오답노트 전체",
      "모의고사 무제한",
      "기출 회차별 전체",
      "공부 커리큘럼 캘린더",
      "공부 진행 상황 칸반",
      "주관식 직접 입력 채점",
    ],
    highlight: false,
  },
  {
    name: "Premium",
    price: "9,900원",
    priceNote: "부가세 포함",
    desc: "나에게 맞춰서 준비해요",
    features: [
      "Starter의 모든 기능",
      "약점 분석과 맞춤 출제",
      "맞춤 공부 일정 자동 생성",
      "점수 예측과 합격 가능성",
      "망각곡선 자동 복습",
      "오류 신고 우선 처리",
    ],
    highlight: true,
  },
];

// 값: true = 사용 가능, false = 사용 불가, 문자열 = 제한 조건
type Cell = boolean | string;

const COMPARISON: { category: string; rows: [string, Cell, Cell, Cell][] }[] = [
  {
    category: "문제 풀기",
    rows: [
      ["오늘의 문제", "하루 5문제", "10문제 전부", "10문제 전부"],
      ["하루 풀이 한도", "30문제", "무제한", "무제한"],
      ["과목별 문제", "맛보기", true, true],
      ["단원별 퀴즈", false, true, true],
      ["랜덤 실전 문제", false, true, true],
      ["모의고사", "월 1회", "무제한", "무제한"],
      ["기출 회차별 문제", "최근 1회차", true, true],
      ["주관식 직접 입력 채점", false, true, true],
      ["실전 타이머", false, true, true],
      ["문제 검색", true, true, true],
      ["이어 풀기", true, true, true],
    ],
  },
  {
    category: "이론 학습",
    rows: [
      ["이론 개념 페이지", "핵심 일부", true, true],
      ["출제 빈도·중요도 표시", true, true, true],
      ["개념과 연결된 바로 풀기 문제", false, true, true],
    ],
  },
  {
    category: "기록과 분석",
    rows: [
      ["오답노트", "최근 10개", true, true],
      ["북마크", "최근 10개", true, true],
      ["정답률·푼 문제 기록", true, true, true],
      ["약점 단원 분석", false, false, true],
      ["약점 맞춤 출제", false, false, true],
      ["점수 예측·합격 가능성", false, false, true],
      ["망각곡선 자동 복습", false, false, true],
      ["암기 요약본 PDF", "미리보기", "미리보기", true],
      ["플래시카드 암기 모드", false, true, true],
      ["코드 빈칸 채우기", false, true, true],
    ],
  },
  {
    category: "학습 도구",
    rows: [
      ["시험 D-day", true, true, true],
      ["공부 진행 상황 칸반", false, true, true],
      ["공부 커리큘럼 캘린더", false, true, true],
      ["맞춤 공부 일정 자동 생성", false, false, true],
      ["연속 학습 기록", true, true, true],
    ],
  },
  {
    category: "기타",
    rows: [
      ["광고", "표시됨", "없음", "없음"],
      ["오류 신고 처리", "일반", "일반", "우선"],
      ["결과 공유 카드", true, true, true],
    ],
  },
];

function Mark({ value }: { value: Cell }) {
  if (value === true)
    return <span className="font-extrabold text-leaf">✓</span>;
  if (value === false) return <span className="text-faint">—</span>;
  return <span className="text-[13px] font-semibold text-muted">{value}</span>;
}

export default function PricingPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">요금제</h1>
      <p className="mt-2 text-muted">
        필기와 실기를 각각 구매해요. Starter와 Premium은 월 구독이 아닌
        회차별 단건 결제 상품이며, 자동 갱신되지 않아요. 어느 패스든 해당
        회차 실기 시험일 밤 11시 59분 59초까지 사용할 수 있고, 표시 금액은
        부가세를 포함한 최종 결제 금액이에요.
      </p>
      <div className="mt-8 grid gap-3.5 md:grid-cols-3">
        {TIERS.map((t) => (
          <div
            key={t.name}
            className={`flex h-full flex-col rounded-3xl border p-6 ${
              t.highlight
                ? "border-gold bg-gradient-to-br from-goldsoft to-card"
                : "border-line bg-card"
            }`}
          >
            <span className="text-xs font-extrabold tracking-wide text-gold">
              {t.name}
            </span>
            <b className="mt-1.5 block text-3xl tracking-tight">{t.price}</b>
            <span className="block text-xs font-semibold text-faint">
              {t.priceNote}
            </span>
            <span className="mt-1 block text-sm text-muted">{t.desc}</span>
            <ul className="mb-6 mt-5 space-y-2 text-[14.5px]">
              {t.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span className="text-gold">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <button
              disabled
              className="mt-auto w-full cursor-not-allowed rounded-2xl border-[1.5px] border-line py-3.5 font-extrabold text-faint"
            >
              정식 오픈 준비 중
            </button>
          </div>
        ))}
      </div>

      <h2 className="mb-4 mt-12 text-2xl font-extrabold tracking-tight">
        기능 비교
      </h2>
      <div className="overflow-x-auto rounded-3xl border border-line bg-card">
        <table className="w-full min-w-[560px] border-collapse text-[14.5px]">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="px-5 py-4 font-bold text-muted">기능</th>
              <th className="w-28 px-3 py-4 text-center font-extrabold">
                Free
                <span className="block text-xs font-semibold text-faint">
                  무료
                </span>
              </th>
              <th className="w-28 px-3 py-4 text-center font-extrabold">
                Starter
                <span className="block text-xs font-semibold text-faint">
                  4,400원
                </span>
              </th>
              <th className="w-28 bg-goldsoft px-3 py-4 text-center font-extrabold text-gold">
                Premium
                <span className="block text-xs font-semibold text-gold/70">
                  9,900원
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((group) => (
              <Fragment key={group.category}>
                <tr className="bg-bg2">
                  <td
                    colSpan={4}
                    className="px-5 py-2.5 text-[13px] font-extrabold tracking-wide text-gold"
                  >
                    {group.category}
                  </td>
                </tr>
                {group.rows.map(([label, free, starter, premium]) => (
                  <tr
                    key={label}
                    className="border-b border-line/60 last:border-0"
                  >
                    <td className="px-5 py-3">{label}</td>
                    <td className="px-3 py-3 text-center">
                      <Mark value={free} />
                    </td>
                    <td className="px-3 py-3 text-center">
                      <Mark value={starter} />
                    </td>
                    <td className="bg-goldsoft/50 px-3 py-3 text-center">
                      <Mark value={premium} />
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-5 text-sm text-muted">
        {GATING_ENABLED
          ? "Free는 하루 30문제까지 풀 수 있고, 오답노트와 북마크는 최근 10개까지 보여줘요. 패스를 구매하면 해당 회차 실기 시험일까지 제한이 풀려요."
          : "지금은 무료로 모든 기능을 써볼 수 있어요. 유료 패스는 정식 오픈 때 열려요."}
      </p>
    </section>
  );
}
