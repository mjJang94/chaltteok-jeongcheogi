import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

// 사용자 풀이 기록. 오답노트·약점 분석·정답률의 원본 데이터.
export const attempts = pgTable(
  "attempts",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(), // Clerk user id
    examId: text("exam_id").notNull().default("jeongcheogi"),
    questionId: text("question_id").notNull(),
    subjectId: text("subject_id").notNull(),
    unit: text("unit").notNull(),
    picked: integer("picked").notNull(),
    correct: boolean("correct").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("attempts_user_idx").on(t.userId),
    index("attempts_user_exam_idx").on(t.userId, t.examId),
    index("attempts_user_exam_question_idx").on(t.userId, t.examId, t.questionId),
    index("attempts_user_question_idx").on(t.userId, t.questionId),
  ]
);

// 문제 오류 신고. 검수 파이프라인 입력.
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  examId: text("exam_id").notNull().default("jeongcheogi"),
  questionId: text("question_id").notNull(),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// 칸반 학습 플랜 상태. 사용자·종목·단원별 한 행.
import { primaryKey } from "drizzle-orm/pg-core";
export const planStates = pgTable(
  "plan_states",
  {
    userId: text("user_id").notNull(),
    examId: text("exam_id").notNull().default("jeongcheogi"),
    unitId: text("unit_id").notNull(),
    status: text("status").notNull(), // todo | doing | review | done
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.examId, t.unitId] })]
);

// 이용권. 종목별 구매·만료 관리 (결제 연동 시 사용).
export const entitlements = pgTable(
  "entitlements",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    examId: text("exam_id").notNull(),
    plan: text("plan").notNull(), // starter | premium
    scope: text("scope").notNull(), // written | practical
    round: text("round"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("entitlements_user_exam_idx").on(t.userId, t.examId)]
);
