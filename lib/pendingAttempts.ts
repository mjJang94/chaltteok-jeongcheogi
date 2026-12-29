import { ALL_QUESTIONS } from "./questions";
import { gradeWritten } from "./grade";
import { relatedConcepts } from "./conceptMatch";
import { logStudyAttempt } from "./studyLog";

// 비로그인 풀이 기록 보관: 로그인하면 계정 기록으로 연동한다
export type PendingAttempt = {
  questionId: string;
  examId?: string;
  picked?: number;
  answerText?: string;
  at: number;
};

const KEY = "pending-attempts";

export function loadPending(): PendingAttempt[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function savePending(list: PendingAttempt[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(-200)));
}

export function clearPending() {
  localStorage.removeItem(KEY);
}

// 풀이 기록 전송. 비로그인이면 브라우저에 보관해 둔다.
export function recordAttempt(payload: Omit<PendingAttempt, "at">) {
  // 습관 장치·오답 개념 카드용 기기 로그 (정처기만)
  if ((payload.examId ?? "jeongcheogi") === "jeongcheogi") {
    const q = ALL_QUESTIONS.find((x) => x.id === payload.questionId);
    if (q) {
      const correct =
        typeof payload.answerText === "string"
          ? gradeWritten(q, payload.answerText)
          : payload.picked === q.answer;
      logStudyAttempt(
        q.id,
        correct,
        correct ? [] : relatedConcepts(q).map((c) => c.slug)
      );
    }
  }
  fetch("/api/attempts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then((r) => r.json())
    .then((data) => {
      if (!data?.saved && data?.reason === "signed-out") {
        const list = loadPending().filter(
          (p) =>
            p.questionId !== payload.questionId ||
            (p.examId ?? "jeongcheogi") !== (payload.examId ?? "jeongcheogi")
        );
        list.push({ ...payload, at: Date.now() });
        savePending(list);
      }
    })
    .catch(() => {});
}
