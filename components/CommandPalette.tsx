"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { QUESTIONS, type Question } from "@/lib/questions";
import { CONCEPTS } from "@/lib/concepts";

// ⌘K / Ctrl+K 커맨드 검색: 메뉴·개념·문제를 한 번에 찾는다.
// 모바일에서는 기존 사이드바의 문제 검색 진입을 그대로 쓴다.
const MENUS: { label: string; href: string; hint: string }[] = [
  { label: "홈", href: "/", hint: "메뉴" },
  { label: "필기 모의고사", href: "/mock", hint: "메뉴" },
  { label: "필기 CBT", href: "/mock/cbt", hint: "메뉴" },
  { label: "실기 모의고사", href: "/practical-mock", hint: "메뉴" },
  { label: "실기 기출", href: "/past", hint: "메뉴" },
  { label: "실기 이론", href: "/theory", hint: "메뉴" },
  { label: "실기 코딩", href: "/coding", hint: "메뉴" },
  { label: "공부 진행 상황", href: "/plan", hint: "메뉴" },
  { label: "실기 공부 커리큘럼", href: "/curriculum", hint: "메뉴" },
  { label: "문제 검색", href: "/search", hint: "메뉴" },
  { label: "약점 맞춤", href: "/weak", hint: "메뉴" },
  { label: "오답률 TOP", href: "/hardest", hint: "메뉴" },
  { label: "망각곡선 복습", href: "/review", hint: "메뉴" },
  { label: "실기 플래시카드", href: "/flashcards", hint: "메뉴" },
  { label: "암기 요약본", href: "/summary", hint: "메뉴" },
  { label: "내 기록", href: "/my", hint: "메뉴" },
  { label: "시험정보", href: "/info", hint: "메뉴" },
  { label: "사용 가이드", href: "/guide", hint: "메뉴" },
  { label: "요금제", href: "/pricing", hint: "메뉴" },
];

type Item = { key: string; label: string; hint: string; href: string };

function questionHref(q: Question): string {
  if (q.kind === "written") return `/mock/cbt?q=${q.id}#q-${q.id}`;
  if (q.round) return `/past/set?round=${encodeURIComponent(q.round)}#q-${q.id}`;
  if (q.code) return `/coding#q-${q.id}`;
  return `/theory#q-${q.id}`;
}

export default function CommandPalette() {
  const router = useRouter();
  const pathname = usePathname();
  // 이 검색은 정처기 메뉴·개념·문제 전용이다. 산안기·허브 화면에서는
  // 다른 종목 결과가 섞이지 않도록 열지 않는다.
  const disabled =
    pathname === "/hub" ||
    pathname === "/sanangi" ||
    (pathname ?? "").startsWith("/sanangi/");
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (disabled) return;
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setKeyword("");
        setActive(0);
        setOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const kw = keyword.trim().toLowerCase();
  const items = useMemo<Item[]>(() => {
    if (!kw) {
      return MENUS.slice(0, 8).map((m) => ({
        key: `menu-${m.href}`,
        label: m.label,
        hint: m.hint,
        href: m.href,
      }));
    }
    const menus = MENUS.filter((m) => m.label.toLowerCase().includes(kw)).map(
      (m) => ({ key: `menu-${m.href}`, label: m.label, hint: m.hint, href: m.href })
    );
    const concepts = CONCEPTS.filter(
      (c) =>
        c.title.toLowerCase().includes(kw) ||
        c.summary.toLowerCase().includes(kw) ||
        c.keyPoints.some((k) => k.toLowerCase().includes(kw))
    )
      .slice(0, 5)
      .map((c) => ({
        key: `concept-${c.slug}`,
        label: c.title,
        hint: `개념 · ${c.category}`,
        href: `/theory/concept/${c.slug}`,
      }));
    const questions = QUESTIONS.filter(
      (q) =>
        q.question.toLowerCase().includes(kw) ||
        q.unit.toLowerCase().includes(kw) ||
        q.options.some((o) => o.toLowerCase().includes(kw))
    )
      .slice(0, 8)
      .map((q) => ({
        key: `q-${q.id}`,
        label: q.question.replace(/\s+/g, " ").slice(0, 80),
        hint: `문제 · ${q.kind === "written" ? "필기" : "실기"} · ${q.unit}`,
        href: questionHref(q),
      }));
    return [...menus, ...concepts, ...questions];
  }, [kw]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-idx="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (disabled || !open) return null;

  function go(item: Item | undefined) {
    if (!item) return;
    setOpen(false);
    router.push(item.href);
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/50 px-4 pt-[10vh]"
      onClick={() => setOpen(false)}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="빠른 검색"
        className="w-full max-w-xl overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={keyword}
          onChange={(e) => { setKeyword(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            else if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(items.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(items[active]);
            }
          }}
          placeholder="메뉴, 개념, 문제를 검색하세요"
          className="w-full border-b border-line bg-card px-5 py-4 text-[16px] font-semibold text-ink outline-none placeholder:text-faint"
        />
        <div ref={listRef} className="max-h-[50vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm font-semibold text-muted">
              검색 결과가 없어요. 다른 키워드로 찾아보세요.
            </p>
          ) : (
            items.map((item, i) => (
              <button
                key={item.key}
                data-idx={i}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(item)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left ${
                  i === active ? "bg-goldsoft" : ""
                }`}
              >
                <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink">
                  {item.label}
                </span>
                <span className="shrink-0 rounded-full bg-bg2 px-2 py-0.5 text-[11px] font-extrabold text-muted">
                  {item.hint}
                </span>
              </button>
            ))
          )}
        </div>
        <p className="border-t border-line px-5 py-2.5 text-xs font-semibold text-faint">
          ↑↓ 이동 · Enter 열기 · Esc 닫기
        </p>
      </div>
    </div>
  );
}
