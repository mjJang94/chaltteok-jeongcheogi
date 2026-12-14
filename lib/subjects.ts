export type Subject = {
  id: string;
  no: string;
  name: string;
  topics: string;
  kind: "written" | "practical";
};

export const SUBJECTS: Subject[] = [
  {
    id: "sw-dev",
    no: "1과목",
    name: "소프트웨어 개발",
    topics: "요구사항 · 화면 설계 · 디자인 패턴 · 테스트",
    kind: "written",
  },
  {
    id: "db",
    no: "2과목",
    name: "데이터베이스 구축",
    topics: "SQL · 정규화 · 논리/물리 설계",
    kind: "written",
  },
  {
    id: "programming",
    no: "3과목",
    name: "프로그래밍 언어 활용",
    topics: "C · Java · Python · 운영체제",
    kind: "written",
  },
  {
    id: "system-mgmt",
    no: "4과목",
    name: "정보시스템 구축관리",
    topics: "네트워크 · 보안 · 프로젝트 관리",
    kind: "written",
  },
  {
    id: "practical",
    no: "실기",
    name: "정보처리실무 (필답형)",
    topics: "코딩 실행 검증 · 단답형 · 기출 응용",
    kind: "practical",
  },
];

export const EXAM = {
  round: "2027년 1회",
  writtenStart: "2027-02-12",
  writtenEnd: "2027-03-02",
  practical: "2027-04-18",
};

export function dday(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}
