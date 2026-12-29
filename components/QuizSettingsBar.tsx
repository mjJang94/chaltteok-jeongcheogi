"use client";

import { useQuizSettings } from "@/lib/quizSettings";

function Toggle({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex cursor-pointer items-center gap-2 rounded-full bg-bg2 py-1.5 pl-3 pr-1.5 text-[13px] font-bold text-muted transition hover:text-ink"
    >
      {label}
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${
          on ? "bg-gold" : "bg-card2"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            on ? "left-[18px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

// 풀이 설정 토글 모음. 설정은 브라우저에 저장돼 다음에도 유지된다.
export default function QuizSettingsBar() {
  const [settings, update] = useQuizSettings();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-extrabold text-faint">풀이 설정</span>
      <Toggle
        label="난이도 숨기기"
        on={settings.hideDifficulty}
        onChange={(on) => update({ hideDifficulty: on })}
      />
      <Toggle
        label="보기 숨기기"
        on={settings.hideOptions}
        onChange={(on) => update({ hideOptions: on })}
      />
      <Toggle
        label="정답 보기 전 확인"
        on={settings.confirmReveal}
        onChange={(on) => update({ confirmReveal: on })}
      />
    </div>
  );
}
