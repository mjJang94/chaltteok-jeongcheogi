import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { SignInButton } from "@clerk/nextjs";
import { clerkClient } from "@clerk/nextjs/server";
import { count, desc, ilike, inArray, or, sql } from "drizzle-orm";
import { getAdminUser, hasClerkBackend } from "@/lib/admin";
import { db } from "@/lib/db";
import { attempts, entitlements, reports } from "@/lib/db/schema";
import { ALL_QUESTIONS } from "@/lib/questions";
import { SANANGI_QUESTIONS } from "@/lib/sanangi/data";
import MochiLoading from "@/components/MochiLoading";
import {
  deleteReport,
  grantEntitlement,
  revokeEntitlement,
  setAdminTierOverride,
} from "./actions";
import { getTier } from "@/lib/entitlement";
import { TIER_LABEL } from "@/lib/gating";
import ConfirmButton from "./ConfirmButton";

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

// 서버 액션이 돌아올 때 붙여주는 결과 표시를 쉬운 문구로 바꾼다.
const RESULT_MESSAGE: Record<string, { text: string; error?: boolean }> = {
  "grant-ok": { text: "이용권을 부여했어요. 아래 목록에서 확인할 수 있어요." },
  "grant-updated": {
    text: "이미 있던 이용권을 갱신했어요. 만료일은 더 늦은 날짜로 맞췄고, 요금제는 새로 고른 값으로 바꿨어요.",
  },
  "grant-not-found": {
    text: "그 이메일로 가입한 회원을 찾지 못했어요. 이메일 철자를 확인해주세요.",
    error: true,
  },
  "grant-lookup-failed": {
    text: "회원 정보를 확인하지 못했어요. 잠시 뒤 다시 시도해주세요.",
    error: true,
  },
  "grant-invalid": {
    text: "입력한 내용을 확인해주세요. 회원 이메일 또는 회원 번호와 만료일이 필요해요.",
    error: true,
  },
  "grant-nodb": {
    text: "기록 저장소가 연결되지 않아 처리하지 못했어요.",
    error: true,
  },
  "revoke-ok": { text: "이용권을 회수했어요." },
  "tier-ok": {
    text: "내 계정 요금제를 바꿨어요. 사이트 화면에서 바로 확인할 수 있어요.",
  },
  "report-done": { text: "오류 신고를 처리 완료로 지웠어요." },
  "report-invalid": { text: "처리하지 못했어요. 새로고침 후 다시 시도해주세요.", error: true },
  "report-nodb": {
    text: "기록 저장소가 연결되지 않아 처리하지 못했어요.",
    error: true,
  },
};
const ENTITLEMENT_MESSAGES = new Set([
  "grant-ok",
  "grant-updated",
  "grant-not-found",
  "grant-lookup-failed",
  "grant-invalid",
  "grant-nodb",
  "revoke-ok",
]);

// 섹션마다 페이징·검색 상태가 따로 있어, 링크와 폼이 다른 섹션 상태를
// 지우지 않도록 현재 주소를 함께 들고 다닌다.
type AdminParams = {
  members?: string;
  q?: string;
  ent?: string;
  eq?: string;
  rep?: string;
  msg?: string;
};
const STATE_KEYS = ["members", "q", "ent", "eq", "rep"] as const;

function adminHref(
  current: AdminParams,
  overrides: Partial<AdminParams>,
  anchor: string
): string {
  const params = new URLSearchParams();
  for (const key of STATE_KEYS) {
    const value = key in overrides ? overrides[key] : current[key];
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return `/admin${qs ? `?${qs}` : ""}#${anchor}`;
}

function backValue(current: AdminParams): string {
  const params = new URLSearchParams();
  for (const key of STATE_KEYS) {
    if (current[key]) params.set(key, current[key]);
  }
  return params.toString();
}

// 검색 폼 제출 때 다른 섹션 상태가 사라지지 않게 숨은 값으로 함께 보낸다.
function HiddenState({
  current,
  except,
}: {
  current: AdminParams;
  except: readonly string[];
}) {
  return (
    <>
      {STATE_KEYS.filter((key) => !except.includes(key) && current[key]).map(
        (key) => (
          <input key={key} type="hidden" name={key} value={current[key]} />
        )
      )}
    </>
  );
}

function ResultBanner({ msg }: { msg?: string }) {
  const result = msg ? RESULT_MESSAGE[msg] : undefined;
  if (!result) return null;
  return (
    <p
      role="status"
      className={`mb-4 rounded-2xl border bg-bg2 px-4 py-3 text-sm font-bold ${
        result.error ? "border-coral text-coral" : "border-gold text-gold"
      }`}
    >
      {result.text}
    </p>
  );
}

function Pagination({
  page,
  totalPages,
  hrefFor,
  label,
}: {
  page: number;
  totalPages: number;
  hrefFor: (p: number) => string;
  label: string;
}) {
  const buttonClass = "rounded-xl border border-line px-4 py-2 text-sm font-bold";
  return (
    <nav
      aria-label={label}
      className="mt-4 flex items-center justify-center gap-3"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className={`${buttonClass} hover:border-gold hover:text-gold`}
        >
          이전
        </Link>
      ) : (
        <span className={`${buttonClass} text-faint opacity-50`}>이전</span>
      )}
      <span className="text-sm font-bold text-muted">
        {page} / {totalPages}
      </span>
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          className={`${buttonClass} hover:border-gold hover:text-gold`}
        >
          다음
        </Link>
      ) : (
        <span className={`${buttonClass} text-faint opacity-50`}>다음</span>
      )}
    </nav>
  );
}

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

const PER_PAGE = 20;

function parsePage(raw: string | undefined): number {
  const parsed = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

async function Members({
  page,
  query,
  params,
}: {
  page: number;
  query: string;
  params: AdminParams;
}) {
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
      limit: PER_PAGE,
      offset: (page - 1) * PER_PAGE,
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
  const totalPages = Math.max(1, Math.ceil(totalCount / PER_PAGE));

  return (
    <>
      <form
        action="/admin#members"
        className="mb-4 flex flex-wrap items-center gap-2"
      >
        <HiddenState current={params} except={["members", "q"]} />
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
            href={adminHref(params, { members: undefined, q: undefined }, "members")}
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
      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(p) => adminHref(params, { members: String(p) }, "members")}
        label="회원 목록 페이지 이동"
      />
    </>
  );
}

async function AdminContent({
  searchParams,
}: {
  searchParams: Promise<AdminParams>;
}) {
  await connection();
  const admin = await getAdminUser();
  const params = await searchParams;
  const memberPage = parsePage(params.members);
  const memberQuery = (params.q ?? "").trim().slice(0, 100);
  const entitlementPage = parsePage(params.ent);
  const entitlementQuery = (params.eq ?? "").trim().slice(0, 100);
  const reportPage = parsePage(params.rep);
  const back = backValue(params);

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
  let reportRows: (typeof reports.$inferSelect)[] = [];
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
  let entitlementListTotal = 0;
  const emailByUserId = new Map<string, string>();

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

    const reportTotalPages = Math.max(1, Math.ceil(reportCount / PER_PAGE));
    const reportPageClamped = Math.min(reportPage, reportTotalPages);
    reportRows = await db
      .select()
      .from(reports)
      .orderBy(desc(reports.createdAt))
      .limit(PER_PAGE)
      .offset((reportPageClamped - 1) * PER_PAGE);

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

    // 이용권 검색: 회원 번호는 저장소에서, 이메일은 로그인 서비스에서
    // 찾아 회원 번호로 바꿔 함께 맞춘다.
    let entitlementWhere = undefined;
    if (entitlementQuery) {
      const pattern = `%${entitlementQuery.replace(/[%_\\]/g, "\\$&")}%`;
      const conditions = [ilike(entitlements.userId, pattern)];
      if (hasClerkBackend()) {
        try {
          const client = await clerkClient();
          const { data } = await client.users.getUserList({
            query: entitlementQuery,
            limit: 100,
          });
          if (data.length > 0) {
            conditions.push(
              inArray(
                entitlements.userId,
                data.map((u) => u.id)
              )
            );
          }
        } catch {
          // 이메일 검색이 안 되면 회원 번호 검색만으로 보여준다.
        }
      }
      entitlementWhere = or(...conditions);
    }

    const [entitlementSummary] = await db
      .select({ total: count() })
      .from(entitlements)
      .where(entitlementWhere);
    entitlementListTotal = entitlementSummary?.total ?? 0;
    const entitlementTotalPages = Math.max(
      1,
      Math.ceil(entitlementListTotal / PER_PAGE)
    );
    const entitlementPageClamped = Math.min(
      entitlementPage,
      entitlementTotalPages
    );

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
      .where(entitlementWhere)
      .orderBy(desc(entitlements.createdAt))
      .limit(PER_PAGE)
      .offset((entitlementPageClamped - 1) * PER_PAGE);

    // 목록에 보이는 회원의 이메일을 한 번에 조회한다.
    // 실패하면 회원 번호만으로 보여준다.
    const userIds = [...new Set(entitlementRows.map((e) => e.userId))];
    if (userIds.length > 0 && hasClerkBackend()) {
      try {
        const client = await clerkClient();
        const { data } = await client.users.getUserList({
          userId: userIds,
          limit: 100,
        });
        for (const u of data) {
          const email = u.primaryEmailAddress?.emailAddress;
          if (email) emailByUserId.set(u.id, email);
        }
      } catch {
        // 이메일 조회 실패 시 회원 번호로 폴백
      }
    }
  }

  const rate = totalAttempts
    ? Math.round((correctAttempts / totalAttempts) * 100)
    : null;
  const entitlementTotal = entitlementByExam.reduce(
    (sum, r) => sum + r.total,
    0
  );
  const reportTotalPages = Math.max(1, Math.ceil(reportCount / PER_PAGE));
  const reportPageClamped = Math.min(reportPage, reportTotalPages);
  const entitlementTotalPages = Math.max(
    1,
    Math.ceil(entitlementListTotal / PER_PAGE)
  );
  const entitlementPageClamped = Math.min(
    entitlementPage,
    entitlementTotalPages
  );

  const myTier = await getTier();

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
  const smallButtonClass =
    "cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-bold text-coral hover:border-coral";

  return (
    <>
      <p className="mt-2 text-sm text-muted">
        {admin.email} 계정으로 보고 있어요.
        {!db && " 기록 저장소가 아직 연결되지 않아 숫자는 비어 있어요."}
      </p>

      <Section title="내 계정 요금제" id="my-tier">
        {params.msg === "tier-ok" && <ResultBanner msg={params.msg} />}
        <p className="mb-3 text-sm text-muted">
          어드민 계정은 요금제 제한을 우회해요. 아래에서 티어를 바꾸면 그
          티어 화면을 그대로 테스트할 수 있고, 우회로 돌리면 다시 전부
          열려요. 지금 적용 중:{" "}
          <b className="text-ink">
            {myTier.adminOverride
              ? `${TIER_LABEL[myTier.adminOverride]} (테스트 중)`
              : "우회 (전부 열림)"}
          </b>
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["bypass", "우회 (전부 열림)"],
              ["free", "Free로 보기"],
              ["starter", "Starter로 보기"],
              ["premium", "Premium으로 보기"],
            ] as const
          ).map(([value, label]) => {
            const active =
              value === "bypass"
                ? myTier.adminOverride === null
                : myTier.adminOverride === value;
            return (
              <form key={value} action={setAdminTierOverride}>
                <input type="hidden" name="back" value={back} />
                <input type="hidden" name="tier" value={value} />
                <button
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold ${
                    active
                      ? "bg-ink text-bg"
                      : "bg-card text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              </form>
            );
          })}
        </div>
      </Section>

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

      <Section title="오류 신고" id="reports">
        {params.msg?.startsWith("report-") && <ResultBanner msg={params.msg} />}
        <p className="mb-3 text-sm text-muted">
          전체 {reportCount.toLocaleString()}건 · {reportPageClamped} /{" "}
          {reportTotalPages}페이지
        </p>
        {reportRows.length === 0 ? (
          <Empty text="접수된 오류 신고가 없어요." />
        ) : (
          <ul className="grid gap-2">
            {reportRows.map((r) => {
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
                    <span className="ml-auto flex items-center gap-3">
                      {href && (
                        <Link
                          href={href}
                          className="text-xs font-bold text-gold hover:underline"
                        >
                          문제 보러 가기
                        </Link>
                      )}
                      <form action={deleteReport}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="back" value={back} />
                        <ConfirmButton
                          label="처리 완료"
                          message="이 오류 신고를 처리 완료로 지울까요? 지우면 되돌릴 수 없어요."
                          className={smallButtonClass}
                        />
                      </form>
                    </span>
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
        <Pagination
          page={reportPageClamped}
          totalPages={reportTotalPages}
          hrefFor={(p) => adminHref(params, { rep: String(p) }, "reports")}
          label="오류 신고 목록 페이지 이동"
        />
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

      <Section title="이용권 관리" id="entitlements">
        {params.msg && ENTITLEMENT_MESSAGES.has(params.msg) && (
          <ResultBanner msg={params.msg} />
        )}
        <form
          action={grantEntitlement}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <input type="hidden" name="back" value={back} />
          <label className={labelClass}>
            회원 이메일 또는 회원 번호
            <input
              name="target"
              required
              placeholder="이메일 전체 또는 회원 번호"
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
          <form
            action="/admin#entitlements"
            className="mb-4 flex flex-wrap items-center gap-2"
          >
            <HiddenState current={params} except={["ent", "eq"]} />
            <label className="sr-only" htmlFor="entitlement-search">
              이메일 또는 회원 번호로 이용권 검색
            </label>
            <input
              id="entitlement-search"
              name="eq"
              type="search"
              defaultValue={entitlementQuery}
              placeholder="이메일 또는 회원 번호 일부"
              className="min-w-0 flex-1 rounded-xl border border-line bg-bg2 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-gold sm:max-w-sm"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-gold px-4 py-2.5 text-sm font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
            >
              검색
            </button>
            {entitlementQuery && (
              <Link
                href={adminHref(
                  params,
                  { ent: undefined, eq: undefined },
                  "entitlements"
                )}
                className="rounded-xl border border-line px-4 py-2.5 text-sm font-bold hover:border-gold hover:text-gold"
              >
                초기화
              </Link>
            )}
          </form>
          <p className="mb-3 text-sm text-muted">
            {entitlementQuery
              ? `“${entitlementQuery}” 검색 결과 ${entitlementListTotal.toLocaleString()}개`
              : `전체 이용권 ${entitlementListTotal.toLocaleString()}개`}{" "}
            · {entitlementPageClamped} / {entitlementTotalPages}페이지
          </p>
          {entitlementRows.length === 0 ? (
            <Empty
              text={
                entitlementQuery
                  ? "검색 결과가 없어요. 다른 이메일이나 회원 번호로 찾아보세요."
                  : "부여된 이용권이 없어요."
              }
            />
          ) : (
            <ul className="grid gap-2">
              {entitlementRows.map((e) => {
                const expired = e.expired;
                const email = emailByUserId.get(e.userId);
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
                    <span className="min-w-0 flex-1">
                      <b className="block truncate">
                        {email ?? `회원 ${e.userId}`}
                      </b>
                      {email && (
                        <span className="text-xs text-faint">
                          회원 번호 {e.userId}
                        </span>
                      )}
                    </span>
                    <span className={expired ? "text-coral" : "text-muted"}>
                      {koreanDateTime(e.expiresAt)}까지
                      {expired ? " (만료)" : ""}
                    </span>
                    <form action={revokeEntitlement}>
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="back" value={back} />
                      <ConfirmButton
                        label="회수"
                        message={`${email ?? "이 회원"}의 ${EXAM_LABEL[e.examId] ?? e.examId} ${PLAN_LABEL[e.plan] ?? e.plan} 이용권을 회수할까요?`}
                        className={smallButtonClass}
                      />
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
          <Pagination
            page={entitlementPageClamped}
            totalPages={entitlementTotalPages}
            hrefFor={(p) =>
              adminHref(params, { ent: String(p) }, "entitlements")
            }
            label="이용권 목록 페이지 이동"
          />
        </div>
      </Section>

      <Section title="최근 가입 회원" id="members">
        <Members page={memberPage} query={memberQuery} params={params} />
      </Section>
    </>
  );
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<AdminParams>;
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
