const SECTIONS: [string, string][] = [
  [
    "청약철회",
    "유료 패스를 구매한 뒤 서비스를 이용하지 않은 경우, 구매일로부터 7일 이내에 청약철회를 요청하면 전액 환불합니다.",
  ],
  [
    "이용 후 환불",
    "서비스를 이용한 뒤에는 남은 이용 기간에 비례해 환불합니다. 환불 금액은 결제 금액에서 이용 기간에 해당하는 금액과 결제 수수료를 제외하고 산정합니다. 다만 시험일이 임박해 패스의 목적이 달성된 경우 등 관계 법령이 정한 사유에 해당하면 환불이 제한될 수 있습니다.",
  ],
  [
    "환불 절차",
    "환불 요청은 서비스 내 안내된 연락 수단으로 접수하며, 확인 후 영업일 기준 3일 이내에 결제 수단으로 환불합니다. 카드 결제는 카드사 정책에 따라 취소 반영까지 시간이 걸릴 수 있습니다.",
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
