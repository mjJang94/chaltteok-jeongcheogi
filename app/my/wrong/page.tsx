import { Suspense } from "react";
import TierBadge from "@/components/TierBadge";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { desc, eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import { ALL_QUESTIONS as QUESTIONS, type Question } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import Quiz from "@/components/Quiz";
import MochiLoading from "@/components/MochiLoading";
import GateNotice from "@/components/GateNotice";
import { getTier } from "@/lib/entitlement";
import { canUse, FREE_LIMITS } from "@/lib/gating";

function kstDate(d: Date): string {
  return new Date(d.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function kstLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

type WrongItem = { question: Question; date: string };

async function loadWrong(userId: string): Promise<WrongItem[]> {
  if (!db) return [];
  const rows = await db
    .select()
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.examId, "jeongcheogi")))
    .orderBy(desc(attempts.createdAt))
    .limit(1000);

  // 문제별 최신 기록만 남기고, 최신이 오답인 문제만 오답노트에 올린다.
  const latest = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    if (!latest.has(row.questionId)) latest.set(row.questionId, row);
  }
  const items: WrongItem[] = [];
  for (const row of latest.values()) {
    if (row.correct) continue;
    const question = QUESTIONS.find((q) => q.id === row.questionId);
    if (question) items.push({ question, date: kstDate(row.createdAt) });
  }
  return items.sort((a, b) => b.date.localeCompare(a.date));
}

async function WrongContent({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; q?: string; mode?: string }>;
}) {
  const { userId } = await auth();
  if (!userId) {
    return (
      <p className="mt-6 rounded-3xl border border-line bg-card p-8 text-center text-muted">
        로그인하면 틀린 문제가 여기에 모여요.
      </p>
    );
  }
  if (!db) {
    return (
      <p className="mt-6 rounded-3xl border border-line bg-card p-8 text-center text-muted">
        기록 저장소가 아직 연결되지 않았어요.
      </p>
    );
  }

  const params = await searchParams;
  const { tier } = await getTier();
  const allItems = await loadWrong(userId);
  // 게이팅 켜짐 + Free: 최근 10개까지만 보여준다 (요금제 표와 동일).
  const limited = !canUse(tier, "wrongNoteFull");
  const items = limited
    ? allItems.slice(0, FREE_LIMITS.recentItems)
    : allItems;

  if (items.length === 0) {
    return (
      <p className="mt-6 rounded-3xl border border-line bg-card p-8 text-center text-muted">
        아직 오답이 없어요. 문제를 풀면 틀린 문제가 자동으로 모여요.
      </p>
    );
  }

  // 다시 풀기 모드: 전체 / 날짜별 / 문제 하나
  if (params.mode === "all" || params.date || params.q) {
    const selected = params.q
      ? items.filter((i) => i.question.id === params.q)
      : params.date
        ? items.filter((i) => i.date === params.date)
        : items;
    const title = params.q
      ? "이 문제 다시 풀기"
      : params.date
        ? `${kstLabel(params.date)} 오답 다시 풀기`
        : "오답 전체 다시 풀기";
    return (
      <>
        <div className="mb-4 mt-2 flex flex-wrap items-center gap-3">
          <p className="font-bold">{title}</p>
          <span className="text-sm text-muted">{selected.length}문제</span>
          <Link
            href="/my/wrong"
            className="ml-auto text-sm font-bold text-gold hover:underline"
          >
            오답 목록으로
          </Link>
        </div>
        {selected.length > 0 ? (
          <Quiz questions={selected.map((i) => i.question)} />
        ) : (
          <p className="rounded-3xl border border-line bg-card p-8 text-center text-muted">
            해당 오답이 없어요. 이미 맞혀서 사라졌을 수 있어요.
          </p>
        )}
      </>
    );
  }

  // 날짜별 그룹
  const groups = new Map<string, WrongItem[]>();
  for (const item of items) {
    const list = groups.get(item.date) ?? [];
    list.push(item);
    groups.set(item.date, list);
  }

  return (
    <>
      <div className="mb-6 mt-2 flex flex-wrap items-center gap-3">
        <p className="text-muted">
          틀린 문제 {items.length}개예요. 다시 풀어서 맞히면 목록에서
          사라져요.
        </p>
        <Link
          href="/my/wrong?mode=all"
          className="ml-auto rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
        >
          전체 다시 풀기
        </Link>
      </div>

      {limited && allItems.length > items.length && (
        <div className="mb-8">
          <GateNotice
            requiredTier="starter"
            title={`오답노트 전체 ${allItems.length}개`}
            desc={`Free에서는 최근 ${FREE_LIMITS.recentItems}개까지 보여줘요. Starter부터 오답 전체를 날짜별로 모아 다시 풀 수 있어요.`}
          />
        </div>
      )}

      {[...groups.entries()].map(([date, list]) => (
        <div key={date} className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-extrabold tracking-tight">
              {kstLabel(date)}
            </h2>
            <span className="rounded-full bg-coral/15 px-2.5 py-0.5 text-xs font-bold text-coral">
              {list.length}개
            </span>
            <Link
              href={`/my/wrong?date=${date}`}
              className="ml-auto rounded-xl border-[1.5px] border-line px-4 py-2 text-sm font-extrabold hover:border-gold hover:text-gold"
            >
              이 날짜 문제 다시 풀기
            </Link>
          </div>
          <div className="grid gap-3">
            {list.map(({ question: q }) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card px-5 py-4"
              >
                <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-bold text-gold">
                  {SUBJECTS.find((s) => s.id === q.subjectId)?.name} · {q.unit}
                </span>
                <p className="min-w-0 flex-1 truncate font-semibold">
                  {q.question}
                </p>
                <Link
                  href={`/my/wrong?q=${q.id}`}
                  className="rounded-xl bg-bg2 px-4 py-2 text-sm font-extrabold text-gold hover:bg-goldsoft"
                >
                  이 문제만 풀기
                </Link>
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export default function WrongPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; q?: string; mode?: string }>;
}) {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">오답노트<TierBadge tier="Starter" note="전체" /></h1>
      <Suspense fallback={<MochiLoading label="오답노트를 불러오고 있어요" />}>
        <WrongContent searchParams={searchParams} />
      </Suspense>
      <p className="mt-6 text-sm">
        <Link href="/my" className="font-bold text-gold hover:underline">
          내 기록으로 돌아가기
        </Link>
      </p>
    </section>
  );
}
