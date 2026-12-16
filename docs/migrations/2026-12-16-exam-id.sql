-- 종목 분리 마이그레이션 (2026-12-16 준비, 아직 실행하지 않음)
--
-- 목적: 계정·정책은 공통으로 두고, 기록(attempts)·칸반(plan_states)·
--       오류 신고(reports)·이용권(entitlements)을 종목별로 분리한다.
-- 종목 값: 'jeongcheogi'(정보처리기사) / 'sanangi'(산업안전기사)
-- 기존 행은 전부 정처기 기록이므로 기본값 'jeongcheogi'로 채워진다.
--
-- 실행 방법: Supabase 대시보드 > SQL Editor에 이 파일 전체를 붙여넣고 실행.
-- 실행 후 코드 반영(lib/db/schema.ts에 examId 추가 + API 종목 필터)은
-- docs/migrations/README.md의 순서를 따른다. 코드 반영 전에 실행해도
-- 기존 앱 동작에는 영향이 없다(새 컬럼은 기본값으로 채워짐).

begin;

-- 1) 풀이 기록: 종목 컬럼 + 종목별 조회 인덱스
alter table attempts
  add column if not exists exam_id text not null default 'jeongcheogi';

create index if not exists attempts_user_exam_idx
  on attempts (user_id, exam_id);
create index if not exists attempts_user_exam_question_idx
  on attempts (user_id, exam_id, question_id);

-- 2) 칸반 상태: 종목 컬럼 + 기본키를 (사용자, 종목, 단원)으로 확장
--    단원 id가 종목 간 겹쳐도 서로 덮어쓰지 않게 한다.
alter table plan_states
  add column if not exists exam_id text not null default 'jeongcheogi';

alter table plan_states drop constraint if exists plan_states_pkey;
alter table plan_states
  add primary key (user_id, exam_id, unit_id);

-- 3) 오류 신고: 어느 종목 문제인지 구분
alter table reports
  add column if not exists exam_id text not null default 'jeongcheogi';

-- 4) 이용권: 종목별 구매·만료 관리 (결제 연동 시 사용, 지금은 테이블만 준비)
--    plan: 'starter' | 'premium', scope: 'written' | 'practical'
--    expires_at: 구매 회차 실기 시험일 23:59:59 (Asia/Seoul 기준 timestamptz)
create table if not exists entitlements (
  id serial primary key,
  user_id text not null,          -- Clerk user id
  exam_id text not null,          -- jeongcheogi | sanangi
  plan text not null,             -- starter | premium
  scope text not null,            -- written | practical
  round text,                     -- 구매 회차. 예: 2027년 1회
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists entitlements_user_exam_idx
  on entitlements (user_id, exam_id);

commit;

-- 확인 쿼리 (실행 후 따로 돌려서 확인)
-- select exam_id, count(*) from attempts group by exam_id;
-- select exam_id, count(*) from plan_states group by exam_id;
-- \d plan_states   -- 기본키가 (user_id, exam_id, unit_id)인지
