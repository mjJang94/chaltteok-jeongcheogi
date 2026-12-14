import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { reports } from "@/lib/db/schema";
import { QUESTIONS } from "@/lib/questions";

// 문제 오류 신고 접수. 로그인 없이도 신고할 수 있다.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const questionId = body?.questionId;
  const reason = body?.reason;
  if (
    typeof questionId !== "string" ||
    typeof reason !== "string" ||
    reason.length === 0 ||
    reason.length > 200
  ) {
    return NextResponse.json({ saved: false }, { status: 400 });
  }
  if (!QUESTIONS.some((q) => q.id === questionId)) {
    return NextResponse.json({ saved: false }, { status: 400 });
  }
  if (!db) {
    return NextResponse.json({ saved: false, reason: "no-db" });
  }
  const { userId } = await auth();
  await db.insert(reports).values({ userId, questionId, reason });
  return NextResponse.json({ saved: true });
}
