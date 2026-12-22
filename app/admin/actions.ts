"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getAdminUser } from "@/lib/admin";
import { db } from "@/lib/db";
import { entitlements } from "@/lib/db/schema";

// 이용권 수동 부여. 결제 연동 전 쿠폰·체험 지급용.
// 서버 액션은 직접 호출될 수 있으므로 관리자 검증을 여기서 다시 한다.
export async function grantEntitlement(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin || !db) return;

  const userId = String(formData.get("userId") ?? "").trim();
  const examId = String(formData.get("examId") ?? "");
  const plan = String(formData.get("plan") ?? "");
  const scope = String(formData.get("scope") ?? "");
  const expiresDate = String(formData.get("expiresAt") ?? "");

  if (!userId || userId.length > 128) return;
  if (examId !== "jeongcheogi" && examId !== "sanangi") return;
  if (plan !== "starter" && plan !== "premium") return;
  if (scope !== "written" && scope !== "practical" && scope !== "both")
    return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiresDate)) return;
  const expiresAt = new Date(`${expiresDate}T23:59:59+09:00`);
  if (Number.isNaN(expiresAt.getTime())) return;

  const scopes = scope === "both" ? ["written", "practical"] : [scope];
  await db.insert(entitlements).values(
    scopes.map((s) => ({
      userId,
      examId,
      plan,
      scope: s,
      expiresAt,
    }))
  );
  revalidatePath("/admin");
}

// 이용권 회수 (행 삭제)
export async function revokeEntitlement(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin || !db) return;
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  await db.delete(entitlements).where(eq(entitlements.id, id));
  revalidatePath("/admin");
}
