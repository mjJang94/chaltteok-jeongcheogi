import Link from "next/link";
import TierBadge from "./TierBadge";
import { TIER_LABEL, type Tier } from "@/lib/gating";

// 게이팅이 켜졌을 때 잠긴 기능 대신 보여주는 안내.
// 막힌 이유와 풀리는 요금제를 정확히 표기하고 요금제 페이지로 연결한다.
export default function GateNotice({
  requiredTier,
  title,
  desc,
  signedIn = true,
}: {
  requiredTier: Exclude<Tier, "free">;
  title: string;
  desc: string;
  signedIn?: boolean;
}) {
  return (
    <div className="mt-6 rounded-3xl border border-line bg-card p-6 text-center sm:p-8">
      <p className="text-lg font-extrabold tracking-tight">
        {title}
        <TierBadge tier={requiredTier === "premium" ? "Premium" : "Starter"} />
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        {desc}
      </p>
      <p className="mt-3 text-sm font-semibold text-muted">
        {TIER_LABEL[requiredTier]} 패스부터 사용할 수 있어요.
        {!signedIn && " 먼저 로그인하면 기록이 계정에 쌓여요."}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link
          href="/pricing"
          className="rounded-2xl bg-gold px-5 py-3 text-sm font-extrabold text-white"
        >
          요금제 보기
        </Link>
        {!signedIn && (
          <Link
            href="/sign-in"
            className="rounded-2xl border-[1.5px] border-line px-5 py-3 text-sm font-extrabold"
          >
            로그인하기
          </Link>
        )}
      </div>
    </div>
  );
}
