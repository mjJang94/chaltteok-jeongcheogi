"use client";

import { useState } from "react";

const TABS = ["시험일정", "응시료", "준비물", "과목·합격 기준", "응시자격"] as const;

function Card({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-line bg-card p-6">
      {title && <b className="mb-3 block text-lg tracking-tight">{title}</b>}
      {children}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-4 border-b border-line py-2.5 last:border-0">
      <span className="w-32 shrink-0 text-sm font-bold text-muted">{k}</span>
      <span className="text-sm leading-relaxed">{v}</span>
    </div>
  );
}

const ROUNDS = [
  {
    round: "2027년 1회",
    rows: [
      ["필기 원서접수", "2027년 1월 18일 ~ 1월 21일"],
      ["필기시험 (CBT)", "2027년 2월 12일 ~ 3월 2일 중 선택한 날"],
      ["필기 합격 발표", "2027년 3월 10일"],
      ["실기 원서접수", "2027년 3월 22일 ~ 3월 25일"],
      ["실기시험 (필답형)", "2027년 4월 18일"],
      ["최종 합격 발표", "2027년 6월 4일 / 6월 11일 (종목별)"],
    ] as [string, string][],
  },
  {
    round: "2027년 2회",
    rows: [
      ["필기시험 (CBT)", "2027년 5월 7일 ~ 5월 26일 중 선택한 날"],
      ["실기시험 (필답형)", "2027년 7월 10일"],
      ["원서접수·발표", "공단 공고에서 확인해 주세요"],
    ] as [string, string][],
  },
  {
    round: "2027년 3회",
    rows: [
      ["필기시험 (CBT)", "2027년 8월 13일 ~ 9월 1일 중 선택한 날"],
      ["실기시험 (필답형)", "2027년 11월 6일"],
      ["원서접수·발표", "공단 공고에서 확인해 주세요"],
    ] as [string, string][],
  },
];

export default function InfoPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("시험일정");

  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">시험정보</h1>
      <p className="mb-6 mt-2 text-muted">
        정보처리기사 필기·실기에 필요한 정보를 모아 뒀어요. 최종 확인은 항상
        큐넷(Q-Net) 공고가 기준이에요.
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
              tab === t
                ? "bg-gold text-[#241a08]"
                : "bg-card text-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "시험일정" && (
        <div className="grid gap-4">
          <div className="rounded-3xl border border-gold/40 bg-goldsoft p-6">
            <b className="tracking-tight">2027년부터 필기가 개편돼요</b>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              5과목 100문항에서 <b className="text-ink">4과목 80문항, 2시간</b>
              으로 줄어요. 소프트웨어 개발, 데이터베이스 구축, 프로그래밍 언어
              활용, 정보시스템 구축관리 순서예요.
            </p>
          </div>
          {ROUNDS.map((r) => (
            <Card key={r.round} title={r.round}>
              {r.rows.map(([k, v]) => (
                <Row key={k} k={k} v={v} />
              ))}
            </Card>
          ))}
          <p className="text-sm text-muted">
            원서접수는 큐넷에서 하고, 필기 CBT 시험장과 시간은 접수할 때
            선착순으로 골라요. 인기 시간대는 빨리 마감되니 접수 첫날 신청하는
            게 좋아요.
          </p>
        </div>
      )}

      {tab === "응시료" && (
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card title="필기 응시료">
              <p className="text-3xl font-extrabold tracking-tight">19,400원</p>
              <p className="mt-2 text-sm text-muted">인터넷 접수 기준</p>
            </Card>
            <Card title="실기 응시료">
              <p className="text-3xl font-extrabold tracking-tight">22,600원</p>
              <p className="mt-2 text-sm text-muted">인터넷 접수 기준</p>
            </Card>
          </div>
          <Card title="알아 두면 좋은 것">
            <Row k="한 번에 합격하면" v="필기 + 실기 합쳐 42,000원이에요." />
            <Row
              k="청년 응시료 지원"
              v="만 34세 이하 청년은 국가기술자격 응시료 50% 지원 제도가 운영되어 왔어요. 접수 화면에서 대상 여부를 확인하고 신청하세요."
            />
            <Row
              k="환불"
              v="접수 기간 안에는 전액, 시험일 전 일정 기간까지는 일부 환불돼요. 정확한 기준은 큐넷 접수 안내를 확인하세요."
            />
          </Card>
        </div>
      )}

      {tab === "준비물" && (
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card title="필기 (CBT)">
              <Row k="신분증" v="공단 인정 신분증 원본 (주민등록증, 운전면허증, 여권 등). 없으면 응시할 수 없어요." />
              <Row k="수험표" v="시험장과 입실 시간 확인용으로 챙기세요." />
              <Row k="그 외" v="계산기는 필요할 때만, 허용 기종만 사용할 수 있어요." />
            </Card>
            <Card title="실기 (필답형)">
              <Row k="신분증·수험표" v="필기와 같아요. 신분증은 원본만 인정돼요." />
              <Row k="검은색 볼펜" v="필수예요. 연필, 유색 펜, 지워지는 펜으로 쓴 답안은 0점 처리돼요. 두 자루 챙기세요." />
              <Row k="수정테이프" v="사용할 수 있어요. 두 줄을 긋고 고쳐 써도 돼요." />
              <Row k="계산기" v="필요시 허용 기종만, 초기화(리셋) 후 사용해요." />
            </Card>
          </div>
          <div className="rounded-3xl border border-coral/40 bg-coral/10 p-6">
            <b className="tracking-tight">이건 꼭 피하세요</b>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              휴대전화, 스마트워치, 무선 이어폰 같은 전자·통신기기를 시험 중
              소지하면 퇴실과 시험 무효 처리가 될 수 있어요. 학생증이나 캡처한
              신분증 사진은 인정되지 않아요.
            </p>
          </div>
        </div>
      )}

      {tab === "과목·합격 기준" && (
        <div className="grid gap-4">
          <Card title="필기 (2027년 개편)">
            <Row k="과목" v="1. 소프트웨어 개발 2. 데이터베이스 구축 3. 프로그래밍 언어 활용 4. 정보시스템 구축관리" />
            <Row k="문항·시간" v="과목당 20문항씩 총 80문항, 객관식 4지선다, 2시간" />
            <Row k="합격 기준" v="과목별 40점 이상이면서 전 과목 평균 60점 이상 (100점 만점)" />
            <Row k="주의" v="한 과목이라도 40점 미만이면 평균이 높아도 불합격이에요." />
          </Card>
          <Card title="정보처리산업기사 필기">
            <Row k="과목" v="1. 정보시스템 기반 기술 2. 프로그래밍 언어 활용 3. 데이터베이스 활용" />
            <Row k="문항·시간" v="과목당 20문항씩 총 60문항, 객관식 4지선다, 90분" />
            <Row k="합격 기준" v="과목별 40점 이상이면서 전 과목 평균 60점 이상" />
            <Row k="응시료" v="필기 19,400원 · 실기 20,800원" />
          </Card>
          <Card title="실기 (기사·산업기사 공통 형식)">
            <Row k="과목" v="정보처리 실무 (단답형·서술형 필답)" />
            <Row k="문항·시간" v="20문항, 2시간 30분. 코드 출력 결과, SQL, 이론 용어를 직접 써요." />
            <Row k="합격 기준" v="100점 만점에 60점 이상" />
            <Row k="필기 합격 유효" v="필기에 합격하면 합격 발표일부터 2년간 실기에 응시할 수 있어요." />
          </Card>
        </div>
      )}

      {tab === "응시자격" && (
        <div className="grid gap-4">
          <Card title="기사 응시자격 (하나만 해당하면 돼요)">
            <Row k="학력" v="관련학과 대학 졸업자 또는 졸업예정자 (정보처리기사는 사실상 모든 학과가 관련학과로 안내돼요)" />
            <Row k="산업기사" v="산업기사 취득 후 동일·유사 직무 분야 실무 1년 이상" />
            <Row k="기능사" v="기능사 취득 후 동일·유사 직무 분야 실무 3년 이상" />
            <Row k="실무 경력" v="동일·유사 직무 분야 실무 4년 이상" />
          </Card>
          <Card title="산업기사 응시자격 (하나만 해당하면 돼요)">
            <Row k="학력" v="전문대학 졸업자 또는 졸업예정자 (4년제 재학생은 절반 이상 이수 시 인정)" />
            <Row k="기능사" v="기능사 취득 후 동일·유사 직무 분야 실무 1년 이상" />
            <Row k="실무 경력" v="동일·유사 직무 분야 실무 2년 이상" />
            <Row k="다음 단계" v="산업기사 취득 후 실무 1년이면 정보처리기사 응시자격이 생겨요." />
          </Card>
          <p className="text-sm text-muted">
            응시자격 서류는 필기 합격 후 실기 접수 전에 큐넷에 제출해 심사받아야
            해요. 본인 해당 여부는 큐넷 응시자격 자가진단으로 먼저 확인해 보세요.
          </p>
        </div>
      )}

      <p className="mt-8 text-[13px] text-faint">
        일정은 한국산업인력공단 공고 제2026-195호 기준, 응시료와 준비물은
        큐넷 안내 기준이에요. 변경될 수 있으니 접수 전 큐넷에서 다시 확인해
        주세요.
      </p>
    </section>
  );
}
