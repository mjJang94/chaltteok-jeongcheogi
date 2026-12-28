"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ALL_QUESTIONS as QUESTIONS } from "@/lib/questions";
import ExamList from "@/components/ExamList";
import MochiLoading from "@/components/MochiLoading";
import EmptyState from "@/components/EmptyState";
import TierBadge from "@/components/TierBadge";

export default function BookmarksPage() {
  const [ids, setIds] = useState<string[] | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("bookmarks") ?? "[]");
      requestAnimationFrame(() => setIds(saved));
    } catch {
      requestAnimationFrame(() => setIds([]));
    }
  }, []);

  const questions = QUESTIONS.filter((q) => ids?.includes(q.id));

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
        <ExamList questions={questions} allowWriteMode setLabel="북마크" />
      )}
    </section>
  );
}
