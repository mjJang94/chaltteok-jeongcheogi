// 실기 시험일까지 일자별 공부 커리큘럼 생성
// 단계: 코딩 기초 → 이론 핵심 → 기출 응용 실전 → 파이널 정리
// 남은 기간에 맞춰 단계 비중을 자동 배분한다.

export type PlanDay = {
  date: string; // YYYY-MM-DD (KST)
  phase: string;
  topic: string;
  detail: string;
  href: string;
  color: string;
};

export const EXAM_ROUNDS = [
  { id: "2027-1", label: "2027년 1회 실기", examDate: "2027-04-18" },
  { id: "2027-2", label: "2027년 2회 실기", examDate: "2027-07-10" },
  { id: "2027-3", label: "2027년 3회 실기", examDate: "2027-11-06" },
];

type Topic = { topic: string; detail: string; href: string; color: string };

const CODING: Topic[] = [
  { topic: "C 포인터", detail: "포인터 기초·이중 포인터·포인터 배열 문제 풀기", href: "/coding", color: "#e8a33d" },
  { topic: "C 반복문·배열", detail: "반복문 추적과 2차원 배열 합계 유형", href: "/coding", color: "#e8a33d" },
  { topic: "Java 상속", detail: "상속·오버라이딩 출력 결과 추적", href: "/coding", color: "#ff7a6e" },
  { topic: "Java 문자열·static", detail: "equals와 ==, static 변수 공유 유형", href: "/coding", color: "#ff7a6e" },
  { topic: "Python 슬라이싱", detail: "문자열·리스트 슬라이싱과 인덱싱", href: "/coding", color: "#8fce6e" },
  { topic: "Python 컴프리헨션", detail: "리스트 컴프리헨션과 딕셔너리 정렬", href: "/coding", color: "#8fce6e" },
  { topic: "SQL 조회·집계", detail: "SELECT·GROUP BY·HAVING 결과 구하기", href: "/coding", color: "#6ec3df" },
  { topic: "SQL JOIN", detail: "JOIN과 서브쿼리 결과 행 수 세기", href: "/coding", color: "#6ec3df" },
  { topic: "C 구조체·문자열", detail: "구조체 멤버 접근과 널 문자 유형", href: "/coding", color: "#e8a33d" },
  { topic: "Java 인터페이스", detail: "인터페이스·추상 클래스·enum", href: "/coding", color: "#ff7a6e" },
];

const THEORY: Topic[] = [
  { topic: "DB 이론", detail: "정규형·트랜잭션·로킹 핵심 용어", href: "/theory", color: "#c39bd3" },
  { topic: "네트워크·OS", detail: "라우터·프로토콜·스케줄링 용어", href: "/theory", color: "#c39bd3" },
  { topic: "SW 설계", detail: "디자인 패턴·UML 다이어그램", href: "/theory", color: "#c39bd3" },
  { topic: "보안·신기술", detail: "암호화·보안 용어와 신기술 키워드", href: "/theory", color: "#c39bd3" },
  { topic: "SW 개발", detail: "테스트 기법·형상 관리 용어", href: "/theory", color: "#c39bd3" },
];

const PRACTICE: Topic[] = [
  { topic: "기출 응용 세트", detail: "회차별 응용 세트를 시간 재고 풀기", href: "/past", color: "#f2b155" },
  { topic: "오답 복습", detail: "틀린 문제만 다시 풀고 해설 정리", href: "/my/wrong", color: "#f2b155" },
  { topic: "코딩 약점 보강", detail: "자주 틀리는 언어 주제 집중 풀기", href: "/coding", color: "#f2b155" },
  { topic: "이론 약점 보강", detail: "헷갈리는 용어 카테고리 집중 풀기", href: "/theory", color: "#f2b155" },
];

const FINAL: Topic[] = [
  { topic: "파이널 점검", detail: "기출 응용 세트 1회분 실전처럼 풀기", href: "/past", color: "#ff7a6e" },
  { topic: "핵심 암기", detail: "자주 출제 용어와 코드 패턴 마지막 정리", href: "/theory", color: "#ff7a6e" },
  { topic: "오답 총복습", detail: "오답노트 전체 다시 풀기", href: "/my/wrong", color: "#ff7a6e" },
];

function dateKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function buildPlan(examDate: string): PlanDay[] {
  const today = new Date(Date.now() + 9 * 3600 * 1000);
  today.setUTCHours(0, 0, 0, 0);
  const exam = new Date(`${examDate}T00:00:00Z`);
  const totalDays = Math.max(
    1,
    Math.round((exam.getTime() - today.getTime()) / 86400000)
  );

  // 단계 비중: 코딩 35% / 이론 25% / 실전 25% / 파이널 15% (파이널 최소 5일)
  const finalDays = Math.min(totalDays, Math.max(5, Math.round(totalDays * 0.15)));
  const rest = totalDays - finalDays;
  const codingDays = Math.round(rest * 0.41);
  const theoryDays = Math.round(rest * 0.29);
  const practiceDays = rest - codingDays - theoryDays;

  const phases: { name: string; days: number; topics: Topic[] }[] = [
    { name: "1단계 코딩 기초", days: codingDays, topics: CODING },
    { name: "2단계 이론 핵심", days: theoryDays, topics: THEORY },
    { name: "3단계 기출 실전", days: practiceDays, topics: PRACTICE },
    { name: "4단계 파이널 정리", days: finalDays, topics: FINAL },
  ];

  const plan: PlanDay[] = [];
  let offset = 0;
  for (const phase of phases) {
    for (let i = 0; i < phase.days; i++) {
      const d = new Date(today.getTime() + offset * 86400000);
      const t = phase.topics[i % phase.topics.length];
      const isSunday = d.getUTCDay() === 0;
      plan.push({
        date: dateKey(d),
        phase: phase.name,
        topic: isSunday ? "주간 복습" : t.topic,
        detail: isSunday
          ? "이번 주 틀린 문제와 헷갈린 개념만 가볍게 복습해요"
          : t.detail,
        href: isSunday ? "/my/wrong" : t.href,
        color: isSunday ? "#8a7d68" : t.color,
      });
      offset++;
    }
  }
  // 시험 당일
  plan.push({
    date: examDate,
    phase: "시험일",
    topic: "실기 시험일",
    detail: "신분증과 검은색 볼펜 챙기고, 아는 문제부터 차분히 풀어요",
    href: "/info",
    color: "#e8a33d",
  });
  return plan;
}
