import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { attempts } from "@/lib/db/schema";
import { QUESTIONS } from "@/lib/questions";

// 풀이 기록 저장. 정답 여부는 서버에서 문제 은행과 대조해 판정한다.
// 클라이언트가 보낸 correct 값을 신뢰하지 않는다.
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
  if (typeof questionId !== "string" || typeof picked !== "number") {
    return NextResponse.json({ saved: false, reason: "bad-request" }, { status: 400 });
  }

  const question = QUESTIONS.find((q) => q.id === questionId);
  if (!question) {
    return NextResponse.json({ saved: false, reason: "unknown-question" }, { status: 400 });
  }

  await db.insert(attempts).values({
    userId,
    questionId,
    subjectId: question.subjectId,
    unit: question.unit,
    picked,
    correct: picked === question.answer,
  });

  return NextResponse.json({ saved: true });
}
