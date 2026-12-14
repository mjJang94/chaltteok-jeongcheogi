import { QUESTIONS, type Question } from "./questions";

// 오늘의 찰떡 문제: 한국 시간 날짜를 시드로 매일 다른 10문제를 뽑는다.
// 같은 날에는 누구에게나 같은 세트가 나온다.
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

export function dailyQuestions(count = 10): Question[] {
  const kst = new Date(Date.now() + 9 * 3600 * 1000);
  const seed =
    kst.getUTCFullYear() * 10000 +
    (kst.getUTCMonth() + 1) * 100 +
    kst.getUTCDate();
  const rand = seededRandom(seed);
  const written = QUESTIONS.filter((q) => q.kind === "written");
  const practical = QUESTIONS.filter((q) => q.kind === "practical");
  const pick = (pool: Question[], n: number) =>
    [...pool].sort(() => rand() - 0.5).slice(0, n);
  // 필기 6 + 실기 4 구성
  return [...pick(written, 6), ...pick(practical, count - 6)].sort(
    () => rand() - 0.5
  );
}
