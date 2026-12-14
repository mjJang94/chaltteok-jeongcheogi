// 망각곡선 복습 스케줄: 틀린 문제는 1일 → 3일 → 7일 → 14일 간격으로 다시 출제한다.
export type AttemptLite = {
  questionId: string;
  correct: boolean;
  createdAt: Date;
};

export type ReviewItem = {
  questionId: string;
  stage: number; // 0=틀린 직후, 1,2,3=연속 정답 단계
  dueDate: string; // YYYY-MM-DD (KST)
  overdueDays: number;
};

const INTERVALS = [1, 3, 7, 14];

function kstDate(d: Date): string {
  return new Date(d.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function addDays(dateStr: string, days: number): string {
  const t = Date.parse(`${dateStr}T00:00:00Z`) + days * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

export function reviewSchedule(
  attempts: AttemptLite[],
  todayKst: string
): { due: ReviewItem[]; upcoming: ReviewItem[] } {
  const byQuestion = new Map<string, AttemptLite[]>();
  for (const a of attempts) {
    const list = byQuestion.get(a.questionId) ?? [];
    list.push(a);
    byQuestion.set(a.questionId, list);
  }

  const due: ReviewItem[] = [];
  const upcoming: ReviewItem[] = [];

  for (const [questionId, list] of byQuestion) {
    const sorted = [...list].sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
    );
    // 한 번도 틀린 적 없으면 복습 대상 아님
    if (!sorted.some((a) => !a.correct)) continue;

    // 마지막 오답 이후 연속 정답 수 = 단계
    let stage = 0;
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i].correct) stage++;
      else break;
    }
    if (stage > 3) continue; // 14일 간격까지 통과하면 졸업

    const last = sorted[sorted.length - 1];
    const dueDate = addDays(kstDate(last.createdAt), INTERVALS[stage]);
    const overdueDays = Math.round(
      (Date.parse(`${todayKst}T00:00:00Z`) -
        Date.parse(`${dueDate}T00:00:00Z`)) /
        86400000
    );
    const item = { questionId, stage, dueDate, overdueDays };
    if (overdueDays >= 0) due.push(item);
    else upcoming.push(item);
  }

  due.sort((a, b) => b.overdueDays - a.overdueDays);
  upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return { due, upcoming };
}

export function todayKst(): string {
  return kstDate(new Date());
}
