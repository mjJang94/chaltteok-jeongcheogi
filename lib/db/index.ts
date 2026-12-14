import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// DATABASE_URL이 없으면 null을 반환한다. 기록 저장만 비활성화되고
// 문제 풀이 자체는 계속 동작한다.
const url = process.env.DATABASE_URL;

export const db = url
  ? drizzle(new Pool({ connectionString: url, max: 3 }), { schema })
  : null;
