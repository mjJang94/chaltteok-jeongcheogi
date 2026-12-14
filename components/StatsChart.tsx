export type DayStat = {
  date: string; // YYYY-MM-DD (KST)
  total: number;
  correct: number;
};

// 최근 14일 일별 풀이 수(막대)와 정답률(선) 그래프. SVG 자체 제작.
export default function StatsChart({ days }: { days: DayStat[] }) {
  const W = 720;
  const H = 240;
  const PAD = { top: 24, right: 16, bottom: 34, left: 16 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const maxTotal = Math.max(5, ...days.map((d) => d.total));
  const step = innerW / days.length;
  const barW = Math.min(30, step * 0.55);

  const points = days
    .map((d, i) => {
      if (d.total === 0) return null;
      const x = PAD.left + step * i + step / 2;
      const rate = d.correct / d.total;
      const y = PAD.top + innerH * (1 - rate);
      return { x, y, rate };
    })
    .filter((p): p is { x: number; y: number; rate: number } => p !== null);

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="rounded-3xl border border-line bg-card p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center gap-4">
        <b className="text-lg">최근 14일 학습 기록</b>
        <span className="flex items-center gap-1.5 text-[13px] text-muted">
          <span className="inline-block h-3 w-3 rounded-sm bg-gold" /> 푼 문제
        </span>
        <span className="flex items-center gap-1.5 text-[13px] text-muted">
          <span className="inline-block h-0.5 w-5 bg-leaf" /> 정답률
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="최근 14일 풀이 수와 정답률 그래프">
        {[0, 0.5, 1].map((r) => {
          const y = PAD.top + innerH * (1 - r);
          return (
            <g key={r}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke="#37301f" strokeDasharray="3 4" />
              <text x={W - PAD.right} y={y - 4} textAnchor="end" fontSize="11" fill="#8a7d68">
                {Math.round(r * 100)}%
              </text>
            </g>
          );
        })}
        {days.map((d, i) => {
          const x = PAD.left + step * i + (step - barW) / 2;
          const h = (d.total / maxTotal) * innerH;
          const y = PAD.top + innerH - h;
          const label = d.date.slice(5).replace("-", "/");
          return (
            <g key={d.date}>
              {d.total > 0 && (
                <>
                  <rect x={x} y={y} width={barW} height={h} rx="5" fill="#e8a33d" opacity="0.85" />
                  <text x={x + barW / 2} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#f5efe4">
                    {d.total}
                  </text>
                </>
              )}
              {(i % 2 === 0 || days.length <= 7) && (
                <text x={PAD.left + step * i + step / 2} y={H - 12} textAnchor="middle" fontSize="11" fill="#8a7d68">
                  {label}
                </text>
              )}
            </g>
          );
        })}
        {points.length > 1 && (
          <polyline points={line} fill="none" stroke="#8fce6e" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="#14110d" stroke="#8fce6e" strokeWidth="2.5" />
        ))}
      </svg>
      {points.length === 0 && (
        <p className="mt-2 text-center text-sm text-muted">
          아직 기록이 없어요. 문제를 풀면 그래프가 그려져요.
        </p>
      )}
    </div>
  );
}
