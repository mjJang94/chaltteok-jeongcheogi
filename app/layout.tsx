import type { Metadata } from "next";
import { Suspense } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "찰떡정처기 | 합격에 찰싹 붙는 정보처리기사 준비",
  description:
    "2027년 개편 4과목 기준 정보처리기사 필기·실기. 기출 응용 문제, 오답노트, 모의고사로 합격에 찰싹 붙어요.",
  manifest: "/manifest.webmanifest",
  themeColor: "#14110d",
  appleWebApp: {
    capable: true,
    title: "찰떡정처기",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-180.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="ko">
        <body className="min-h-screen">
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
          <div className="md:pl-60">
            <main className="mx-auto w-full max-w-6xl px-4 pb-28 sm:px-5 md:pb-16">
              {children}
            </main>
            <footer className="border-t border-line">
              <div className="mx-auto max-w-6xl px-4 py-8 text-[13px] text-faint sm:px-5">
                <p>
                  찰떡정처기 · 기출 원문 출처: 한국산업인력공단 · 해설과 응용
                  문제는 자체 제작
                </p>
                <p>이용약관 · 개인정보처리방침 · 환불정책은 정식 오픈 시 공개됩니다.</p>
              </div>
            </footer>
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
