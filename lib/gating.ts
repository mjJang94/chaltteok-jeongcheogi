// 무료 경계 게이팅 설정.
//
// 기본값은 켜짐이다(2026-12-29 결정). 결제 수단이 없어도 일반 사용자는
// Free 경계로 사용할 수 있고, 유료 티어는 결제 연동 전까지 어드민 수동
// 부여로만 열린다. 시장 소개는 결제 후라 지금 켜져 있어도 유입 영향이 없다.
// 끄려면 Vercel 환경변수 NEXT_PUBLIC_GATING_ENABLED=0 으로 바꾸고 재배포하면
// 전부 공개(체험) 상태로 돌아간다.
//
// 경계 설계 (2026-12-29 결정): 감자 방식(콘텐츠 일부 공개 + 도구 잠금)과
// 문어 방식(일일 풀이 한도)을 둘 다 적용한다. 요금제 표(app/pricing)와
// 이 파일의 수치는 항상 일치해야 한다.

export type Tier = "free" | "starter" | "premium";

export const TIER_RANK: Record<Tier, number> = {
  free: 0,
  starter: 1,
  premium: 2,
};

export const TIER_LABEL: Record<Tier, string> = {
  free: "Free",
  starter: "Starter",
  premium: "Premium",
};

/** 게이팅 활성화 여부. 빌드 시점에 인라인되므로 변경 후 재배포가 필요하다. */
export const GATING_ENABLED =
  process.env.NEXT_PUBLIC_GATING_ENABLED !== "0";

/** Free 한도 수치. 요금제 표와 일치시킬 것. */
export const FREE_LIMITS = {
  /** 오늘의 문제 하루 제공 수 (Starter 이상은 10문제 전부) */
  dailyQuestions: 5,
  /** 하루 총 풀이 한도 (모든 화면 합산, 기기 학습 로그 기준) */
  dailySolveLimit: 30,
  /** 오답노트·북마크에서 보여주는 최근 개수 */
  recentItems: 10,
  /** 모의고사 월 제공 횟수 (안내 표기 기준, 강제 차단은 결제 연동 후) */
  mockPerMonth: 1,
} as const;

/** 기능별 최소 요금제. 배지(TierBadge)와 요금제 표 행이 이 기준을 따른다. */
export const FEATURE_TIER = {
  weakAnalysis: "premium", // 약점 분석·맞춤 출제·점수 예측
  reviewSchedule: "premium", // 망각곡선 자동 복습
  summaryPdf: "premium", // 암기 요약본 전체 (미리보기는 Free 공개)
  wrongNoteFull: "starter", // 오답노트 전체 (Free는 최근 10개)
  bookmarksFull: "starter", // 북마크 전체 (Free는 최근 10개)
  planKanban: "starter", // 공부 진행 상황 칸반
  curriculum: "starter", // 공부 커리큘럼 캘린더
  flashcards: "starter", // 플래시카드 암기 모드
} as const satisfies Record<string, Tier>;

export type GatedFeature = keyof typeof FEATURE_TIER;

/**
 * 현재 티어로 기능을 쓸 수 있는지 판정한다.
 * 게이팅이 꺼져 있으면(전부 공개 상태) 항상 true다.
 */
export function canUse(tier: Tier, feature: GatedFeature): boolean {
  if (!GATING_ENABLED) return true;
  return TIER_RANK[tier] >= TIER_RANK[FEATURE_TIER[feature]];
}

/** 일일 풀이 한도 적용 대상인지. 게이팅 꺼짐 또는 유료 티어면 무제한. */
export function hasDailySolveLimit(tier: Tier): boolean {
  return GATING_ENABLED && tier === "free";
}
