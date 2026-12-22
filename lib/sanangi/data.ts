import raw from "./questions.json";

// 찰떡산안기 문제은행. 원본은 chaltteok-sanangi/dataset-service.json의
// 게시 가능(publishable) 문항만이며, scripts/build-sanangi-data.py로 재생성한다.
// 출제 빈도는 미확인이라 frequency는 항상 null이다(임의 생성 금지).

export type SanangiOption = {
  id: string;
  text: string;
  explanation: string | null;
  shuffleExcluded: boolean;
};

type Base = {
  id: string;
  subjectId: string;
  unit: string | null;
  kind: "written" | "practical";
  difficulty: "쉬움" | "보통" | "어려움" | null;
  frequency: null;
  question: string;
  explanation: string;
  explanationDiagram?: {
    src: string;
    alt: string;
    caption: string | null;
  } | null;
  source?: { name: string; url: string } | null;
};

export type SanangiMcq = Base & {
  format: "written-mcq";
  options: string[];
  answer: number;
  type: string | null;
  optionsDetail: SanangiOption[];
  answerOptionId: string;
};

export type SanangiPracticalWritten = Base & {
  format: "practical-written";
  answerMode: "all_required" | "choose_n";
  requiredCount: number;
  modelAnswer: string;
  requiredElements: string[];
  validAnswerPool: string[] | null;
  acceptedVariants: string[];
  insufficientExamples: string[];
  scoringBasis: string;
};

export type SanangiValidAnswer = {
  groupId: string;
  hazard: string;
  measure: string;
  scoringExcluded: boolean;
  scoringExcludedNotice: string | null;
};

export type SanangiPracticalTask = Base & {
  format: "practical-task";
  requiredCount: number;
  publicSituation: string;
  imageFile: string;
  validAnswers: SanangiValidAnswer[];
  disasterType: {
    modelAnswer: string | null;
    acceptedVariants: string[];
    requiredCount: number;
    scoringBasis: string | null;
  };
  scoringBasis: string;
};

export type SanangiQuestion =
  | SanangiMcq
  | SanangiPracticalWritten
  | SanangiPracticalTask;

export const SANANGI_QUESTIONS = raw.questions as unknown as SanangiQuestion[];
export const SANANGI_META = raw.meta;

export const SANANGI_WRITTEN = SANANGI_QUESTIONS.filter(
  (q): q is SanangiMcq => q.format === "written-mcq"
);
export const SANANGI_PRACTICAL_WRITTEN = SANANGI_QUESTIONS.filter(
  (q): q is SanangiPracticalWritten => q.format === "practical-written"
);
export const SANANGI_PRACTICAL_TASK = SANANGI_QUESTIONS.filter(
  (q): q is SanangiPracticalTask => q.format === "practical-task"
);
