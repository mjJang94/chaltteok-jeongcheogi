import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import { ALL_QUESTIONS as QUESTIONS } from "@/lib/questions";
import { SANANGI_WRITTEN } from "@/lib/sanangi/data";
import { gradeWritten } from "@/lib/grade";

// 풀이 기록 저장. 정답 여부는 서버에서 문제 은행과 대조해 판정한다.
// 클라이언트가 보낸 correct 값을 신뢰하지 않는다.
// 종목(examId)은 jeongcheogi(기본) | sanangi. 기록은 종목별로 분리 저장한다.
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ saved: false, reason: "signed-out" });
  }
  if (!db) {
    return NextResponse.json({ saved: false, reason: "no-db" });
  }

  const body = await req.json().catch(() => null);
  const questionId = body?.questionId;
  const picked = body?.picked;
  const answerText = body?.answerText;
  const examId = body?.examId ?? "jeongcheogi";
  if (
    typeof questionId !== "string" ||
    (examId !== "jeongcheogi" && examId !== "sanangi") ||
    (typeof picked !== "number" && typeof answerText !== "string")
  ) {
    return NextResponse.json({ saved: false, reason: "bad-request" }, { status: 400 });
  }

  if (examId === "sanangi") {
    // 산안기 필기 객관식. 주관식 채점은 아직 없다.
    const question = SANANGI_WRITTEN.find((q) => q.id === questionId);
    if (!question || typeof picked !== "number") {
      return NextResponse.json({ saved: false, reason: "unknown-question" }, { status: 400 });
    }
    await db.insert(attempts).values({
      userId,
      examId,
      questionId,
      subjectId: question.subjectId,
      unit: question.unit ?? question.subjectId,
      picked,
      correct: picked === question.answer,
    });
    return NextResponse.json({ saved: true });
  }

  const question = QUESTIONS.find((q) => q.id === questionId);
  if (!question) {
    return NextResponse.json({ saved: false, reason: "unknown-question" }, { status: 400 });
  }

  // 주관식 직접 입력은 서버에서 채점한다. picked에는 정답이면 정답 번호, 오답이면 -1을 남긴다.
  const isWritten = typeof answerText === "string";
  const correct = isWritten
    ? gradeWritten(question, answerText)
    : picked === question.answer;

  await db.insert(attempts).values({
    userId,
    examId,
    questionId,
    subjectId: question.subjectId,
    unit: question.unit,
    picked: isWritten ? (correct ? question.answer : -1) : picked,
    correct,
  });

  return NextResponse.json({ saved: true });
}
