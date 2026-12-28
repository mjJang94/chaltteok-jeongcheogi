"use client";

import { useEffect, useState } from "react";

// 오늘의 문제 알림: 브라우저 알림 권한 + 매일 시간 설정 (이 기기 기준)
export default function ReminderSetting() {
  const [time, setTime] = useState("08:00");
  const [enabled, setEnabled] = useState(false);
  const [permission, setPermission] = useState<string>("default");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("reminder") ?? "null");
      const permission = "Notification" in window ? Notification.permission : null;
      requestAnimationFrame(() => {
        if (saved) {
          setTime(saved.time);
          setEnabled(saved.enabled);
        }
        if (permission) setPermission(permission);
      });
    } catch {}
  }, []);

  async function toggle() {
    if (!enabled) {
      if ("Notification" in window && Notification.permission !== "granted") {
        const result = await Notification.requestPermission();
        setPermission(result);
        if (result !== "granted") return;
      }
      new Notification("찰떡정처기 알림이 켜졌어요", {
        body: `매일 ${time}에 오늘의 문제를 알려드릴게요.`,
        icon: "/icon-192.png",
      });
    }
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem("reminder", JSON.stringify({ time, enabled: next }));
    } catch {}
  }

  function changeTime(value: string) {
    setTime(value);
    try {
      localStorage.setItem(
        "reminder",
        JSON.stringify({ time: value, enabled })
      );
    } catch {}
  }

  return (
    <div className="mt-4 rounded-3xl border border-line bg-card p-6">
      <b className="text-lg">오늘의 문제 알림</b>
      <p className="mt-1 text-sm text-muted">
        매일 정한 시간에 오늘의 찰떡 문제를 알려드려요. 이 기기 브라우저
        기준이라, 홈 화면에 앱으로 추가하면 더 잘 도착해요.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          type="time"
          value={time}
          onChange={(e) => changeTime(e.target.value)}
          className="rounded-2xl border-[1.5px] border-line bg-bg2 px-4 py-3 font-bold text-ink outline-none focus:border-gold"
          aria-label="알림 시간"
        />
        <button
          onClick={toggle}
          className={`cursor-pointer rounded-2xl px-6 py-3 font-extrabold ${
            enabled
              ? "bg-card2 text-ink"
              : "bg-gold text-[#ffffff] hover:bg-[#5b9bff]"
          }`}
        >
          {enabled ? "알림 끄기" : "알림 켜기"}
        </button>
        {enabled && (
          <span className="text-sm font-bold text-leaf">
            매일 {time} 알림 켜짐
          </span>
        )}
        {permission === "denied" && (
          <span className="text-sm font-bold text-coral">
            브라우저에서 알림이 차단돼 있어요. 사이트 설정에서 허용해 주세요.
          </span>
        )}
      </div>
    </div>
  );
}
