import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { SignInButton } from "@clerk/nextjs";
import { clerkClient } from "@clerk/nextjs/server";
import { count, desc, sql } from "drizzle-orm";
import { getAdminUser, hasClerkBackend } from "@/lib/admin";
import { db } from "@/lib/db";
import { attempts, entitlements, reports } from "@/lib/db/schema";
import { ALL_QUESTIONS } from "@/lib/questions";
import { SANANGI_QUESTIONS } from "@/lib/sanangi/data";
import MochiLoading from "@/components/MochiLoading";
import { grantEntitlement, revokeEntitlement } from "./actions";

export const metadata = {
  title: "관리자 콘솔 | 찰떡 시리즈",
  robots: { index: false, follow: false },
};

const EXAM_LABEL: Record<string, string> = {
  jeongcheogi: "정보처리기사",
  sanangi: "산업안전기사",
};
const PLAN_LABEL: Record<string, string> = {
  starter: "스타터",
  premium: "프리미엄",
};
const SCOPE_LABEL: Record<string, string> = {
  written: "필기",
  practical: "실기",
};

function koreanDateTime(d: Date): string {
  return d.toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function questionText(examId: string, questionId: string): string | null {
  const bank = examId === "sanangi" ? SANANGI_QUESTIONS : ALL_QUESTIONS;
  return bank.find((q) => q.id === questionId)?.question ?? null;
}

function questionLink(examId: string, questionId: string): string | null {
  if (examId === "sanangi") return "/sanangi";
  const q = ALL_QUESTIONS.find((x) => x.id === questionId);
  if (!q) return null;
  return q.kind === "written"
    ? `/mock/cbt?q=${q.id}#q-${q.id}`
    : q.round
      ? `/past/set?round=${encodeURIComponent(q.round)}#q-${q.id}`
      : `/past/set#q-${q.id}`;
}

function Section({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="mt-8 scroll-mt-24 rounded-3xl border border-line bg-card p-5 sm:p-6"
    >
      <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-muted">{text}</p>;
}

const MEMBERS_PER_PAGE = 20;

async function Members({ page, query }: { page: number; query: string }) {
  if (!hasClerkBackend()) {
    return (
      <Empty text="회원 목록은 서버에 로그인 서비스 키가 연결되면 표시돼요." />
    );
  }
  let result: Awaited<
    ReturnType<
      Awaited<ReturnType<typeof clerkClient>>["users"]["getUserList"]
    >
  > | null = null;
  try {
    const client = await clerkClient();
    result = await client.users.getUserList({
      limit: MEMBERS_PER_PAGE,
      offset: (page - 1) * MEMBERS_PER_PAGE,
      orderBy: "-created_at",
      ...(query ? { query } : {}),
    });
  } catch {
    result = null;
  }
  if (result === null) {
    return (
      <Empty text="회원 목록을 불러오지 못했어요. 로그인 서비스 연결을 확인해주세요." />
    );
  }
  const { data, totalCount } = result;
  const totalPages = Math.max(1, Math.ceil(totalCount / MEMBERS_PER_PAGE));

  const pageButtonClass =
    "rounded-xl border border-line px-4 py-2 text-sm font-bold";
  const pageHref = (p: number) =>
    `/admin?members=${p}${query ? `&q=${encodeURIComponent(query)}` : ""}#members`;
  return (
    <>
      <form
        action="/admin#members"
        className="mb-4 flex flex-wrap items-center gap-2"
      >
        <label className="sr-only" htmlFor="member-search">
          이메일로 회원 검색
        </label>
        <input
          id="member-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="이메일 일부만 입력해도 돼요"
          className="min-w-0 flex-1 rounded-xl border border-line bg-bg2 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-gold sm:max-w-sm"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-xl bg-gold px-4 py-2.5 text-sm font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
        >
          검색
        </button>
        {query && (
          <Link
            href="/admin#members"
            className="rounded-xl border border-line px-4 py-2.5 text-sm font-bold hover:border-gold hover:text-gold"
          >
            초기화
          </Link>
        )}
      </form>
      <p className="mb-3 text-sm text-muted">
        {query
          ? `“${query}” 검색 결과 ${totalCount.toLocaleString()}명`
          : `전체 회원 ${totalCount.toLocaleString()}명`}{" "}
        · {page} / {totalPages}페이지
      </p>
      {totalCount === 0 ? (
        <Empty
          text={
            query
              ? "검색 결과가 없어요. 다른 이메일로 찾아보세요."
              : "아직 가입한 회원이 없어요."
          }
        />
      ) : null}
      {data.length === 0 ? (
        totalCount > 0 ? (
          <Empty text="이 페이지에는 회원이 없어요. 이전 페이지로 돌아가주세요." />
        ) : null
      ) : (
        <ul className="grid gap-2">
          {data.map((u) => (
            <li
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-bg2 px-4 py-3 text-sm"
            >
              <span className="min-w-0">
                <b className="block truncate">
                  {u.primaryEmailAddress?.emailAddress ?? "이메일 없음"}
                </b>
                <span className="text-xs text-faint">회원 번호 {u.id}</span>
              </span>
              <span className="text-muted">
                {koreanDateTime(new Date(u.createdAt))} 가입
              </span>
            </li>
          ))}
        </ul>
      )}
      <nav
        aria-label="회원 목록 페이지 이동"
        className="mt-4 flex items-center justify-center gap-3"
      >
        {page > 1 ? (
          <Link
            href={pageHref(page - 1)}
            className={`${pageButtonClass} hover:border-gold hover:text-gold`}
          >
            이전
          </Link>
        ) : (
          <span className={`${pageButtonClass} text-faint opacity-50`}>
            이전
          </span>
        )}
        <span className="text-sm font-bold text-muted">
          {page} / {totalPages}
        </span>
        {page < totalPages ? (
          <Link
            href={pageHref(page + 1)}
            className={`${pageButtonClass} hover:border-gold hover:text-gold`}
          >
            다음
          </Link>
        ) : (
          <span className={`${pageButtonClass} text-faint opacity-50`}>
            다음
          </span>
        )}
      </nav>
    </>
  );
}

async function AdminContent({
  searchParams,
}: {
  searchParams: Promise<{ members?: string; q?: string }>;
}) {
  await connection();
  const admin = await getAdminUser();
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.members ?? "1", 10);
  const memberPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const memberQuery = (params.q ?? "").trim().slice(0, 100);

  if (!admin) {
    return (
      <div className="mt-6 rounded-3xl border border-line bg-card p-8 text-center">
        <p className="font-bold">관리자만 볼 수 있는 화면이에요</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">
          관리자 계정으로 로그인하면 운영 현황을 확인할 수 있어요.
        </p>
        <SignInButton mode="modal">
          <button className="mt-5 cursor-pointer rounded-2xl bg-gold px-6 py-3.5 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]">
            로그인
          </button>
        </SignInButton>
      </div>
    );
  }

  // 요약 집계
  let totalAttempts = 0;
  let correctAttempts = 0;
  let todayAttempts = 0;
  let reportCount = 0;
  let entitlementByExam: { examId: string; total: number }[] = [];
  let recentReports: (typeof reports.$inferSelect)[] = [];
  let topQuestions: {
    examId: string;
    questionId: string;
    total: number;
    correct: number;
  }[] = [];
  let lowQuestions: typeof topQuestions = [];
  let entitlementRows: ((typeof entitlements.$inferSelect) & {
    expired: boolean;
  })[] = [];

  if (db) {
    const [summary] = await db
      .select({
        total: count(),
        correct: sql<number>`count(*) filter (where ${attempts.correct})`,
        today: sql<number>`count(*) filter (where (${attempts.createdAt} at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date)`,
      })
      .from(attempts);
    totalAttempts = summary?.total ?? 0;
    correctAttempts = Number(summary?.correct ?? 0);
    todayAttempts = Number(summary?.today ?? 0);

    const [reportSummary] = await db.select({ total: count() }).from(reports);
    reportCount = reportSummary?.total ?? 0;

    entitlementByExam = await db
      .select({ examId: entitlements.examId, total: count() })
      .from(entitlements)
      .groupBy(entitlements.examId);

    recentReports = await db
      .select()
      .from(reports)
      .orderBy(desc(reports.createdAt))
      .limit(30);

    const questionStats = {
      examId: attempts.examId,
      questionId: attempts.questionId,
      total: count(),
      correct: sql<number>`count(*) filter (where ${attempts.correct})`,
    };
    topQuestions = (
      await db
        .select(questionStats)
        .from(attempts)
        .groupBy(attempts.examId, attempts.questionId)
        .orderBy(desc(count()))
        .limit(15)
    ).map((r) => ({ ...r, correct: Number(r.correct) }));

    lowQuestions = (
      await db
        .select(questionStats)
        .from(attempts)
        .groupBy(attempts.examId, attempts.questionId)
        .having(sql`count(*) >= 3`)
        .orderBy(
          sql`(count(*) filter (where ${attempts.correct}))::float / count(*) asc`,
          desc(count())
        )
        .limit(15)
    ).map((r) => ({ ...r, correct: Number(r.correct) }));

    entitlementRows = await db
      .select({
        id: entitlements.id,
        userId: entitlements.userId,
        examId: entitlements.examId,
        plan: entitlements.plan,
        scope: entitlements.scope,
        round: entitlements.round,
        expiresAt: entitlements.expiresAt,
        createdAt: entitlements.createdAt,
        expired: sql<boolean>`${entitlements.expiresAt} < now()`,
      })
      .from(entitlements)
      .orderBy(desc(entitlements.createdAt))
      .limit(50);
  }

  const rate = totalAttempts
    ? Math.round((correctAttempts / totalAttempts) * 100)
    : null;
  const entitlementTotal = entitlementByExam.reduce(
    (sum, r) => sum + r.total,
    0
  );

  const cards: [string, string][] = [
    ["전체 풀이", `${totalAttempts.toLocaleString()}개`],
    ["전체 정답률", rate === null ? "아직 없어요" : `${rate}%`],
    ["오늘 풀이", `${todayAttempts.toLocaleString()}개`],
    ["오류 신고", `${reportCount.toLocaleString()}건`],
    [
      "이용권",
      `${entitlementTotal.toLocaleString()}개 (정처기 ${
        entitlementByExam.find((r) => r.examId === "jeongcheogi")?.total ?? 0
      } · 산안기 ${
        entitlementByExam.find((r) => r.examId === "sanangi")?.total ?? 0
      })`,
    ],
  ];

  const inputClass =
    "w-full rounded-xl border border-line bg-bg2 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-gold";
  const labelClass = "block text-[13px] font-bold text-muted";

  return (
    <>
      <p className="mt-2 text-sm text-muted">
        {admin.email} 계정으로 보고 있어요.
        {!db && " 기록 저장소가 아직 연결되지 않아 숫자는 비어 있어요."}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-5">
        {cards.map(([label, value]) => (
          <div
            key={label}
            className="rounded-3xl border border-line bg-card p-5 text-center"
          >
            <b className="block text-base sm:text-lg">{value}</b>
            <span className="text-[13px] text-muted">{label}</span>
          </div>
        ))}
      </div>

      <Section title="오류 신고">
        {recentReports.length === 0 ? (
          <Empty text="접수된 오류 신고가 없어요." />
        ) : (
          <ul className="grid gap-2">
            {recentReports.map((r) => {
              const text = questionText(r.examId, r.questionId);
              const href = questionLink(r.examId, r.questionId);
              return (
                <li
                  key={r.id}
                  className="rounded-2xl bg-bg2 px-4 py-3 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-goldsoft px-2.5 py-0.5 text-xs font-bold text-gold">
                      {EXAM_LABEL[r.examId] ?? r.examId}
                    </span>
                    <span className="text-xs text-faint">
                      문제 {r.questionId} · {koreanDateTime(r.createdAt)}
                    </span>
                    {href && (
                      <Link
                        href={href}
                        className="ml-auto text-xs font-bold text-gold hover:underline"
                      >
                        문제 보러 가기
                      </Link>
                    )}
                  </div>
                  {text && (
                    <p className="mt-1.5 truncate font-semibold">{text}</p>
                  )}
                  <p className="mt-1 text-muted">{r.reason}</p>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section title="문제별 통계">
        {topQuestions.length === 0 ? (
          <Empty text="아직 풀이 기록이 없어요." />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {(
              [
                ["많이 푼 문제", topQuestions],
                ["정답률 낮은 문제 (3회 이상 풀이)", lowQuestions],
              ] as const
            ).map(([title, rows]) => (
              <div key={title}>
                <h3 className="text-sm font-extrabold text-muted">{title}</h3>
                {rows.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">
                    해당되는 문제가 없어요.
                  </p>
                ) : (
                  <ul className="mt-2 grid gap-1.5">
                    {rows.map((r) => (
                      <li
                        key={`${r.examId}-${r.questionId}`}
                        className="flex items-center gap-2 rounded-xl bg-bg2 px-3.5 py-2.5 text-sm"
                      >
                        <span className="min-w-0 flex-1">
                          <b className="block truncate">
                            {questionText(r.examId, r.questionId) ??
                              `문제 ${r.questionId}`}
                          </b>
                          <span className="text-xs text-faint">
                            {EXAM_LABEL[r.examId] ?? r.examId} · 문제{" "}
                            {r.questionId}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <b className="block">
                            {Math.round((r.correct / r.total) * 100)}%
                          </b>
                          <span className="text-xs text-muted">
                            {r.total}회 풀이
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="이용권 관리">
        <form
          action={grantEntitlement}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <label className={labelClass}>
            회원 번호
            <input
              name="userId"
              required
              placeholder="회원 목록의 회원 번호"
              className={`${inputClass} mt-1.5`}
            />
          </label>
          <label className={labelClass}>
            종목
            <select name="examId" className={`${inputClass} mt-1.5`}>
              <option value="jeongcheogi">정보처리기사</option>
              <option value="sanangi">산업안전기사</option>
            </select>
          </label>
          <label className={labelClass}>
            요금제
            <select name="plan" className={`${inputClass} mt-1.5`}>
              <option value="starter">스타터</option>
              <option value="premium">프리미엄</option>
            </select>
          </label>
          <label className={labelClass}>
            범위
            <select name="scope" className={`${inputClass} mt-1.5`}>
              <option value="both">필기·실기 둘 다</option>
              <option value="written">필기만</option>
              <option value="practical">실기만</option>
            </select>
          </label>
          <label className={labelClass}>
            만료일
            <input
              name="expiresAt"
              type="date"
              required
              className={`${inputClass} mt-1.5`}
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={!db}
              className="w-full cursor-pointer rounded-xl bg-gold px-5 py-2.5 font-extrabold text-[#ffffff] hover:bg-[#5b9bff] disabled:cursor-not-allowed disabled:opacity-40"
            >
              이용권 부여
            </button>
          </div>
        </form>
        {!db && (
          <p className="mt-3 text-sm text-muted">
            기록 저장소가 연결되면 부여할 수 있어요.
          </p>
        )}

        <div className="mt-6">
          {entitlementRows.length === 0 ? (
            <Empty text="부여된 이용권이 없어요." />
          ) : (
            <ul className="grid gap-2">
              {entitlementRows.map((e) => {
                const expired = e.expired;
                return (
                  <li
                    key={e.id}
                    className="flex flex-wrap items-center gap-2 rounded-2xl bg-bg2 px-4 py-3 text-sm"
                  >
                    <span className="rounded-full bg-goldsoft px-2.5 py-0.5 text-xs font-bold text-gold">
                      {EXAM_LABEL[e.examId] ?? e.examId} ·{" "}
                      {PLAN_LABEL[e.plan] ?? e.plan} ·{" "}
                      {SCOPE_LABEL[e.scope] ?? e.scope}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-muted">
                      회원 {e.userId}
                    </span>
                    <span className={expired ? "text-coral" : "text-muted"}>
                      {koreanDateTime(e.expiresAt)}까지
                      {expired ? " (만료)" : ""}
                    </span>
                    <form action={revokeEntitlement}>
                      <input type="hidden" name="id" value={e.id} />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-bold text-coral hover:border-coral"
                      >
                        회수
                      </button>
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Section>

      <Section title="최근 가입 회원" id="members">
        <Members page={memberPage} query={memberQuery} />
      </Section>
    </>
  );
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ members?: string; q?: string }>;
}) {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">관리자 콘솔</h1>
      <Suspense fallback={<MochiLoading label="운영 현황을 불러오고 있어요" />}>
        <AdminContent searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
