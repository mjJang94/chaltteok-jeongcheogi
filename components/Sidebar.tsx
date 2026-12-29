"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Show, SignInButton, UserButton, useUser } from "@clerk/nextjs";
import Mochi from "./Mochi";
import ThemeToggle, { ThemeToggleCompact } from "./ThemeToggle";
import GoogleIcon from "./GoogleIcon";
import { useExamType } from "@/lib/exam";

function Icon({ d }: { d: string }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  mock: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z",
  past: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  theory: "M4 6h16M4 12h16M4 18h10",
  coding: "m8 6-6 6 6 6M16 6l6 6-6 6",
  plan: "M3 4h18v12H3zM7 8h6M7 12h10M8 20l2-4M16 20l-2-4",
  calendar: "M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 2v4M16 2v4",
  chart: "M3 3v18h18M8 17V9M13 17V5M18 17v-7",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
  target: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  tag: "M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4zM7 7h.01",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  compass: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z",
  layers: "M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
  monitor: "M2 4h20v13H2zM8 21h8M12 17v4",
  clipboard:
    "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 2h6v4H9zM9 14l2 2 4-4",
  repeat: "M3 2v6h6M3 13a9 9 0 1 0 3-7.7L3 8",
  fileCode:
    "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M10 13l-2 2 2 2M14 13l2 2-2 2",
  fileText:
    "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8",
};

const MENU_HOME = [{ href: "/", label: "홈", icon: ICONS.home }];

const MENU_WRITTEN = [
  { href: "/mock", label: "필기 모의고사", icon: ICONS.mock, exam: true },
  { href: "/mock/cbt", label: "필기 CBT", icon: ICONS.monitor, exam: true },
];

const MENU_PRACTICAL = [
  { href: "/practical-mock", label: "실기 모의고사", icon: ICONS.clipboard, exam: true },
  { href: "/past", label: "실기 기출", icon: ICONS.past, exam: true },
  { href: "/theory", label: "실기 이론", icon: ICONS.theory, exam: true },
  { href: "/coding", label: "실기 코딩", icon: ICONS.coding, exam: true },
];

const MENU = [...MENU_HOME, ...MENU_WRITTEN, ...MENU_PRACTICAL];

const MENU2 = [
  { href: "/plan", label: "공부 진행 상황", icon: ICONS.plan },
  { href: "/curriculum", label: "실기 공부 커리큘럼", icon: ICONS.calendar },
  { href: "/search", label: "문제 검색", icon: ICONS.search },
  { href: "/weak", label: "약점 맞춤", icon: ICONS.target },
  { href: "/hardest", label: "오답률 TOP", icon: ICONS.chart },
  { href: "/review", label: "망각곡선 복습", icon: ICONS.repeat },
  { href: "/flashcards", label: "실기 플래시카드", icon: ICONS.layers },
  { href: "/my", label: "내 기록", icon: ICONS.chart },
  { href: "/info", label: "시험정보", icon: ICONS.info },
  { href: "/guide", label: "사용 가이드", icon: ICONS.compass },
  { href: "/pricing", label: "요금제", icon: ICONS.tag },
];

// 산안기 메뉴. 계정·요금제·정책은 종목 공통, 문제·기록은 종목별 분리.
const MENU_SANANGI_HOME = [{ href: "/sanangi", label: "홈", icon: ICONS.home }];
const MENU_SANANGI_WRITTEN = [
  { href: "/sanangi/mock", label: "필기 모의고사", icon: ICONS.mock },
];
const MENU_SANANGI_PRACTICAL = [
  { href: "/sanangi/practical-written", label: "실기 필답형", icon: ICONS.clipboard },
  { href: "/sanangi/practical-task", label: "실기 작업형", icon: ICONS.monitor },
];
const MENU_SANANGI_COMMON = [
  { href: "/pricing", label: "요금제", icon: ICONS.tag },
  {
    href: "https://chaltteok-exam.vercel.app/hub?exam=hub",
    label: "찰떡 시리즈",
    icon: ICONS.layers,
    mochi: true,
  },
];
const MENU_HUB = [
  { href: "/hub", label: "종목 선택", icon: ICONS.layers },
  { href: "/?exam=jeongcheogi", label: "정보처리기사", icon: ICONS.past },
  { href: "/sanangi?exam=sanangi", label: "산업안전기사", icon: ICONS.clipboard },
  { href: "/pricing", label: "요금제", icon: ICONS.tag },
];
// 정처기 화면 공통 메뉴 하단의 찰떡 시리즈(허브) 링크
const MENU_EXAM_SWITCH = [
  {
    href: "https://chaltteok-exam.vercel.app/hub?exam=hub",
    label: "찰떡 시리즈",
    icon: ICONS.layers,
    mochi: true,
  },
];

type Section = "jeongcheogi" | "sanangi" | "hub";
function sectionOf(pathname: string): Section {
  if (pathname === "/sanangi" || pathname.startsWith("/sanangi/")) return "sanangi";
  if (pathname === "/hub") return "hub";
  return "jeongcheogi";
}
const BRAND: Record<Section, { suffix: string; home: string }> = {
  jeongcheogi: { suffix: "정처기", home: "/" },
  sanangi: { suffix: "산안기", home: "/sanangi" },
  hub: { suffix: "", home: "/hub" },
};

// 현재 경로와 맞는 메뉴 중 가장 구체적인(긴) 경로 하나만 활성으로 본다.
// 종목 전환 링크(/?exam=... 등)가 항상 함께 켜지거나, 상위 메뉴와 하위
// 메뉴가 동시에 켜지는 것을 막는다.
function activeHrefOf(pathname: string, hrefs: string[]): string | null {
  let best: string | null = null;
  let bestLength = -1;
  for (const href of hrefs) {
    const base = href.split("?")[0];
    const matches =
      base === "/"
        ? pathname === "/"
        : pathname === base || pathname.startsWith(`${base}/`);
    if (matches && base.length > bestLength) {
      best = href;
      bestLength = base.length;
    }
  }
  return best;
}

function Item({
  href,
  label,
  icon,
  exam,
  premium,
  active,
  mochi,
  eager,
}: {
  href: string;
  label: string;
  icon: string;
  exam?: boolean;
  premium?: boolean;
  active?: boolean;
  mochi?: boolean;
  eager?: boolean;
}) {
  const [examType] = useExamType();
  void examType;
  void exam;
  return (
    <Link
      href={href}
      prefetch={eager ? true : false}
      title={label}
      className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 font-bold transition ${
        premium ? "text-sm" : "text-[15px]"
      } ${
        active ? "bg-goldsoft text-gold" : "text-muted hover:bg-card hover:text-ink"
      }`}
    >
      <span className="flex shrink-0 items-center justify-center" style={{ width: 21, height: 21 }}>
        {mochi ? <Mochi size={21} /> : <Icon d={icon} />}
      </span>
      <span className="min-w-0 flex-1 truncate whitespace-nowrap">{label}</span>
      {premium && (
        <span className="ml-auto inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-gold px-1.5 py-1 text-[10px] font-extrabold leading-none text-[#ffffff]">
          Premium
        </span>
      )}
    </Link>
  );
}

function UserName() {
  const { user } = useUser();
  const name =
    user?.fullName ??
    user?.firstName ??
    user?.primaryEmailAddress?.emailAddress ??
    "";
  return (
    <span className="max-w-[110px] min-w-0 truncate text-sm font-bold text-ink">{name}</span>
  );
}


function ExamToggle() {
  const [examType, setExamType] = useExamType();
  const btn = (active: boolean) =>
    `flex-1 cursor-pointer rounded-xl px-2 py-2 text-[13px] font-extrabold whitespace-nowrap ${
      active ? "bg-gold text-[#ffffff]" : "text-muted hover:text-ink"
    }`;
  return (
    <div className="flex rounded-2xl bg-card p-1" role="group" aria-label="종목 선택">
      <button className={btn(examType === "gisa")} onClick={() => setExamType("gisa")}>
        정보처리기사
      </button>
      <button className={btn(examType === "sangi")} onClick={() => setExamType("sangi")}>
        산업기사
      </button>
    </div>
  );
}

const SUMMARY_HREFS = ["/summary/coding", "/summary/theory"];

export default function Sidebar() {
  const pathname = usePathname();
  const section = sectionOf(pathname);
  const brand = BRAND[section];
  const sectionHrefs =
    section === "sanangi"
      ? [
          ...MENU_SANANGI_HOME,
          ...MENU_SANANGI_WRITTEN,
          ...MENU_SANANGI_PRACTICAL,
          ...MENU_SANANGI_COMMON,
        ].map((m) => m.href)
      : section === "hub"
        ? MENU_HUB.map((m) => m.href)
        : [
            ...MENU.map((m) => m.href),
            ...SUMMARY_HREFS,
            ...MENU2.map((m) => m.href),
            ...MENU_EXAM_SWITCH.map((m) => m.href),
          ];
  const activeHref = activeHrefOf(pathname, sectionHrefs);
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-bg2 px-4 py-5 md:flex">
        <Link href={brand.home} prefetch={true} className="flex h-10 shrink-0 items-center gap-2 px-2 text-lg font-extrabold leading-none tracking-[-0.04em]">
          <Mochi size={36} />
          <span className="flex h-full items-center">찰떡<span className="text-gold">{brand.suffix}</span></span>
        </Link>
        <div className="shrink-0 px-0">
          <ThemeToggle />
        </div>

        <div className="mt-8 min-h-0 flex-1 overflow-y-auto pr-1 [scrollbar-width:thin]">
        {section === "sanangi" ? (
          <nav className="flex flex-col gap-1 pb-2">
            {MENU_SANANGI_HOME.map((m) => (
              <Item key={m.href} {...m} eager active={activeHref === m.href} />
            ))}
            <p className="mt-4 px-4 text-xs font-extrabold tracking-wide text-faint">
              필기
            </p>
            {MENU_SANANGI_WRITTEN.map((m) => (
              <Item key={m.href} {...m} eager active={activeHref === m.href} />
            ))}
            <p className="mt-4 px-4 text-xs font-extrabold tracking-wide text-faint">
              실기
            </p>
            {MENU_SANANGI_PRACTICAL.map((m) => (
              <Item key={m.href} {...m} eager active={activeHref === m.href} />
            ))}
            <p className="mt-4 px-4 text-xs font-extrabold tracking-wide text-faint">
              공통
            </p>
            {MENU_SANANGI_COMMON.map((m) => (
              <Item key={m.href} {...m} eager active={activeHref === m.href} />
            ))}
          </nav>
        ) : section === "hub" ? (
          <nav className="flex flex-col gap-1 pb-2">
            {MENU_HUB.map((m) => (
              <Item key={m.href} {...m} eager active={activeHref === m.href} />
            ))}
          </nav>
        ) : (
        <>
        <nav className="flex flex-col gap-1">
          {MENU_HOME.map((m) => (
            <Item key={m.href} {...m} eager active={activeHref === m.href} />
          ))}
          <p className="mt-4 px-4 text-xs font-extrabold tracking-wide text-faint">
            필기
          </p>
          {MENU_WRITTEN.map((m) => (
            <Item key={m.href} {...m} eager active={activeHref === m.href} />
          ))}
          <p className="mt-4 px-4 text-xs font-extrabold tracking-wide text-faint">
            실기
          </p>
          {MENU_PRACTICAL.map((m) => (
            <Item key={m.href} {...m} eager active={activeHref === m.href} />
          ))}
          <p className="mt-4 px-4 text-xs font-extrabold tracking-wide text-faint">
            암기 요약
          </p>
          <Item
            href="/summary/coding"
            label="코딩 요약본 PDF"
            icon={ICONS.fileCode}
            premium
            active={activeHref === "/summary/coding"}
          />
          <Item
            href="/summary/theory"
            label="이론 요약본 PDF"
            icon={ICONS.fileText}
            premium
            active={activeHref === "/summary/theory"}
          />
        </nav>
        <p className="mt-4 px-4 text-xs font-extrabold tracking-wide text-faint">
          공통
        </p>
        <nav className="mt-1 flex flex-col gap-1 pb-2">
          {MENU2.map((m) => (
            <Item key={m.href} {...m} active={activeHref === m.href} />
          ))}
          {MENU_EXAM_SWITCH.map((m) => (
            <Item key={m.href} {...m} active={activeHref === m.href} />
          ))}
        </nav>
        </>
        )}
        </div>
        <div className="shrink-0 border-t border-line pt-4">
          <Suspense
            fallback={
              <div className="animate-mochi-bounce flex justify-center py-1">
                <Mochi size={38} />
              </div>
            }
          >
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-line bg-white px-4 py-3 text-sm font-bold text-[#161a21] hover:bg-cream">
                  <GoogleIcon />
                  Google로 로그인
                </button>
              </SignInButton>
            </Show>
          </Suspense>
          <Suspense
            fallback={
              <div className="animate-mochi-bounce flex justify-center py-1">
                <Mochi size={30} />
              </div>
            }
          >
            <Show when="signed-in">
              <div className="flex items-center gap-3 px-2">
                <UserButton />
                <UserName />
              </div>
            </Show>
          </Suspense>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-bg/90 px-4 backdrop-blur md:hidden">
        <Link href={brand.home} prefetch={true} className="flex h-10 shrink-0 items-center gap-2 text-lg font-extrabold leading-none tracking-[-0.04em]">
          <Mochi size={32} />
          <span className="flex h-full items-center">찰떡<span className="text-gold">{brand.suffix}</span></span>
        </Link>
        <div className="flex-1" />
        <ThemeToggleCompact />
        <Suspense
            fallback={
              <div className="animate-mochi-bounce flex justify-center py-1">
                <Mochi size={30} />
              </div>
            }
          >
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="flex w-[132px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-sm font-bold whitespace-nowrap text-[#161a21]">
                <GoogleIcon size={16} />
                Google 로그인
              </button>
            </SignInButton>
          </Show>
        </Suspense>
        <Suspense
            fallback={
              <div className="animate-mochi-bounce flex justify-center py-1">
                <Mochi size={30} />
              </div>
            }
          >
          <Show when="signed-in">
            <div className="flex items-center gap-2">
              <UserName />
              <UserButton />
            </div>
          </Show>
        </Suspense>
      </header>
      <MobileNav />
    </>
  );
}

const MOBILE_MAIN = ["/", "/mock", "/past", "/weak", "/my"];
const MOBILE_MAIN_SANANGI = [
  "/sanangi",
  "/sanangi/mock",
  "/sanangi/practical-written",
  "/sanangi/practical-task",
];

function MobileNav() {
  const [examType] = useExamType();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const section = sectionOf(pathname);
  const all =
    section === "sanangi"
      ? [
          ...MENU_SANANGI_HOME,
          ...MENU_SANANGI_WRITTEN,
          ...MENU_SANANGI_PRACTICAL,
          ...MENU_SANANGI_COMMON,
        ]
      : section === "hub"
        ? MENU_HUB
        : [...MENU, ...MENU2, ...MENU_EXAM_SWITCH];
  const mainHrefs =
    section === "sanangi"
      ? MOBILE_MAIN_SANANGI
      : section === "hub"
        ? MENU_HUB.map((m) => m.href)
        : MOBILE_MAIN;
  const main = mainHrefs.map((href) => all.find((m) => m.href === href)!);
  const rest = all.filter((m) => !mainHrefs.includes(m.href));
  const activeHref = activeHrefOf(
    pathname,
    all.map((m) => m.href)
  );
  const restActive = rest.some((m) => m.href === activeHref);
  const itemCls = (active: boolean) =>
    `flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-bold ${
      active ? "bg-goldsoft text-gold" : "text-muted"
    }`;
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
        >
          <div
            className="animate-fade-up absolute inset-x-3 bottom-24 rounded-3xl border border-line bg-bg2 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-3 px-1 text-sm font-extrabold">더보기</p>

            <div className="grid grid-cols-3 gap-2">
              {rest.map((m) => {
                const active = m.href === activeHref;
                return (
                  <Link
                    key={m.href}
                    href={m.href}
                    prefetch={false}
                    onClick={() => setOpen(false)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-bold ${
                      active ? "bg-goldsoft text-gold" : "bg-card text-muted"
                    }`}
                  >
                    {"mochi" in m && m.mochi ? <Mochi size={21} /> : <Icon d={m.icon} />}
{m.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-bg2 px-2 py-2 md:hidden">
        {main.map((m) => {
          const active = m.href === activeHref;
          return (
            <Link
              key={m.href}
              href={m.href}
              prefetch={true}
              onClick={() => setOpen(false)}
              className={itemCls(active)}
            >
              {"mochi" in m && m.mochi ? <Mochi size={21} /> : <Icon d={m.icon} />}
              {m.label}
            </Link>
          );
        })}
        <button
          onClick={() => setOpen(!open)}
          className={`cursor-pointer ${itemCls(restActive || open)}`}
        >
          <Icon d="M4 6h16M4 12h16M4 18h16" />
          더보기
        </button>
      </nav>
    </>
  );
}
