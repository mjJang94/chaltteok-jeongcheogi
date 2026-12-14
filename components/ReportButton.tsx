"use client";

import { useState } from "react";

const REASONS = [
  "정답이 틀린 것 같아요",
  "해설이 이상해요",
  "문제·선지가 이상해요",
  "기타",
];

// 문제 오류 신고 버튼. 사유를 골라 바로 전송한다.
export default function ReportButton({ questionId }: { questionId: string }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  async function send(reason: string) {
    setSent(true);
    setOpen(false);
    await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, reason }),
    }).catch(() => {});
  }

  if (sent) {
    return (
      <p className="mt-3 text-[13px] font-semibold text-leaf">
        신고가 접수됐어요. 확인하고 고칠게요, 고마워요!
      </p>
    );
  }

  return (
    <div className="mt-3">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="cursor-pointer text-[13px] font-semibold text-faint underline-offset-2 hover:text-coral hover:underline"
        >
          이 문제에 오류가 있나요?
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-bold text-muted">신고 사유</span>
          {REASONS.map((r) => (
            <button
              key={r}
              onClick={() => send(r)}
              className="cursor-pointer rounded-full border border-line bg-bg2 px-3 py-1.5 text-[13px] font-semibold text-muted hover:border-coral hover:text-coral"
            >
              {r}
            </button>
          ))}
          <button
            onClick={() => setOpen(false)}
            className="cursor-pointer text-[13px] font-semibold text-faint hover:text-ink"
          >
            취소
          </button>
        </div>
      )}
    </div>
  );
}
