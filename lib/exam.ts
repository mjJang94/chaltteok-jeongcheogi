"use client";

import { useEffect, useState } from "react";

// 종목: 정보처리기사(gisa) / 정보처리산업기사(sangi)
export type ExamType = "gisa" | "sangi";

const KEY = "exam-type";
const EVENT = "exam-type-change";

export function useExamType(): [ExamType, (t: ExamType) => void] {
  const [type, setType] = useState<ExamType>("gisa");
  useEffect(() => {
    const read = () => {
      const v = localStorage.getItem(KEY);
      if (v === "sangi" || v === "gisa") setType(v);
    };
    read();
    window.addEventListener(EVENT, read);
    return () => window.removeEventListener(EVENT, read);
  }, []);
  const update = (t: ExamType) => {
    localStorage.setItem(KEY, t);
    setType(t);
    window.dispatchEvent(new Event(EVENT));
  };
  return [type, update];
}

export const EXAM_LABEL: Record<ExamType, string> = {
  gisa: "정보처리기사",
  sangi: "정보처리산업기사",
};

// 산업기사 필기 3과목 ↔ 기사 과목 매핑
export const SANGI_SUBJECTS = [
  {
    id: "san-base",
    no: "1과목",
    name: "정보시스템 기반 기술",
    from: ["sw-dev", "system-mgmt"],
  },
  {
    id: "san-prog",
    no: "2과목",
    name: "프로그래밍 언어 활용",
    from: ["programming"],
  },
  {
    id: "san-db",
    no: "3과목",
    name: "데이터베이스 활용",
    from: ["db"],
  },
];

// 산업기사 난이도: 어려움 문제 제외
export const sangiDifficulty = (difficulty: string) => difficulty !== "어려움";
