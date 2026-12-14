import type { Question } from "./questions";

// 주관식 직접 입력 채점: 공백·대소문자·따옴표 차이는 무시하고 비교한다.
export function normalizeAnswer(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/["'`]/g, "")
    .replace(/[.,;]$/g, "");
}

// 정답으로 인정하는 추가 표기 (영문명, 약어, 흔한 변형)
const ALIASES: Record<string, string[]> = {
  q010: ["SRP", "단일책임의 원칙"],
  q505: ["싱글톤 패턴", "Singleton", "Singleton 패턴"],
  q506: ["3NF", "제3 정규형"],
  q511: ["로킹", "Locking", "락킹"],
  q512: ["유스케이스", "Use Case 다이어그램", "유즈케이스 다이어그램"],
  q515: ["블랙박스", "Black Box 테스트"],
  q516: ["형상관리", "SCM"],
  q517: ["AES 암호화"],
  q534: ["팩토리 메소드", "Factory Method"],
  q538: ["테스트 오라클 기법"],
  q541: ["삭제이상"],
  q543: ["리팩터링", "Refactoring"],
};

// 주관식으로 풀 수 있는 문제인지 (정답이 짧은 용어·출력 결과인 경우)
export function isWritable(q: Question): boolean {
  const ans = q.options[q.answer];
  return ans.length <= 40 && !ans.includes("→");
}

export function gradeWritten(q: Question, input: string): boolean {
  const mine = normalizeAnswer(input);
  if (!mine) return false;
  const accepted = [q.options[q.answer], ...(ALIASES[q.id] ?? [])];
  return accepted.some((a) => normalizeAnswer(a) === mine);
}
