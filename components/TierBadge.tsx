import { GATING_ENABLED } from "@/lib/gating";

// 요금제 제한 기능 배지.
// 게이팅 켜짐: "{요금제}부터" / 꺼짐(전부 공개): 체험기간 안내까지 표시.
export default function TierBadge({
  tier,
  note,
}: {
  tier: "Starter" | "Premium";
  note?: string;
}) {
  return (
    <span className="ml-2 inline-flex items-center whitespace-nowrap rounded-full bg-goldsoft px-2.5 py-1 align-middle text-[11px] font-extrabold leading-none text-gold">
      {GATING_ENABLED
        ? `${tier}부터${note ? ` ${note}` : ""}`
        : `체험기간 무료 공개 · 정식 오픈 후 ${tier}부터${note ? ` ${note}` : ""}`}
    </span>
  );
}
