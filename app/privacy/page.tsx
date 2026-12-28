const SECTIONS: [string, string][] = [
  [
    "수집하는 개인정보",
    "서비스는 구글 로그인을 통해 이름, 이메일 주소, 프로필 이미지를 수집합니다. 학습 기록(푼 문제, 정답 여부, 공부 진행 상황, 오류 신고 내용)은 서비스 제공을 위해 저장됩니다.",
  ],
  [
    "이용 목적",
    "수집한 정보는 회원 식별, 학습 기록 저장과 분석, 약점 맞춤 출제와 점수 예측, 오류 신고 처리, 서비스 개선에만 이용합니다.",
  ],
  [
    "보관과 파기",
    "개인정보는 회원 탈퇴 시 또는 수집 목적 달성 시 지체 없이 파기합니다. 다만 결제와 청약철회 등에 관한 기록은 전자상거래 등에서의 소비자보호에 관한 법률에 따라 5년, 소비자 불만 또는 분쟁 처리에 관한 기록은 3년간 보관합니다.",
  ],
  [
    "제3자 제공과 처리 위탁",
    "서비스는 이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다. 다만 서비스 운영을 위해 인증(Clerk), 데이터베이스(Supabase), 호스팅(Vercel), 결제 연동(코리아포트원) 사업자에게 처리를 위탁하며, 코리아포트원은 결제 연동 서비스 제공 업무를 위탁받아 처리합니다. 각 사업자는, 위탁 목적 범위 내에서만 정보를 처리합니다.",
  ],
  [
    "이용자의 권리",
    "이용자는 언제든지 자신의 개인정보 열람, 정정, 삭제를 요청할 수 있습니다. 요청은 이메일 jangminjong94@gmail.com 또는 전화 010-2385-3522로 접수합니다. 개인정보 보호책임자는 대표자 장민종입니다.",
  ],
  [
    "쿠키와 분석 도구",
    "서비스는 로그인 유지와 이용 통계 확인을 위해 쿠키와 분석 도구를 사용할 수 있습니다. 브라우저 설정에서 쿠키 저장을 거부할 수 있으나, 일부 기능 이용이 제한될 수 있습니다.",
  ],
];

export default function PrivacyPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">
        개인정보처리방침
      </h1>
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
