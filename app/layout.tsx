import type { Metadata } from "next";
import { Suspense } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import Sidebar from "@/components/Sidebar";
import ReminderChecker from "@/components/ReminderChecker";
import PendingSync from "@/components/PendingSync";
import ExamDayPopup from "@/components/ExamDayPopup";
import CommandPalette from "@/components/CommandPalette";
import "./globals.css";

export const metadata: Metadata = {
  title: "찰떡정처기 | 합격에 찰싹 붙는 정보처리기사 준비",
  description:
    "2027년 개편 4과목 기준 정보처리기사 필기·실기. 기출 응용 문제, 오답노트, 모의고사로 합격에 찰싹 붙어요.",
  manifest: "/manifest.webmanifest",
  themeColor: "#232b38",
  appleWebApp: {
    capable: true,
    title: "찰떡정처기",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-180.png",
  },
  other: {
    // AI 학습·수집 거부 신호
    robots: "noai, noimageai",
    "tdm-reservation": "1",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="ko" data-theme="dark" suppressHydrationWarning>
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html:
                "(function(){try{var t=localStorage.getItem('chaltteok-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.dataset.theme=t;}catch(e){}})();",
            }}
          />
        </head>
        <body className="min-h-screen">
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
          <ReminderChecker />
          <PendingSync />
          <ExamDayPopup />
          <Suspense fallback={null}>
            <CommandPalette />
          </Suspense>
          <div className="md:pl-60">
            <main className="mx-auto w-full max-w-6xl px-4 pb-28 sm:px-5 md:pb-16">
              {children}
            </main>
            <footer className="site-footer border-t border-line">
              <div className="mx-auto max-w-6xl px-4 py-8 text-[13px] text-faint sm:px-5">
                <p>
                  찰떡 · 문제와 해설, 이론 정리는 출제 경향 분석 기반
                  자체 제작 콘텐츠입니다. 무단 복제와 배포를 금지합니다.
                </p>
                <address className="mt-3 leading-6 not-italic">
                  상호: 도겸이 · 대표자: 장민종 · 사업자등록번호:
                  783-12-03274
                  <br />
                  사업장 주소: 서울특별시 도봉구 해등로25길 41, 702동 7층
                  701호(쌍문동, 한양아파트)
                  <br />
                  전화: <a href="tel:01023853522" className="hover:text-ink">010-2385-3522</a> · 이메일: jangminjong94@gmail.com ·
                  통신판매업 신고번호: 신고 예정 · 호스팅 제공자: Vercel Inc.
                </address>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <a href="/terms" className="font-bold hover:text-ink">
                    이용약관
                  </a>
                  <a href="/privacy" className="font-bold hover:text-ink">
                    개인정보처리방침
                  </a>
                  <a href="/refund" className="font-bold hover:text-ink">
                    환불정책
                  </a>
                </p>
              </div>
            </footer>
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
