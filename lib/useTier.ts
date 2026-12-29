"use client";

import { useEffect, useState } from "react";
import { GATING_ENABLED, type Tier } from "@/lib/gating";

export type TierState = {
  gating: boolean;
  tier: Tier;
  signedIn: boolean;
  loaded: boolean;
};

let cache: Promise<Omit<TierState, "loaded">> | null = null;

function load(): Promise<Omit<TierState, "loaded">> {
  if (!cache) {
    cache = fetch("/api/entitlement")
      .then((r) => r.json())
      .then((d) => ({
        gating: !!d.gating,
        tier: (d.tier ?? "free") as Tier,
        signedIn: !!d.signedIn,
      }))
      .catch(() => ({ gating: GATING_ENABLED, tier: "free" as Tier, signedIn: false }));
  }
  return cache;
}

/**
 * 클라이언트 요금제 판정 훅.
 * 게이팅이 꺼져 있으면 네트워크 요청 없이 즉시 전부 열린 상태로 답한다.
 * 켜져 있으면(기본값) /api/entitlement를 한 번만 불러 캐시한다.
 * loaded가 false인 동안에는 잠금 화면을 그리지 말 것(깜빡임 방지).
 */
export function useTier(): TierState {
  const [state, setState] = useState<TierState>(() =>
    GATING_ENABLED
      ? { gating: true, tier: "free", signedIn: false, loaded: false }
      : { gating: false, tier: "premium", signedIn: false, loaded: true }
  );

  useEffect(() => {
    if (!GATING_ENABLED) return;
    let alive = true;
    load().then((d) => {
      if (alive) setState({ ...d, loaded: true });
    });
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
