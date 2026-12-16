"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import Mochi from "./Mochi";
import { loadPending, clearPending } from "@/lib/pendingAttempts";

// 로그인 시 비로그인 풀이 기록을 계정에 연동하고 안내 팝업을 띄운다
export default function PendingSync() {
  const { isSignedIn, isLoaded } = useUser();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    const pending = loadPending();
    if (pending.length === 0) return;
    let cancelled = false;
    (async () => {
      let saved = 0;
      for (const p of pending) {
        try {
          const res = await fetch("/api/attempts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              questionId: p.questionId,
              examId: p.examId,
              picked: p.picked,
              answerText: p.answerText,
            }),
          });
          const data = await res.json().catch(() => null);
          if (data?.saved) saved++;
        } catch {}
      }
      if (!cancelled && saved > 0) {
        clearPending();
        setCount(saved);
        setTimeout(() => setCount(0), 6000);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn]);

  if (count === 0) return null;
  return (
    <div className="animate-fade-up fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-3xl border border-gold/40 bg-card p-4 shadow-2xl md:bottom-8">
      <Mochi size={44} mood="happy" />
      <div className="min-w-0">
        <b className="block tracking-tight">풀이 기록이 연동됐어요</b>
        <p className="text-sm text-muted">
          로그인 전에 푼 {count}문제가 이 계정 기록에 반영됐어요.
        </p>
      </div>
      <button
        onClick={() => setCount(0)}
        className="ml-auto shrink-0 cursor-pointer rounded-full bg-bg2 px-3 py-1.5 text-xs font-bold text-muted hover:text-ink"
      >
        닫기
      </button>
    </div>
  );
}
