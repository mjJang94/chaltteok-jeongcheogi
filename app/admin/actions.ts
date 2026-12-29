"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clerkClient } from "@clerk/nextjs/server";
import { and, desc, eq, gt, inArray } from "drizzle-orm";
import { getAdminUser, hasClerkBackend } from "@/lib/admin";
import { db } from "@/lib/db";
import { entitlements, reports } from "@/lib/db/schema";

// 동작 결과를 화면에 알리기 위해, 돌아갈 주소에 짧은 결과 표시를 붙인다.
// 페이징·검색 상태(back)는 허용된 항목만 골라 그대로 이어 붙인다.
const BACK_KEYS = ["members", "q", "ent", "eq", "rep"] as const;

function backToAdmin(formData: FormData, msg: string, anchor: string): never {
  const raw = String(formData.get("back") ?? "");
  const incoming = new URLSearchParams(raw);
  const params = new URLSearchParams();
  for (const key of BACK_KEYS) {
    const value = incoming.get(key);
    if (value) params.set(key, value.slice(0, 100));
  }
  params.set("msg", msg);
  redirect(`/admin?${params.toString()}#${anchor}`);
}

// 이메일로 가입한 회원을 정확히 찾는다. 못 찾으면 null, 조회 자체가
// 실패하면 "error"를 돌려 화면에서 사유를 구분해 보여준다.
async function findUserIdByEmail(
  email: string
): Promise<string | null | "error"> {
  if (!hasClerkBackend()) return "error";
  try {
    const client = await clerkClient();
    const { data } = await client.users.getUserList({
      emailAddress: [email],
      limit: 10,
    });
    const target = email.toLowerCase();
    const matched = data.find((u) =>
      u.emailAddresses.some(
        (e) => e.emailAddress.toLowerCase() === target
      )
    );
    return matched?.id ?? null;
  } catch {
    return "error";
  }
}

// 이용권 수동 부여. 결제 연동 전 쿠폰·체험 지급용.
// 회원 이메일 또는 회원 번호(user_...) 둘 다 받는다.
// 서버 액션은 직접 호출될 수 있으므로 관리자 검증을 여기서 다시 한다.
export async function grantEntitlement(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin");
  if (!db) backToAdmin(formData, "grant-nodb", "entitlements");

  const target = String(formData.get("target") ?? "").trim();
  const examId = String(formData.get("examId") ?? "");
  const plan = String(formData.get("plan") ?? "");
  const scope = String(formData.get("scope") ?? "");
  const expiresDate = String(formData.get("expiresAt") ?? "");

  if (
    !target ||
    target.length > 254 ||
    (examId !== "jeongcheogi" && examId !== "sanangi") ||
    (plan !== "starter" && plan !== "premium") ||
    (scope !== "written" && scope !== "practical" && scope !== "both") ||
    !/^\d{4}-\d{2}-\d{2}$/.test(expiresDate)
  ) {
    backToAdmin(formData, "grant-invalid", "entitlements");
  }
  const expiresAt = new Date(`${expiresDate}T23:59:59+09:00`);
  if (Number.isNaN(expiresAt.getTime())) {
    backToAdmin(formData, "grant-invalid", "entitlements");
  }

  let userId: string;
  if (target.includes("@")) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
      backToAdmin(formData, "grant-invalid", "entitlements");
    }
    const found = await findUserIdByEmail(target);
    if (found === "error") {
      backToAdmin(formData, "grant-lookup-failed", "entitlements");
    }
    if (found === null) {
      backToAdmin(formData, "grant-not-found", "entitlements");
    }
    userId = found;
  } else if (target.startsWith("user_") && target.length <= 128) {
    userId = target;
  } else {
    backToAdmin(formData, "grant-invalid", "entitlements");
  }

  const scopes = scope === "both" ? ["written", "practical"] : [scope];
  const now = new Date();
  let updated = false;

  // 같은 회원·종목·범위의 미만료 이용권이 이미 있으면 새 행을 만들지 않고
  // 만료일은 더 늦은 날짜로, 요금제는 새 값으로 갱신한다.
  await db.transaction(async (tx) => {
    for (const s of scopes) {
      const existing = await tx
        .select()
        .from(entitlements)
        .where(
          and(
            eq(entitlements.userId, userId),
            eq(entitlements.examId, examId),
            eq(entitlements.scope, s),
            gt(entitlements.expiresAt, now)
          )
        )
        .orderBy(desc(entitlements.expiresAt));
      if (existing.length === 0) {
        await tx.insert(entitlements).values({
          userId,
          examId,
          plan,
          scope: s,
          expiresAt,
        });
      } else {
        updated = true;
        const [keep, ...duplicates] = existing;
        await tx
          .update(entitlements)
          .set({
            plan,
            expiresAt:
              keep.expiresAt > expiresAt ? keep.expiresAt : expiresAt,
          })
          .where(eq(entitlements.id, keep.id));
        if (duplicates.length > 0) {
          await tx.delete(entitlements).where(
            inArray(
              entitlements.id,
              duplicates.map((d) => d.id)
            )
          );
        }
      }
    }
  });

  revalidatePath("/admin");
  backToAdmin(
    formData,
    updated ? "grant-updated" : "grant-ok",
    "entitlements"
  );
}

// 이용권 회수 (행 삭제)
export async function revokeEntitlement(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin");
  if (!db) backToAdmin(formData, "grant-nodb", "entitlements");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    backToAdmin(formData, "grant-invalid", "entitlements");
  }
  await db.delete(entitlements).where(eq(entitlements.id, id));
  revalidatePath("/admin");
  backToAdmin(formData, "revoke-ok", "entitlements");
}

// 오류 신고 처리 완료 (행 삭제)
export async function deleteReport(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin");
  if (!db) backToAdmin(formData, "report-nodb", "reports");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    backToAdmin(formData, "report-invalid", "reports");
  }
  await db.delete(reports).where(eq(reports.id, id));
  revalidatePath("/admin");
  backToAdmin(formData, "report-done", "reports");
}

// 어드민 자기 계정 티어 전환. 각 티어 화면을 테스트하기 위한 것으로,
// 쿠키에 저장되고 어드민 계정일 때만 적용된다(lib/entitlement.ts).
// value: bypass(우회, 쿠키 삭제) | free | starter | premium
export async function setAdminTierOverride(formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin");
  const value = String(formData.get("tier") ?? "");
  const { cookies } = await import("next/headers");
  const { ADMIN_TIER_COOKIE } = await import("@/lib/entitlement");
  const store = await cookies();
  if (value === "free" || value === "starter" || value === "premium") {
    store.set(ADMIN_TIER_COOKIE, value, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  } else {
    store.delete(ADMIN_TIER_COOKIE);
  }
  revalidatePath("/admin");
  backToAdmin(formData, "tier-ok", "my-tier");
}
