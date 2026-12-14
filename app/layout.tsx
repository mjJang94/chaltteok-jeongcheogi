import type { Metadata } from "next";
import Link from "next/link";
import { ClerkProvider } from "@clerk/nextjs";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "찰떡정처기 | 합격에 찰싹 붙는 정보처리기사 준비",
  description:
    "2027년 개편 4과목 기준 정보처리기사 필기·실기. 기출 응용 문제, 오답노트, 모의고사로 합격에 찰싹 붙어요.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="ko">
        <body className="min-h-screen">
          <Header />
          <main className="mx-auto max-w-6xl px-5 pb-20">{children}</main>
          <footer className="border-t border-line">
            <div className="mx-auto max-w-6xl px-5 py-9 text-[13px] text-faint">
              <div className="mb-3 flex flex-wrap gap-5 font-bold text-muted">
                <Link href="/study" className="hover:text-gold">과목별 공부</Link>
                <Link href="/quiz" className="hover:text-gold">오늘의 문제</Link>
                <Link href="/my" className="hover:text-gold">내 기록</Link>
                <Link href="/pricing" className="hover:text-gold">요금제</Link>
              </div>
              <p>
                찰떡정처기 · 기출 원문 출처: 한국산업인력공단 · 해설과 응용
                문제는 자체 제작
              </p>
              <p>이용약관 · 개인정보처리방침 · 환불정책은 정식 오픈 시 공개됩니다.</p>
            </div>
          </footer>
        </body>
      </html>
    </ClerkProvider>
  );
}
