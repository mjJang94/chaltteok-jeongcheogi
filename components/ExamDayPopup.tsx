"use client";

import { useEffect, useState } from "react";
import Mochi from "./Mochi";

// 실기 시험 당일 오후 1시부터 자정까지 수고 팝업
const EXAM_DAYS: Record<string, string> = {
  "2027-04-18": "2027년 1회 실기",
  "2027-07-10": "2027년 2회 실기",
  "2027-11-06": "2027년 3회 실기",
};

export default function ExamDayPopup() {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul" })
    );
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const found = EXAM_DAYS[key];
    if (!found) return;
    if (now.getHours() < 13) return;
    if (localStorage.getItem(`exam-popup-${key}`)) return;
    requestAnimationFrame(() => setLabel(found));
  }, []);

  if (!label) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="animate-fade-up w-full max-w-sm rounded-[28px] bg-card p-8 text-center shadow-2xl">
        <div className="flex justify-center">
          <Mochi size={110} mood="celebrate" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight">
          수험생 여러분,
          <br />
          고생하셨습니다
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {label} 시험을 마친 모든 분들, 정말 수고 많으셨어요.
          오늘은 푹 쉬세요. 찹쌀이가 합격에 찰싹 붙기를 응원해요.
        </p>
        <button
          onClick={() => {
            const now = new Date(
              new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul" })
            );
            const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
            localStorage.setItem(`exam-popup-${key}`, "1");
            setLabel(null);
          }}
          className="mt-6 w-full cursor-pointer rounded-2xl bg-gold py-4 font-extrabold text-white hover:bg-[#5b9bff]"
        >
          고마워요
        </button>
      </div>
    </div>
  );
}
