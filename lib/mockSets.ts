import { QUESTIONS, type Question } from "./questions";

// 사전·파이널 모의고사 엄선 기준
// - 사전 모의고사(진단용): 과목별 5문항, 쉬움·보통 난이도에서 자주 출제되는 주제 우선
// - 파이널 모의고사(실전용): 과목별 5문항, 어려움·보통 난이도에서 자주 출제되는 주제 우선, 사전 세트와 중복 제외
// 문제은행이 늘어나면 같은 기준으로 세트 구성이 자동 갱신된다.

const SUBJECTS = ["sw-dev", "db", "programming", "system-mgmt"];
const PER_SUBJECT = 5;

const freqScore = (q: Question) =>
  q.frequency === "자주 나와요" ? 0 : q.frequency === "가끔 나와요" ? 1 : 2;

function pick(
  difficultyOrder: string[],
  exclude: Set<string>
): Question[] {
  const result: Question[] = [];
  for (const subject of SUBJECTS) {
    const pool = QUESTIONS.filter(
      (q) =>
        q.kind === "written" &&
        q.subjectId === subject &&
        !exclude.has(q.id)
    ).sort((a, b) => {
      const d =
        difficultyOrder.indexOf(a.difficulty) -
        difficultyOrder.indexOf(b.difficulty);
      if (d !== 0) return d;
      return freqScore(a) - freqScore(b);
    });
    result.push(...pool.slice(0, PER_SUBJECT));
  }
  return result;
}

export const PRE_MOCK = pick(["쉬움", "보통", "어려움"], new Set());
export const FINAL_MOCK = pick(
  ["어려움", "보통", "쉬움"],
  new Set(PRE_MOCK.map((q) => q.id))
);

// CBT 실전 모드: 과목별 10문항 총 40문항 (실제 80문항의 축소판, 문제은행 성장 시 확장)
function pickCbt(): Question[] {
  const result: Question[] = [];
  for (const subject of SUBJECTS) {
    const pool = QUESTIONS.filter(
      (q) => q.kind === "written" && q.subjectId === subject
    ).sort((a, b) => freqScore(a) - freqScore(b));
    result.push(...pool.slice(0, 10));
  }
  return result;
}

export const CBT_MOCK = pickCbt();

// 실기 모의고사: 기출 응용·이론·코딩 혼합 20문항, 자주 출제 우선
function pickPracticalMock(): Question[] {
  const practical = QUESTIONS.filter((q) => q.kind === "practical").sort(
    (a, b) => freqScore(a) - freqScore(b)
  );
  const coding = practical.filter((q) => q.code).slice(0, 7);
  const theory = practical.filter((q) => !q.code).slice(0, 13);
  return [...theory, ...coding].slice(0, 20);
}

export const PRACTICAL_MOCK = pickPracticalMock();

// 산업기사 필기 모의고사: 3과목 구성, 어려움 제외
const SANGI_GROUPS: string[][] = [
  ["sw-dev", "system-mgmt"],
  ["programming"],
  ["db"],
];

function pickSangi(
  difficultyOrder: string[],
  exclude: Set<string>
): Question[] {
  const result: Question[] = [];
  for (const group of SANGI_GROUPS) {
    const pool = QUESTIONS.filter(
      (q) =>
        q.kind === "written" &&
        group.includes(q.subjectId) &&
        q.difficulty !== "어려움" &&
        !exclude.has(q.id)
    ).sort((a, b) => {
      const d =
        difficultyOrder.indexOf(a.difficulty) -
        difficultyOrder.indexOf(b.difficulty);
      if (d !== 0) return d;
      return freqScore(a) - freqScore(b);
    });
    result.push(...pool.slice(0, PER_SUBJECT));
  }
  return result;
}

export const PRE_MOCK_SANGI = pickSangi(["쉬움", "보통"], new Set());
export const FINAL_MOCK_SANGI = pickSangi(
  ["보통", "쉬움"],
  new Set(PRE_MOCK_SANGI.map((q) => q.id))
);

// 산업기사 실기 모의고사: 어려움 제외 혼합 20문항
function pickPracticalMockSangi(): Question[] {
  const practical = QUESTIONS.filter(
    (q) => q.kind === "practical" && q.difficulty !== "어려움"
  ).sort((a, b) => {
    const d =
      (a.difficulty === "쉬움" ? 0 : 1) - (b.difficulty === "쉬움" ? 0 : 1);
    return d !== 0 ? d : freqScore(a) - freqScore(b);
  });
  const coding = practical.filter((q) => q.code).slice(0, 5);
  const theory = practical.filter((q) => !q.code).slice(0, 15);
  return [...theory, ...coding].slice(0, 20);
}

export const PRACTICAL_MOCK_SANGI = pickPracticalMockSangi();
