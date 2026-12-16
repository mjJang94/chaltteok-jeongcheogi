import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  EXAM_COOKIE,
  EXAM_QUERY,
  SANANGI_SHORT_PATHS,
  entryHomePath,
  examFromHostname,
  isExamEntry,
  resolveEntry,
} from "@/lib/exams/host";

// 종목 라우팅: 호스트명(서브도메인) 판별 + 로컬/프리뷰 전환(?exam= 쿼리·쿠키).
// 기존 정처기 경로는 건드리지 않는다. 루트("/")와 산안기 짧은 경로만 이동시킨다.
export default clerkMiddleware((_auth, req) => {
  const { pathname, searchParams } = req.nextUrl;
  const hostname = req.headers.get("host") ?? req.nextUrl.hostname;
  const fromHost = examFromHostname(hostname);
  const queryExam = searchParams.get(EXAM_QUERY);

  // ?exam= 전환: 서브도메인이 아닌 호스트(로컬·프리뷰·메인 도메인)에서만 쿠키에 저장
  const remember =
    !fromHost && isExamEntry(queryExam) ? queryExam : null;

  const withCookie = (res: NextResponse) => {
    if (remember) {
      res.cookies.set(EXAM_COOKIE, remember, {
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
        sameSite: "lax",
      });
    }
    return res;
  };

  // 산안기 서브도메인 짧은 경로: sanangi.<도메인>/mock → /sanangi/mock
  if (fromHost === "sanangi" && SANANGI_SHORT_PATHS[pathname]) {
    const url = req.nextUrl.clone();
    url.pathname = SANANGI_SHORT_PATHS[pathname];
    return NextResponse.redirect(url);
  }

  if (pathname === "/") {
    const entry = resolveEntry({
      hostname,
      queryExam,
      cookieExam: req.cookies.get(EXAM_COOKIE)?.value,
    });
    const home = entryHomePath(entry);
    if (home !== "/") {
      const url = req.nextUrl.clone();
      url.pathname = home;
      url.searchParams.delete(EXAM_QUERY);
      return withCookie(NextResponse.redirect(url));
    }
    // 정처기 홈: 쿼리가 있으면 쿠키만 저장하고 그대로 서빙
    if (remember) return withCookie(NextResponse.next());
  } else if (remember) {
    return withCookie(NextResponse.next());
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
