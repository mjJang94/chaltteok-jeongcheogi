"use client";

import { useEffect, useState } from "react";
import { EXAM, dday } from "@/lib/subjects";

export default function DdayCards() {
  const [values, setValues] = useState<{ written: number; practical: number } | null>(null);

  useEffect(() => {
    const next = {
      written: dday(EXAM.writtenStart),
      practical: dday(EXAM.practical),
    };
    requestAnimationFrame(() => setValues(next));
  }, []);

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 text-left">
      <div className="rounded-2xl border border-line bg-bg2 px-4 py-3.5">
        <span className="block text-xs font-bold text-faint">
          {EXAM.round} 필기
        </span>
        <b className="text-[21px] tracking-tight">
          {values ? `D-${values.written}` : "D-…"}
        </b>
        <small className="block text-xs text-muted">2월 12일 ~ 3월 2일 CBT</small>
      </div>
      <div className="rounded-2xl border border-line bg-bg2 px-4 py-3.5">
        <span className="block text-xs font-bold text-faint">
          {EXAM.round} 실기
        </span>
        <b className="text-[21px] tracking-tight">
          {values ? `D-${values.practical}` : "D-…"}
        </b>
        <small className="block text-xs text-muted">4월 18일 필답형</small>
      </div>
    </div>
  );
}
