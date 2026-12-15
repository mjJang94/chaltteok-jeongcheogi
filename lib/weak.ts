import { QUESTIONS, type Question } from "./questions";
import { SUBJECTS } from "./subjects";

export type UnitStat = { unit: string; total: number; correct: number };
export type SubjectStat = { subjectId: string; total: number; correct: number };

// 약점 단원: 2문제 이상 풀었고 정답률이 낮은 순
export function weakUnits(stats: UnitStat[]): (UnitStat & { rate: number })[] {
  return stats
    .filter((s) => s.total >= 2)
    .map((s) => ({ ...s, rate: Math.round((s.correct / s.total) * 100) }))
    .sort((a, b) => a.rate - b.rate || b.total - a.total);
}

// 약점 맞춤 출제 20문제: 약점 단원의 틀렸거나 안 푼 문제 우선, 부족하면 자주 출제 문제로 채움
export function weakSet(
  weak: { unit: string }[],
  latest: Map<string, boolean>,
  size = 20
): Question[] {
  const weakNames = new Set(weak.slice(0, 5).map((w) => w.unit));
  const score = (q: Question) => {
    let s = 0;
    if (weakNames.has(q.unit)) s += 4;
    if (latest.get(q.id) === false) s += 3;
    if (!latest.has(q.id)) s += 2;
    if (q.frequency === "자주 나와요") s += 1;
    return s;
  };
  const sorted = [...QUESTIONS].sort((a, b) => score(b) - score(a));
  // 단원 편중 방지: 단원당 최대 6문제
  const picked: Question[] = [];
  const perUnit = new Map<string, number>();
  for (const q of sorted) {
    if (picked.length >= size) break;
    const n = perUnit.get(q.unit) ?? 0;
    if (n >= 6) continue;
    perUnit.set(q.unit, n + 1);
    picked.push(q);
  }
  return picked;
}

export type Prediction = {
  written: { subject: string; rate: number | null; total: number }[];
  writtenAvg: number | null;
  practicalRate: number | null;
  practicalTotal: number;
  confidence: "부족" | "보통" | "높음";
};

// 점수 예측: 과목별 정답률을 예상 점수로 환산 (필기 과락 40점, 평균 60점 기준)
export function predict(stats: SubjectStat[]): Prediction {
  const byId = new Map(stats.map((s) => [s.subjectId, s]));
  const written = SUBJECTS.filter((s) => s.kind === "written").map((s) => {
    const st = byId.get(s.id);
    return {
      subject: `${s.no} ${s.name}`,
      rate: st && st.total >= 3 ? Math.round((st.correct / st.total) * 100) : null,
      total: st?.total ?? 0,
    };
  });
  const rates = written.map((w) => w.rate).filter((r): r is number => r !== null);
  const practical = byId.get("practical");
  const totalAttempts = stats.reduce((a, s) => a + s.total, 0);
  return {
    written,
    writtenAvg: rates.length
      ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length)
      : null,
    practicalRate:
      practical && practical.total >= 3
        ? Math.round((practical.correct / practical.total) * 100)
        : null,
    practicalTotal: practical?.total ?? 0,
    confidence: totalAttempts >= 100 ? "높음" : totalAttempts >= 30 ? "보통" : "부족",
  };
}
