"use client";

import { useEffect } from "react";

// 알림 시간 체크: 설정한 시간이 되면 오늘의 문제 알림을 보낸다 (하루 1회)
export default function ReminderChecker() {
  useEffect(() => {
    function check() {
      try {
        const saved = JSON.parse(localStorage.getItem("reminder") ?? "null");
        if (!saved?.enabled || !("Notification" in window)) return;
        if (Notification.permission !== "granted") return;
        const now = new Date();
        const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(
          now.getMinutes()
        ).padStart(2, "0")}`;
        const today = now.toISOString().slice(0, 10);
        if (hhmm >= saved.time && localStorage.getItem("reminder-sent") !== today) {
          localStorage.setItem("reminder-sent", today);
          new Notification("오늘의 찰떡 문제가 도착했어요", {
            body: "10문제만 풀고 합격에 찰싹 붙어요.",
            icon: "/icon-192.png",
          });
        }
      } catch {}
    }
    check();
    const t = setInterval(check, 60000);
    return () => clearInterval(t);
  }, []);
  return null;
}
