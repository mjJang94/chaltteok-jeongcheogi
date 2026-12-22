import { auth, clerkClient } from "@clerk/nextjs/server";

// 관리자 허용 목록. 환경변수 ADMIN_EMAILS(쉼표 구분)로 받고,
// 미설정 시 운영자 기본 이메일만 허용한다.
export function adminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS;
  const list = (raw ?? "jangminjong94@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.length > 0 ? list : ["jangminjong94@gmail.com"];
}

// Clerk 백엔드 API 키가 서버 환경에 있는지 (값 자체는 노출하지 않는다)
export function hasClerkBackend(): boolean {
  const key = process.env.CLERK_SECRET_KEY;
  return typeof key === "string" && key.length > 20;
}

export type AdminUser = { userId: string; email: string };

// 서버에서 로그인 + 관리자 허용 목록을 검증한다.
// 비로그인·비관리자·조회 실패는 모두 null (데이터 노출 금지).
export async function getAdminUser(): Promise<AdminUser | null> {
  const { userId } = await auth();
  if (!userId) return null;
  if (!hasClerkBackend()) return null;
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const emails = user.emailAddresses.map((e) =>
      e.emailAddress.toLowerCase()
    );
    const allowed = adminEmails();
    const matched = emails.find((e) => allowed.includes(e));
    if (!matched) return null;
    return { userId, email: matched };
  } catch {
    return null;
  }
}
