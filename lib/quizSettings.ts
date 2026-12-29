"use client";

import { useEffect, useState } from "react";

// 풀이 화면 개인 설정. 브라우저에 저장되고 모든 풀이 화면에 같이 적용된다.
export type QuizSettings = {
  hideDifficulty: boolean; // 난이도 표시 숨기기
  confirmReveal: boolean; // 정답 먼저 보기 전에 한 번 확인하기
  hideOptions: boolean; // 보기 숨기기: 먼저 답을 떠올린 뒤 보기를 공개
};

const KEY = "quiz-settings";
const EVENT = "quiz-settings-changed";
const DEFAULTS: QuizSettings = { hideDifficulty: false, confirmReveal: true, hideOptions: false };

function load(): QuizSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULTS;
}

export function useQuizSettings(): [QuizSettings, (patch: Partial<QuizSettings>) => void] {
  const [settings, setSettings] = useState<QuizSettings>(DEFAULTS);

  useEffect(() => {
    const sync = () => setSettings(load());
    const raf = requestAnimationFrame(sync);
    window.addEventListener(EVENT, sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener(EVENT, sync);
    };
  }, []);

  function update(patch: Partial<QuizSettings>) {
    const next = { ...load(), ...patch };
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    setSettings(next);
    window.dispatchEvent(new Event(EVENT));
  }

  return [settings, update];
}
