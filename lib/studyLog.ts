// 브라우저 학습 로그: 연속 학습일·오늘 푼 문제·오답 개념 카드 일정.
// 로그인 여부와 무관하게 이 기기 기준으로 쌓인다.
export type ConceptCardState = {
  stage: number; // 0=틀린 직후, 1..3=연속으로 안 단계
  due: string; // YYYY-MM-DD (KST)
};

export type StudyLog = {
  days: Record<string, string[]>; // 날짜 -> 그날 푼 문제 id (중복 제거)
  wrongConcepts: Record<string, ConceptCardState>; // 개념 slug -> 카드 일정
};

const KEY = "study-log-v1";
const INTERVALS = [1, 3, 7, 14];

export function todayKstKey(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now);
}

function addDays(dateStr: string, days: number): string {
  const t = Date.parse(`${dateStr}T00:00:00Z`) + days * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

export function loadStudyLog(): StudyLog {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (raw && typeof raw === "object") {
      return {
        days: raw.days ?? {},
        wrongConcepts: raw.wrongConcepts ?? {},
      };
    }
  } catch {}
  return { days: {}, wrongConcepts: {} };
}

function saveStudyLog(log: StudyLog) {
  try {
    localStorage.setItem(KEY, JSON.stringify(log));
  } catch {}
}

// 문제 풀이 1건 기록. 틀리면 관련 개념을 오답 카드 일정에 올린다(오늘부터 복습 가능).
export function logStudyAttempt(
  questionId: string,
  correct: boolean,
  conceptSlugs: string[]
) {
  const log = loadStudyLog();
  const today = todayKstKey();
  const ids = new Set(log.days[today] ?? []);
  ids.add(questionId);
  log.days[today] = Array.from(ids);
  if (!correct) {
    for (const slug of conceptSlugs) {
      log.wrongConcepts[slug] = { stage: 0, due: today };
    }
  }
  saveStudyLog(log);
}

// 오답 개념 카드 자기평가: 알면 간격을 늘리고, 모르면 내일 다시 본다.
export function gradeConceptCard(slug: string, know: boolean) {
  const log = loadStudyLog();
  const today = todayKstKey();
  if (!know) {
    log.wrongConcepts[slug] = { stage: 0, due: addDays(today, 1) };
  } else {
    const stage = (log.wrongConcepts[slug]?.stage ?? 0) + 1;
    if (stage > 3) {
      delete log.wrongConcepts[slug]; // 졸업
    } else {
      log.wrongConcepts[slug] = { stage, due: addDays(today, INTERVALS[stage]) };
    }
  }
  saveStudyLog(log);
}

export function dueConceptSlugs(log: StudyLog): string[] {
  const today = todayKstKey();
  return Object.entries(log.wrongConcepts)
    .filter(([, s]) => s.due <= today)
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([slug]) => slug);
}

export function studyStreak(log: StudyLog): number {
  const today = todayKstKey();
  let streak = 0;
  for (let i = 0; ; i++) {
    const day = addDays(today, -i);
    if ((log.days[day]?.length ?? 0) > 0) streak++;
    else if (i === 0) continue; // 오늘 아직 안 풀었으면 어제부터 센다
    else break;
  }
  return streak;
}

/** 오늘(KST) 이 기기에서 푼 문제 수. Free 일일 풀이 한도 판정에 쓴다. */
export function todaySolvedCount(): number {
  const log = loadStudyLog();
  return (log.days[todayKstKey()] ?? []).length;
}
