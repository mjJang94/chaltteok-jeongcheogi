import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { planStates } from "@/lib/db/schema";
import { UNITS } from "@/lib/units";
import { SANANGI } from "@/lib/exams/registry";

const EXAM_UNITS: Record<string, { id: string }[]> = {
  jeongcheogi: UNITS,
  sanangi: SANANGI.units,
};

function parseExamId(value: unknown): string | null {
  const examId = value ?? "jeongcheogi";
  return examId === "jeongcheogi" || examId === "sanangi" ? examId : null;
}

const STATUSES = ["todo", "doing", "review", "done"];

// 칸반 상태 조회
export async function GET(req: Request) {
  const { userId } = await auth();
  const examId = parseExamId(new URL(req.url).searchParams.get("examId"));
  if (!userId || !db || !examId) return NextResponse.json({ board: {} });
  const rows = await db
    .select()
    .from(planStates)
    .where(and(eq(planStates.userId, userId), eq(planStates.examId, examId)));
  const board: Record<string, string> = {};
  for (const r of rows) board[r.unitId] = r.status;
  return NextResponse.json({ board });
}

// 칸반 카드 이동 저장
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ saved: false, reason: "signed-out" });
  if (!db) return NextResponse.json({ saved: false, reason: "no-db" });

  const body = await req.json().catch(() => null);
  const unitId = body?.unitId;
  const status = body?.status;
  const examId = parseExamId(body?.examId);
  if (
    !examId ||
    typeof unitId !== "string" ||
    !EXAM_UNITS[examId].some((u) => u.id === unitId) ||
    !STATUSES.includes(status)
  ) {
    return NextResponse.json({ saved: false, reason: "bad-request" }, { status: 400 });
  }

  await db
    .insert(planStates)
    .values({ userId, examId, unitId, status, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: [planStates.userId, planStates.examId, planStates.unitId],
      set: { status, updatedAt: new Date() },
    });

  return NextResponse.json({ saved: true });
}
