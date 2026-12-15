import Mochi from "@/components/Mochi";

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-line bg-card p-6">
      <b className="text-lg tracking-tight">{title}</b>
      <div className="mt-3 grid gap-2 text-[15px] leading-relaxed text-muted">
        {children}
      </div>
    </div>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <p className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-goldsoft text-xs font-extrabold text-gold">
        {n}
      </span>
      <span>{children}</span>
    </p>
  );
}

export default function GuidePage() {
  return (
    <section className="py-10">
      <div className="flex items-center gap-4">
        <Mochi size={64} mood="happy" />
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            찹쌀이 사용 가이드
          </h1>
          <p className="mt-1 text-muted">
            앱처럼 설치하는 방법부터 공부 순서까지 한 번에 정리했어요.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-4">
        <Card title="앱으로 설치하기 (Chrome)">
          <p>
            찰떡정처기는 설치형 웹앱(PWA)이라 앱스토어 없이 홈 화면에 앱처럼
            설치할 수 있어요. 설치하면 전체 화면으로 열리고, 파비콘 대신
            찹쌀이 아이콘이 보여요.
          </p>
          <b className="mt-2 text-ink">안드로이드 Chrome</b>
          <Step n={1}>Chrome으로 찰떡정처기에 접속해요.</Step>
          <Step n={2}>
            오른쪽 위 점 세 개 메뉴를 눌러요.
          </Step>
          <Step n={3}>
            앱 설치 또는 홈 화면에 추가를 눌러요. 설치 배너가 뜨면 바로
            눌러도 돼요.
          </Step>
          <Step n={4}>홈 화면에 생긴 찹쌀이 아이콘으로 실행해요.</Step>
          <b className="mt-2 text-ink">PC Chrome</b>
          <Step n={1}>Chrome으로 찰떡정처기에 접속해요.</Step>
          <Step n={2}>
            주소창 오른쪽 설치 아이콘을 누르거나, 점 세 개 메뉴에서 앱 설치를
            선택해요.
          </Step>
          <Step n={3}>설치하면 별도 창 앱으로 열리고 작업 표시줄에 고정할 수 있어요.</Step>
          <b className="mt-2 text-ink">아이폰 Safari</b>
          <Step n={1}>Safari로 찰떡정처기에 접속해요.</Step>
          <Step n={2}>하단 공유 버튼을 눌러요.</Step>
          <Step n={3}>홈 화면에 추가를 눌러요.</Step>
        </Card>

        <Card title="추천 공부 순서">
          <Step n={1}>
            사전 모의고사로 현재 실력을 점검해요. 틀린 단원은 공부 진행
            상황 칸반에서 복습 필요로 옮겨 두세요.
          </Step>
          <Step n={2}>
            매일 오늘의 문제 10개와 망각곡선 복습을 먼저 풀어요. 연속 학습
            기록이 쌓여요.
          </Step>
          <Step n={3}>
            필기는 필기 CBT로 문제은행을 계속 풀고, 실기는 기출 응용 세트와
            코딩 커리큘럼을 기초부터 따라가요.
          </Step>
          <Step n={4}>
            실기 문제는 주관식 직접 입력 모드로 풀어보세요. 실제 시험처럼
            직접 써야 기억에 남아요.
          </Step>
          <Step n={5}>
            시험 2주 전부터 파이널 모의고사와 실기 모의고사를 실전 타이머로
            풀고, 약점 맞춤으로 부족한 단원을 메워요.
          </Step>
        </Card>

        <Card title="기능 안내">
          <p>
            <b className="text-ink">이어 풀기</b> 풀다 만 세트는 홈에서 바로
            이어서 풀 수 있어요.
          </p>
          <p>
            <b className="text-ink">오답노트·북마크</b> 틀린 문제와 표시한
            문제를 모아 다시 풀어요.
          </p>
          <p>
            <b className="text-ink">약점 맞춤</b> 기록을 분석해 약점 단원과
            예상 점수를 알려줘요.
          </p>
          <p>
            <b className="text-ink">망각곡선 복습</b> 틀린 문제를 1일, 3일,
            7일, 14일 간격으로 다시 출제해요.
          </p>
          <p>
            <b className="text-ink">알림</b> 내 기록에서 오늘의 문제 알림
            시간을 설정할 수 있어요.
          </p>
          <p>
            <b className="text-ink">오류 신고</b> 해설 아래 버튼으로 문제
            오류를 알려주면 검토해 반영해요.
          </p>
        </Card>
      </div>
    </section>
  );
}
