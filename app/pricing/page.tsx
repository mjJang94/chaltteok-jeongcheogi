const TIERS = [
  {
    name: "Free",
    price: "0원",
    desc: "맛보기로 시작해요",
    features: [
      "오늘의 문제 하루 5문제",
      "과목별 맛보기 문제",
      "오답노트 최근 10개",
      "모의고사 월 1회",
      "광고 표시",
    ],
    highlight: false,
  },
  {
    name: "Starter",
    price: "5,000원",
    desc: "광고 없이 전부 풀어요",
    features: [
      "광고 없음",
      "전체 문제와 이론",
      "오답노트 전체",
      "모의고사 무제한",
      "기출 회차별 전체",
    ],
    highlight: false,
  },
  {
    name: "Premium",
    price: "10,000원",
    desc: "나에게 맞춰서 준비해요",
    features: [
      "Starter의 모든 기능",
      "약점 분석과 맞춤 출제",
      "공부 일정 자동 생성",
      "점수 예측과 합격 가능성",
      "오류 신고 우선 처리",
    ],
    highlight: true,
  },
];

export default function PricingPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">요금제</h1>
      <p className="mt-2 text-muted">
        필기와 실기를 각각 구매해요. 패스는 해당 회차 시험일까지 사용할 수
        있어요.
      </p>
      <div className="mt-8 grid gap-3.5 md:grid-cols-3">
        {TIERS.map((t) => (
          <div
            key={t.name}
            className={`rounded-3xl border p-6 ${
              t.highlight
                ? "border-gold bg-gradient-to-br from-[#2b2113] to-card"
                : "border-line bg-card"
            }`}
          >
            <span className="text-xs font-extrabold tracking-wide text-gold">
              {t.name}
            </span>
            <b className="mt-1.5 block text-3xl tracking-tight">{t.price}</b>
            <span className="mt-1 block text-sm text-muted">{t.desc}</span>
            <ul className="mt-5 space-y-2 text-[14.5px]">
              {t.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span className="text-gold">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <button
              disabled
              className="mt-6 w-full cursor-not-allowed rounded-2xl border-[1.5px] border-line py-3.5 font-extrabold text-faint"
            >
              정식 오픈 준비 중
            </button>
          </div>
        ))}
      </div>
      <p className="mt-5 text-sm text-muted">
        지금은 무료로 모든 기능을 써볼 수 있어요. 유료 패스는 정식 오픈 때
        열려요.
      </p>
    </section>
  );
}
