import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { planStates } from "@/lib/db/schema";
import { UNITS } from "@/lib/units";

const STATUSES = ["todo", "doing", "review", "done"];

// 칸반 상태 조회
export async function GET() {
  const { userId } = await auth();
  if (!userId || !db) return NextResponse.json({ board: {} });
  const rows = await db
    .select()
    .from(planStates)
    .where(eq(planStates.userId, userId));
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
  if (
    typeof unitId !== "string" ||
    !UNITS.some((u) => u.id === unitId) ||
    !STATUSES.includes(status)
  ) {
    return NextResponse.json({ saved: false, reason: "bad-request" }, { status: 400 });
  }

  await db
    .insert(planStates)
    .values({ userId, unitId, status, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: [planStates.userId, planStates.unitId],
      set: { status, updatedAt: new Date() },
    });

  return NextResponse.json({ saved: true });
}
