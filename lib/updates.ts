import { QUESTIONS, type Question } from "./questions";

// 배치별 업데이트 날짜. 새 배치 추가 시 여기에 날짜를 등록한다.
export const BATCH_DATES: { date: string; fromIndex: number }[] = [
  { date: "2026-12-14", fromIndex: 0 },
  { date: "2026-12-15", fromIndex: 84 },
  { date: "2026-12-15", fromIndex: 124 },
  { date: "2026-12-16", fromIndex: 164 },
  { date: "2026-12-17", fromIndex: 224 },
  { date: "2026-12-18", fromIndex: 284 },
  { date: "2026-12-19", fromIndex: 344 },
  { date: "2026-12-20", fromIndex: 404 },
  { date: "2026-12-21", fromIndex: 464 },
  { date: "2026-12-22", fromIndex: 524 },
  { date: "2026-12-23", fromIndex: 584 },
  { date: "2026-12-24", fromIndex: 644 },
  { date: "2026-12-25", fromIndex: 704 },
  { date: "2026-12-26", fromIndex: 764 },
  { date: "2026-12-27", fromIndex: 824 },
  { date: "2026-12-28", fromIndex: 884 },
  { date: "2026-12-29", fromIndex: 944 },
  { date: "2026-12-30", fromIndex: 1004 },
  { date: "2026-12-31", fromIndex: 1064 },
  { date: "2027-01-01", fromIndex: 1124 },
  { date: "2027-01-02", fromIndex: 1184 },
];

export function questionDate(index: number): string {
  let date = BATCH_DATES[0].date;
  for (const b of BATCH_DATES) {
    if (index >= b.fromIndex) date = b.date;
  }
  return date;
}

export type UpdateGroup = { date: string; questions: Question[] };

export function updateGroups(): UpdateGroup[] {
  const map = new Map<string, Question[]>();
  QUESTIONS.forEach((q, i) => {
    const d = questionDate(i);
    if (!map.has(d)) map.set(d, []);
    map.get(d)!.push(q);
  });
  return [...map.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, questions]) => ({ date, questions: [...questions].reverse() }));
}

export function koreanDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}
