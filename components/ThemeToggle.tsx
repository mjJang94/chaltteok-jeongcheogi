"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function currentTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("chaltteok-theme", theme);
  } catch {
    // 저장 실패해도 현재 화면 전환은 유지한다
  }
  window.dispatchEvent(new CustomEvent("chaltteok-theme", { detail: theme }));
}

function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    requestAnimationFrame(() => setTheme(currentTheme()));
    const onChange = (e: Event) =>
      setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener("chaltteok-theme", onChange);
    return () => window.removeEventListener("chaltteok-theme", onChange);
  }, []);
  return [theme, applyTheme];
}

const SunIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const MoonIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

// 사이드바 브랜드 아래 라이트/다크 세그먼트 토글
export default function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const btn = (active: boolean) =>
    `flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[13px] font-extrabold transition ${
      active ? "bg-gold text-white" : "text-muted hover:text-ink"
    }`;
  return (
    <div
      className="mt-3 flex rounded-2xl border border-line bg-card p-1"
      role="group"
      aria-label="화면 테마"
    >
      <button
        type="button"
        className={btn(theme === "light")}
        aria-pressed={theme === "light"}
        onClick={() => setTheme("light")}
      >
        {SunIcon} 라이트
      </button>
      <button
        type="button"
        className={btn(theme === "dark")}
        aria-pressed={theme === "dark"}
        onClick={() => setTheme("dark")}
      >
        {MoonIcon} 다크
      </button>
    </div>
  );
}

// 모바일 상단바용 아이콘 토글
export function ThemeToggleCompact() {
  const [theme, setTheme] = useTheme();
  const next: Theme = theme === "light" ? "dark" : "light";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={next === "light" ? "라이트 테마로 전환" : "다크 테마로 전환"}
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-muted hover:text-ink"
    >
      {theme === "light" ? MoonIcon : SunIcon}
    </button>
  );
}
