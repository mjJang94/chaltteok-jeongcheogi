import { Suspense } from "react";
import ReminderSetting from "@/components/ReminderSetting";
import Link from "next/link";
import { Show, SignInButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { eq, sql, count, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import Mochi from "@/components/Mochi";
import StatsChart, { type DayStat } from "@/components/StatsChart";
import MochiLoading from "@/components/MochiLoading";
import { getTier } from "@/lib/entitlement";
import { GATING_ENABLED, TIER_LABEL } from "@/lib/gating";

async function Stats() {
  const { tier, isAdmin, adminOverride } = await getTier();
  const { userId } = await auth();
  if (!userId || !db) {
    return (
      <p className="mt-4 text-sm text-muted">
        {db
          ? "문제를 풀면 기록이 여기에 쌓여요."
          : "기록 저장소가 아직 연결되지 않았어요."}
      </p>
    );
  }

  // 집계는 DB에서 계산해 가져온다 (기록이 쌓여도 빠르도록)
  const [summary] = await db
    .select({
      total: count(),
      correct: sql<number>`count(*) filter (where ${attempts.correct})`,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")));

  const total = summary?.total ?? 0;
  const correct = Number(summary?.correct ?? 0);
  const rate = total ? Math.round((correct / total) * 100) : 0;

  const unitRows = await db
    .select({
      unit: attempts.unit,
      total: count(),
      correct: sql<number>`count(*) filter (where ${attempts.correct})`,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
    .groupBy(attempts.unit);

  const weak = unitRows
    .filter((r) => r.total >= 3)
    .sort((a, b) => Number(a.correct) / a.total - Number(b.correct) / b.total)
    .map((r) => [r.unit] as const)[0];


  // 첫 기록일부터 오늘까지 일별 집계 (한국 시간 기준)
  // 시작 전 빈 날짜는 보여주지 않고, 쉰 날은 빈칸으로 남긴다
  const dayRows = await db
    .select({
      date: sql<string>`to_char(${attempts.createdAt} at time zone 'Asia/Seoul', 'YYYY-MM-DD')`,
      total: count(),
      correct: sql<number>`count(*) filter (where ${attempts.correct})`,
    })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
    .groupBy(sql`1`);

  const byDate = new Map(dayRows.map((r) => [r.date, r]));
  const todayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
  const firstKey =
    dayRows.length > 0
      ? dayRows.map((r) => r.date).sort()[0]
      : todayKey;
  const days: DayStat[] = [];
  for (
    let t = Date.parse(`${firstKey}T00:00:00Z`);
    t <= Date.parse(`${todayKey}T00:00:00Z`);
    t += 86400000
  ) {
    const key = new Date(t).toISOString().slice(0, 10);
    const row = byDate.get(key);
    days.push({
      date: key,
      total: row?.total ?? 0,
      correct: Number(row?.correct ?? 0),
    });
  }

  // 연속 학습일: 오늘(또는 어제)부터 거꾸로 이어진 기록일 수
  const activeDates = new Set(dayRows.map((r) => r.date));
  let streak = 0;
  for (let i = 0; ; i++) {
    const d = new Date(Date.parse(`${todayKey}T00:00:00Z`) - i * 86400000)
      .toISOString()
      .slice(0, 10);
    if (activeDates.has(d)) streak++;
    else if (i === 0) continue; // 오늘 아직 안 풀었으면 어제부터 센다
    else break;
  }

  const cards: [string, string][] = [
    ["푼 문제", `${total}개`],
    ["정답률", total ? `${rate}%` : "아직 없어요"],
    ["약점 단원", weak ? weak[0] : "분석 중"],
    ["연속 학습", streak > 0 ? `${streak}일째` : "오늘 시작해요"],
  ];

  return (
    <>
      <div className="mt-6 rounded-3xl border border-gold/40 bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <b className="text-lg">내 이용권</b>
          <span className="rounded-full bg-goldsoft px-3 py-1 text-xs font-extrabold text-gold">
            {isAdmin
              ? adminOverride
                ? `관리자 · ${TIER_LABEL[adminOverride]} 테스트 중`
                : "관리자 · 제한 우회 중"
              : GATING_ENABLED
                ? `${TIER_LABEL[tier]} 이용 중`
                : "체험기간 무료 이용 중"}
          </span>
        </div>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <span className="block text-muted">다음 실기 시험일</span>
            <b>2027년 4월 18일 (1회)</b>
          </div>
          <div>
            <span className="block text-muted">이용권 만료일</span>
            <b>
              {tier === "free" && GATING_ENABLED
                ? "패스 구매 후 표시돼요"
                : "정식 오픈 후 표시돼요"}
            </b>
          </div>
          <div>
            <span className="block text-muted">이용 방식</span>
            <b>회차 실기 시험일 23:59까지</b>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          패스는 구매 시점과 관계없이 해당 회차 실기 시험일 밤 11시 59분까지
          쓸 수 있어요.
        </p>
      </div>
      <div className="mt-4">
        <StatsChart days={days} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {cards.map(([label, value]) => (
          <div
            key={label}
            className="rounded-3xl border border-line bg-card p-6 text-center"
          >
            <b className="block text-lg">{value}</b>
            <span className="text-[13px] text-muted">{label}</span>
          </div>
        ))}
      </div>
      <Link
        href="/my/wrong"
        className="mt-4 block rounded-3xl border border-line bg-card p-6 transition hover:border-gold"
      >
        <b className="text-lg">오답노트</b>
        <span className="mt-1 block text-sm text-muted">
          틀린 문제만 모아서 다시 풀어요
        </span>
      </Link>
      <Link
        href="/my/bookmarks"
        className="mt-4 block rounded-3xl border border-line bg-card p-6 transition hover:border-gold"
      >
        <b className="text-lg">북마크</b>
        <span className="mt-1 block text-sm text-muted">
          헷갈려서 저장해둔 문제만 모아서 다시 풀어요
        </span>
      </Link>
      <ReminderSetting />
    </>
  );
}

export default function MyPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">내 기록</h1>
      <Suspense fallback={null}>
        <Show when="signed-out">
          <div className="mt-6 rounded-3xl border border-line bg-card p-8 text-center">
            <div className="flex justify-center">
              <Mochi size={120} />
            </div>
            <p className="mt-3 font-bold">로그인하면 내 기록이 쌓여요</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              푼 문제, 오답노트, 약점 단원 기록을 계정에 저장해요.
            </p>
            <SignInButton mode="modal">
              <button className="mt-5 cursor-pointer rounded-2xl bg-gold px-6 py-3.5 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]">
                구글 로그인
              </button>
            </SignInButton>
          </div>
        </Show>
      </Suspense>
      <Suspense fallback={<MochiLoading label="내 기록을 불러오고 있어요" />}>
        <Show when="signed-in">
          <Stats />
        </Show>
      </Suspense>
    </section>
  );
}
