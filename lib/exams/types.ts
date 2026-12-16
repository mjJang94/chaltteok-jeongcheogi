// 종목 설정(ExamConfig) 타입.
// 설계 원안: ~/workspace/projects/chaltteok-sanangi/exam-config-design.md
// 원칙: 종목 = 설정 객체 하나, 없는 정보는 null(지어내지 않음), 게시 게이트는 데이터 단계에서.

export type ExamId = "jeongcheogi" | "sanangi";

/** 허브(종목 선택 랜딩)까지 포함한 진입 판별 결과 */
export type ExamEntry = ExamId | "hub";

export type QuestionFormat =
  | "written-mcq"
  | "practical-written"
  | "practical-task"
  | "code-blank";

export type SubjectConfig = {
  id: string;
  no: string;
  name: string;
  topics: string;
  kind: "written" | "practical";
  /** 회차당 출제 문항 수. 미확인 시 null */
  questionCount: number | null;
  /** 과락 기준. 미확인 시 null (임의 설정 금지) */
  passScore: number | null;
};

export type UnitConfig = {
  id: string;
  subjectId: string;
  name: string;
};

export type ExamRound = {
  round: string;
  writtenStart: string | null;
  writtenEnd: string | null;
  /** 실기(필답형) 일자. 정처기는 실기일 하나 */
  practicalWritten: string | null;
  /** 작업형 일자. 정처기는 null */
  practicalTask: string | null;
  resultDate: string | null;
};

export type ExamConfig = {
  id: ExamId;
  /** 종목 전체 이름. 예: 산업안전기사 */
  label: string;
  /** 브랜드 이름. 예: 찰떡산안기 */
  brand: string;
  /** 서브도메인 라벨. 예: sanangi (sanangi.<메인 도메인>) */
  subdomain: string;
  /** 앱 내부 홈 경로. 도메인 연결 전에도 이 경로로 진입 가능 */
  homePath: string;
  basisYears: string;
  subjects: SubjectConfig[];
  units: UnitConfig[];
  /** 일정 미공고면 빈 배열, D-day는 숨긴다 */
  rounds: ExamRound[];
  formats: QuestionFormat[];
  mock: {
    writtenPerSubject: number;
    writtenMinutes: number | null;
    practicalSets: boolean;
  };
  features: {
    codeExecution: boolean;
    imageTask: boolean;
    aiGrading: boolean;
    kanban: boolean;
  };
  dataSource: string;
};
