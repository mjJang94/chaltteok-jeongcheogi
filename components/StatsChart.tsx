"use client";

import { useState } from "react";

export type DayStat = {
  date: string; // YYYY-MM-DD (KST)
  total: number;
  correct: number;
};

type Bucket = {
  key: string;
  label: string;
  total: number;
  correct: number;
  isToday: boolean;
};

const RANGES = [
  { id: "all", label: "전체" },
  { id: "30", label: "최근 30일" },
  { id: "14", label: "최근 14일" },
] as const;

// 기간이 길어지면 자동으로 묶어서 보여준다: 31일 이하 일별, 120일 이하 주별, 그 이상 월별
function aggregate(days: DayStat[]): { buckets: Bucket[]; unit: string } {
  if (days.length <= 31) {
    return {
      unit: "일별",
      buckets: days.map((d, i) => ({
        key: d.date,
        label:
          i === days.length - 1
            ? "오늘"
            : `${Number(d.date.slice(5, 7))}/${Number(d.date.slice(8, 10))}`,
        total: d.total,
        correct: d.correct,
        isToday: i === days.length - 1,
      })),
    };
  }
  const map = new Map<string, Bucket>();
  const weekly = days.length <= 120;
  for (const d of days) {
    let key: string;
    let label: string;
    if (weekly) {
      const dt = new Date(`${d.date}T00:00:00Z`);
      const dow = (dt.getUTCDay() + 6) % 7; // 월요일 시작
      dt.setUTCDate(dt.getUTCDate() - dow);
      key = dt.toISOString().slice(0, 10);
      label = `${dt.getUTCMonth() + 1}/${dt.getUTCDate()}주`;
    } else {
      key = d.date.slice(0, 7);
      label = `${d.date.slice(2, 4)}.${Number(d.date.slice(5, 7))}월`;
    }
    const b = map.get(key) ?? {
      key,
      label,
      total: 0,
      correct: 0,
      isToday: false,
    };
    b.total += d.total;
    b.correct += d.correct;
    map.set(key, b);
  }
  return { unit: weekly ? "주별" : "월별", buckets: [...map.values()] };
}

// 첫 기록일부터 오늘까지: 위쪽 막대 = 푼 문제 수, 아래쪽 선 = 정답률 (영역 분리)
export default function StatsChart({ days }: { days: DayStat[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("all");
  const sliced =
    range === "all" ? days : days.slice(-Number(range));
  const { buckets, unit } = aggregate(sliced);

  const W = 720;
  const H = 312;
  const padL = 46;
  const padR = 16;
  const barTop = 36;
  const barBottom = 172;
  const lineTop = 208;
  const lineBottom = 272;
  const innerW = W - padL - padR;
  // 기록이 짧으면 왼쪽부터 채워 나가도록 최소 7칸 기준으로 잡는다
  const slots = Math.max(buckets.length, 7);
  const step = innerW / slots;
  const barW = Math.min(30, step * 0.55);
  const maxTotal = Math.max(5, ...buckets.map((d) => d.total));
  const showValues = buckets.length <= 16;

  const x = (i: number) => padL + step * i + step / 2;
  const barH = (total: number) => ((barBottom - barTop) * total) / maxTotal;
  const lineY = (rate: number) =>
    lineBottom - ((lineBottom - lineTop) * rate) / 100;

  const points = buckets
    .map((d, i) =>
      d.total > 0 ? { i, rate: Math.round((d.correct / d.total) * 100) } : null
    )
    .filter((p): p is { i: number; rate: number } => p !== null);
  const polyline = points.map((p) => `${x(p.i)},${lineY(p.rate)}`).join(" ");

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-4 text-[13px] font-semibold text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-gold" /> 푼 문제 수
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-[3px] w-5 rounded bg-leaf" /> 정답률
        </span>
        <span className="text-faint">{unit} 집계</span>
        <span className="ml-auto flex gap-1.5">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-bold ${
                range === r.id
                  ? "bg-gold text-[#ffffff]"
                  : "bg-card text-muted hover:text-ink"
              }`}
            >
              {r.label}
            </button>
          ))}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="푼 문제와 정답률 그래프"
      >
        <line x1={padL} x2={W - padR} y1={barBottom} y2={barBottom} stroke="var(--color-line)" strokeWidth="1.5" />
        <text x={padL - 8} y={barTop + 4} textAnchor="end" fontSize="12" fill="var(--color-faint)">
          {maxTotal}개
        </text>
        <text x={padL - 8} y={barBottom + 4} textAnchor="end" fontSize="12" fill="var(--color-faint)">
          0
        </text>
        {buckets.map((d, i) => (
          <g key={d.key}>
            {d.total > 0 && (
              <>
                <rect
                  x={x(i) - barW / 2}
                  y={barBottom - barH(d.total)}
                  width={barW}
                  height={barH(d.total)}
                  rx="6"
                  fill="var(--color-gold)"
                  opacity={d.correct === d.total ? 1 : 0.75}
                />
                {showValues && (
                  <text
                    x={x(i)}
                    y={barBottom - barH(d.total) - 8}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill="var(--color-ink)"
                  >
                    {d.total}
                  </text>
                )}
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
              stroke="var(--color-line)"
              strokeDasharray="3 5"
            />
            <text x={padL - 8} y={lineY(r) + 4} textAnchor="end" fontSize="12" fill="var(--color-faint)">
              {r}%
            </text>
          </g>
        ))}
        {points.length > 1 && (
          <polyline
            points={polyline}
            fill="none"
            stroke="#22c55e"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}
        {points.map((p) => (
          <g key={p.i}>
            <circle cx={x(p.i)} cy={lineY(p.rate)} r="5" fill="#22c55e" stroke="var(--color-bg)" strokeWidth="2" />
            {showValues && (
              <text
                x={x(p.i)}
                y={lineY(p.rate) - 12}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#22c55e"
              >
                {p.rate}%
              </text>
            )}
          </g>
        ))}

        {buckets.map((d, i) => {
          const every = buckets.length > 16 ? 2 : 1;
          if (i % every !== 0 && !d.isToday) return null;
          return (
            <text
              key={d.key}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              fontSize="12"
              fontWeight={d.isToday ? "800" : "400"}
              fill={d.isToday ? "var(--color-gold)" : "var(--color-faint)"}
            >
              {d.label}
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
