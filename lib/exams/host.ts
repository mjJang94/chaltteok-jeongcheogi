import type { ExamEntry } from "./types";

// 호스트명 → 종목 판별 (2027-01 브랜드 도메인 구매 후 서브도메인 연결 전제).
//
// - jeongcheogi.<도메인>  → 정보처리기사 홈
// - sanangi.<도메인>      → 산업안전기사 홈 (선택 화면 강제 아님)
// - 메인 도메인 루트/기타 → 허브(종목 선택 랜딩)
// - 기존 라이브 주소(chaltteok-jeongcheogi.vercel.app)는 정처기 홈 유지(회귀 금지)
//
// 도메인 연결 전 로컬/프리뷰 전환 수단:
// - ?exam=jeongcheogi|sanangi|hub 쿼리 → 쿠키(chaltteok-exam)에 저장하고 해당 홈으로 이동
// - 쿠키가 있으면 루트("/") 진입 시 그 종목 홈으로 이동
// - 실제 서브도메인에서는 호스트가 우선이라 쿼리/쿠키로 종목이 바뀌지 않는다.

export const EXAM_COOKIE = "chaltteok-exam";
export const EXAM_QUERY = "exam";

/** 도메인 연결 전까지 정처기 홈으로 유지할 기존 라이브 호스트 */
const LEGACY_JEONGCHEOGI_HOSTS = new Set(["chaltteok-jeongcheogi.vercel.app"]);

export function isExamEntry(value: string | null | undefined): value is ExamEntry {
  return value === "jeongcheogi" || value === "sanangi" || value === "hub";
}

/** 호스트명만으로 판별. 서브도메인이 아니면 null(허브/전환 수단 적용 대상) */
export function examFromHostname(hostname: string): ExamEntry | null {
  const host = hostname.toLowerCase().split(":")[0];
  if (LEGACY_JEONGCHEOGI_HOSTS.has(host)) return null; // 프리뷰 전환 허용, 기본값은 아래에서 정처기
  const label = host.split(".")[0];
  if (label === "jeongcheogi") return "jeongcheogi";
  if (label === "sanangi") return "sanangi";
  return null;
}

export function isLegacyJeongcheogiHost(hostname: string): boolean {
  return LEGACY_JEONGCHEOGI_HOSTS.has(hostname.toLowerCase().split(":")[0]);
}

/**
 * 루트("/") 진입 시 보여줄 종목 결정.
 * 우선순위: 서브도메인 호스트 > ?exam 쿼리 > 쿠키 > 기본값
 * 기본값: 기존 라이브 호스트는 정처기, 그 외(메인 도메인·로컬)는 허브.
 */
export function resolveEntry(input: {
  hostname: string;
  queryExam?: string | null;
  cookieExam?: string | null;
}): ExamEntry {
  const fromHost = examFromHostname(input.hostname);
  if (fromHost) return fromHost;
  if (isExamEntry(input.queryExam)) return input.queryExam;
  if (isExamEntry(input.cookieExam)) return input.cookieExam;
  return isLegacyJeongcheogiHost(input.hostname) ? "jeongcheogi" : "hub";
}

/** 종목별 홈 경로. 정처기는 기존 루트 그대로 */
export function entryHomePath(entry: ExamEntry): string {
  if (entry === "sanangi") return "/sanangi";
  if (entry === "hub") return "/hub";
  return "/";
}

/** 산안기 서브도메인에서 쓰는 짧은 경로 → 앱 내부 경로 */
export const SANANGI_SHORT_PATHS: Record<string, string> = {
  "/mock": "/sanangi/mock",
  "/practical-written": "/sanangi/practical-written",
  "/practical-task": "/sanangi/practical-task",
};
