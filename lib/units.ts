// 세부 단원 체계. 칸반 학습 플랜과 단원별 통계의 기준.
export type Unit = {
  id: string;
  subjectId: string;
  name: string;
};

export const UNITS: Unit[] = [
  // 1과목 소프트웨어 개발
  { id: "sw-requirements", subjectId: "sw-dev", name: "요구사항 확인" },
  { id: "sw-ui", subjectId: "sw-dev", name: "화면 설계" },
  { id: "sw-design", subjectId: "sw-dev", name: "애플리케이션 설계·패턴" },
  { id: "sw-interface", subjectId: "sw-dev", name: "인터페이스 설계" },
  { id: "sw-test", subjectId: "sw-dev", name: "테스트" },
  { id: "sw-method", subjectId: "sw-dev", name: "개발 방법론" },
  // 2과목 데이터베이스 구축
  { id: "db-sql", subjectId: "db", name: "SQL 활용" },
  { id: "db-normal", subjectId: "db", name: "정규화" },
  { id: "db-logical", subjectId: "db", name: "논리 설계·ERD" },
  { id: "db-physical", subjectId: "db", name: "물리 설계·인덱스" },
  { id: "db-transaction", subjectId: "db", name: "트랜잭션·무결성" },
  // 3과목 프로그래밍 언어 활용
  { id: "pg-c", subjectId: "programming", name: "C언어" },
  { id: "pg-java", subjectId: "programming", name: "Java" },
  { id: "pg-python", subjectId: "programming", name: "Python" },
  { id: "pg-os", subjectId: "programming", name: "운영체제" },
  { id: "pg-ds", subjectId: "programming", name: "자료구조·알고리즘" },
  // 4과목 정보시스템 구축관리
  { id: "sys-network", subjectId: "system-mgmt", name: "네트워크" },
  { id: "sys-security", subjectId: "system-mgmt", name: "보안" },
  { id: "sys-project", subjectId: "system-mgmt", name: "프로젝트 관리" },
  { id: "sys-newtech", subjectId: "system-mgmt", name: "신기술" },
  // 실기
  { id: "pr-c", subjectId: "practical", name: "실기 C 코딩" },
  { id: "pr-java", subjectId: "practical", name: "실기 Java 코딩" },
  { id: "pr-python", subjectId: "practical", name: "실기 Python 코딩" },
  { id: "pr-sql", subjectId: "practical", name: "실기 SQL" },
  { id: "pr-theory", subjectId: "practical", name: "실기 단답형 이론" },
];
