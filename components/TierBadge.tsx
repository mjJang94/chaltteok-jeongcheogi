// 요금제 제한 기능 배지: 체험기간에는 무료 공개, 정식 오픈 후 해당 요금제부터 사용 가능
export default function TierBadge({
  tier,
  note,
}: {
  tier: "Starter" | "Premium";
  note?: string;
}) {
  return (
    <span className="ml-2 inline-block align-middle rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
      체험기간 무료 공개 · 정식 오픈 후 {tier}부터{note ? ` ${note}` : ""}
    </span>
  );
}
