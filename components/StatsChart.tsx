export type DayStat = {
  date: string; // YYYY-MM-DD (KST)
  total: number;
  correct: number;
};

// 최근 14일: 위쪽 막대 = 푼 문제 수, 아래쪽 선 = 정답률 (영역 분리)
export default function StatsChart({ days }: { days: DayStat[] }) {
  const W = 720;
  const H = 312;
  const padL = 46;
  const padR = 16;
  const barTop = 36;
  const barBottom = 172;
  const lineTop = 208;
  const lineBottom = 272;
  const innerW = W - padL - padR;
  const step = innerW / days.length;
  const barW = Math.min(30, step * 0.55);
  const maxTotal = Math.max(5, ...days.map((d) => d.total));

  const x = (i: number) => padL + step * i + step / 2;
  const barH = (total: number) => ((barBottom - barTop) * total) / maxTotal;
  const lineY = (rate: number) =>
    lineBottom - ((lineBottom - lineTop) * rate) / 100;

  const points = days
    .map((d, i) =>
      d.total > 0 ? { i, rate: Math.round((d.correct / d.total) * 100) } : null
    )
    .filter((p): p is { i: number; rate: number } => p !== null);
  const polyline = points.map((p) => `${x(p.i)},${lineY(p.rate)}`).join(" ");

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4 text-[13px] font-semibold text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-gold" /> 푼 문제 수
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-[3px] w-5 rounded bg-leaf" /> 정답률
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="최근 14일 푼 문제와 정답률 그래프"
      >
        <line x1={padL} x2={W - padR} y1={barBottom} y2={barBottom} stroke="#3a3227" strokeWidth="1.5" />
        <text x={padL - 8} y={barTop + 4} textAnchor="end" fontSize="12" fill="#a89c88">
          {maxTotal}개
        </text>
        <text x={padL - 8} y={barBottom + 4} textAnchor="end" fontSize="12" fill="#a89c88">
          0
        </text>
        {days.map((d, i) => (
          <g key={d.date}>
            {d.total > 0 && (
              <>
                <rect
                  x={x(i) - barW / 2}
                  y={barBottom - barH(d.total)}
                  width={barW}
                  height={barH(d.total)}
                  rx="6"
                  fill="#e8a33d"
                  opacity={d.correct === d.total ? 1 : 0.75}
                />
                <text
                  x={x(i)}
                  y={barBottom - barH(d.total) - 8}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#f5efe4"
                >
                  {d.total}
                </text>
              </>
            )}
          </g>
        ))}

        {[0, 50, 100].map((r) => (
          <g key={r}>
            <line
              x1={padL}
              x2={W - padR}
              y1={lineY(r)}
              y2={lineY(r)}
              stroke="#3a3227"
              strokeDasharray="3 5"
            />
            <text x={padL - 8} y={lineY(r) + 4} textAnchor="end" fontSize="12" fill="#a89c88">
              {r}%
            </text>
          </g>
        ))}
        {points.length > 1 && (
          <polyline
            points={polyline}
            fill="none"
            stroke="#8fce6e"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}
        {points.map((p) => (
          <g key={p.i}>
            <circle cx={x(p.i)} cy={lineY(p.rate)} r="5" fill="#8fce6e" stroke="#14110d" strokeWidth="2" />
            <text
              x={x(p.i)}
              y={lineY(p.rate) - 12}
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill="#8fce6e"
            >
              {p.rate}%
            </text>
          </g>
        ))}

        {days.map((d, i) => {
          const isToday = i === days.length - 1;
          if (i % 2 !== 0 && !isToday) return null;
          return (
            <text
              key={d.date}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              fontSize="12"
              fontWeight={isToday ? "800" : "400"}
              fill={isToday ? "#e8a33d" : "#a89c88"}
            >
              {isToday ? "오늘" : d.date.slice(5).replace("-", "/")}
            </text>
          );
        })}
      </svg>
      {points.length === 0 && (
        <p className="mt-2 text-sm text-muted">
          아직 푼 문제가 없어요. 문제를 풀면 여기에 그래프가 그려져요.
        </p>
      )}
    </div>
  );
}
