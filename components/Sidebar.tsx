"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import Mochi from "./Mochi";

const MENU = [
  { href: "/", label: "홈", icon: "⌂" },
  { href: "/mock", label: "모의고사", icon: "✎" },
  { href: "/past", label: "실기 기출", icon: "▤" },
  { href: "/theory", label: "실기 이론", icon: "☰" },
  { href: "/coding", label: "실기 코딩", icon: "</>" },
];

const MENU2 = [
  { href: "/plan", label: "공부 진행 상황", icon: "▦" },
  { href: "/my", label: "내 기록", icon: "◔" },
  { href: "/pricing", label: "요금제", icon: "◆" },
];

function Item({ href, label, icon }: { href: string; label: string; icon: string }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-bold transition ${
        active
          ? "bg-goldsoft text-gold"
          : "text-muted hover:bg-card hover:text-ink"
      }`}
    >
      <span className="w-6 text-center text-[15px]">{icon}</span>
      {label}
    </Link>
  );
}

export default function Sidebar() {
  return (
    <>
      {/* 데스크톱·태블릿 사이드바 */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-bg2 px-4 py-5 md:flex">
        <Link href="/" className="flex items-center gap-2 px-2 text-lg font-extrabold tracking-tight">
          <Mochi size={36} />
          찰떡<span className="text-gold">정처기</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-1">
          {MENU.map((m) => (
            <Item key={m.href} {...m} />
          ))}
        </nav>
        <div className="my-4 border-t border-line" />
        <nav className="flex flex-col gap-1">
          {MENU2.map((m) => (
            <Item key={m.href} {...m} />
          ))}
        </nav>
        <div className="flex-1" />
        <div className="border-t border-line pt-4">
          <Suspense fallback={null}>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="w-full cursor-pointer rounded-2xl bg-cream px-4 py-3 text-sm font-bold text-[#1c1813] hover:bg-white">
                  구글 로그인
                </button>
              </SignInButton>
            </Show>
          </Suspense>
          <Suspense fallback={null}>
            <Show when="signed-in">
              <div className="flex items-center gap-3 px-2">
                <UserButton />
                <span className="text-sm font-semibold text-muted">로그인됨</span>
              </div>
            </Show>
          </Suspense>
        </div>
      </aside>

      {/* 모바일 상단바 + 하단 메뉴 */}
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-bg/90 px-5 py-3 backdrop-blur md:hidden">
        <Mochi size={32} />
        <span className="text-lg font-extrabold tracking-tight">
          찰떡<span className="text-gold">정처기</span>
        </span>
        <div className="flex-1" />
        <Suspense fallback={null}>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="cursor-pointer rounded-full bg-cream px-4 py-2 text-sm font-bold text-[#1c1813]">
                구글 로그인
              </button>
            </SignInButton>
          </Show>
        </Suspense>
        <Suspense fallback={null}>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </Suspense>
      </header>
      <MobileNav />
    </>
  );
}

function MobileNav() {
  const pathname = usePathname();
  const all = [...MENU, ...MENU2];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex overflow-x-auto border-t border-line bg-bg2 px-2 py-2 md:hidden">
      {all.map((m) => {
        const active = m.href === "/" ? pathname === "/" : pathname.startsWith(m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-bold ${
              active ? "bg-goldsoft text-gold" : "text-muted"
            }`}
          >
            <span className="text-base leading-none">{m.icon}</span>
            {m.label}
          </Link>
        );
      })}
    </nav>
  );
}
