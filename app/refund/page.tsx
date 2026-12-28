const SECTIONS: [string, string][] = [
  [
    "청약철회",
    "유료 패스를 구매한 뒤 문제 풀이나 유료 콘텐츠 열람 등 서비스를 이용하지 않은 경우, 구매일로부터 7일 이내에 청약철회를 요청하면 전액 환불합니다. 로그인만 한 경우는 이용으로 보지 않습니다.",
  ],
  [
    "이용 후 환불",
    "서비스 이용을 시작한 뒤 24시간 이내에 환불을 요청하면, 해당 회차 실기 시험일까지 남은 기간에 비례한 금액에서 환불 수수료 10%를 제외하고 환불합니다. 이용 시작 후 24시간이 지나면 환불할 수 없으며, 이용 기간이 종료된 뒤에도 환불할 수 없습니다.",
  ],
  [
    "환불 절차",
    "환불 요청은 이메일 jangminjong94@gmail.com 또는 전화 010-2385-3522로 접수하며, 확인 후 영업일 기준 3일 이내에 결제 수단으로 환불합니다. 카드 결제는 카드사 정책에 따라 취소 반영까지 시간이 걸릴 수 있습니다.",
  ],
  [
    "체험기간",
    "현재 체험기간에는 유료 결제를 받지 않으므로 환불 대상이 없습니다. 유료 서비스 시작 시 이 정책이 그대로 적용됩니다.",
  ],
];

export default function RefundPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">환불정책</h1>
      <p className="mt-2 text-sm text-muted">
        시행일: 정식 오픈 시 확정 · 현재는 체험기간 운영 중입니다.
      </p>
      <div className="mt-8 grid gap-4">
        {SECTIONS.map(([title, body]) => (
          <article
            key={title}
            className="rounded-3xl border border-line bg-card p-6"
          >
            <h2 className="font-extrabold">{title}</h2>
            <p className="mt-2 leading-relaxed text-muted">{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
