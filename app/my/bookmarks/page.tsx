"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ALL_QUESTIONS as QUESTIONS } from "@/lib/questions";
import ExamList from "@/components/ExamList";
import MochiLoading from "@/components/MochiLoading";
import EmptyState from "@/components/EmptyState";
import TierBadge from "@/components/TierBadge";
import GateNotice from "@/components/GateNotice";
import { useTier } from "@/lib/useTier";
import { canUse, FREE_LIMITS } from "@/lib/gating";

export default function BookmarksPage() {
  const { tier, loaded } = useTier();
  const [ids, setIds] = useState<string[] | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("bookmarks") ?? "[]");
      requestAnimationFrame(() => setIds(saved));
    } catch {
      requestAnimationFrame(() => setIds([]));
    }
  }, []);

  const allQuestions = QUESTIONS.filter((q) => ids?.includes(q.id));
  // 게이팅 켜짐 + Free: 최근 저장한 10개까지만 보여준다 (요금제 표와 동일).
  const limited = loaded && !canUse(tier, "bookmarksFull");
  const questions = limited
    ? allQuestions.slice(-FREE_LIMITS.recentItems)
    : allQuestions;

  return (
    <section className="py-10">
      <Link href="/my" className="text-sm font-bold text-muted hover:text-ink">
        내 기록으로 돌아가기
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">북마크<TierBadge tier="Starter" note="전체" /></h1>
      <p className="mb-6 mt-2 text-muted">
        헷갈려서 저장해둔 문제만 모아서 다시 풀어요. 문제 카드의 북마크
        버튼으로 추가하고 뺄 수 있어요.
      </p>
      {ids === null ? (
        <MochiLoading label="북마크 불러오는 중" />
      ) : questions.length === 0 ? (
        <EmptyState
          title="아직 북마크한 문제가 없어요"
          desc="문제를 풀다가 헷갈리면 북마크 버튼을 눌러보세요."
        />
      ) : (
        <>
          {limited && allQuestions.length > questions.length && (
            <div className="mb-6">
              <GateNotice
                requiredTier="starter"
                title={`북마크 전체 ${allQuestions.length}개`}
                desc={`Free에서는 최근 ${FREE_LIMITS.recentItems}개까지 보여줘요. Starter부터 북마크 전체를 모아 다시 풀 수 있어요.`}
              />
            </div>
          )}
          <ExamList questions={questions} allowWriteMode setLabel="북마크" />
        </>
      )}
    </section>
  );
}
