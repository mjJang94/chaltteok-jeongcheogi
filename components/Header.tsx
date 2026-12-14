import Link from "next/link";
import { Suspense } from "react";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import Mochi from "./Mochi";

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
          <Mochi size={34} />
          찰떡<span className="text-gold">정처기</span>
        </Link>
        <nav className="ml-6 hidden gap-6 text-[15px] font-semibold text-muted md:flex">
          <Link href="/study" className="hover:text-ink">과목별 공부</Link>
          <Link href="/quiz" className="hover:text-ink">오늘의 문제</Link>
          <Link href="/my" className="hover:text-ink">내 기록</Link>
          <Link href="/pricing" className="hover:text-ink">요금제</Link>
        </nav>
        <div className="flex-1" />
        <Suspense fallback={null}><Show when="signed-out">
          <SignInButton mode="modal">
            <button className="cursor-pointer rounded-full bg-cream px-4 py-2 text-sm font-bold text-[#1c1813] hover:bg-white">
              구글 로그인
            </button>
          </SignInButton>
        </Show></Suspense>
        <Suspense fallback={null}><Show when="signed-in">
          <UserButton />
        </Show></Suspense>
      </div>
    </header>
  );
}
