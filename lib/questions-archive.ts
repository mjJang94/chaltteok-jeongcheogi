import type { Question } from "./questions";

// 교체로 문제은행에서 빠진 문제 보관소.
// 출제 풀에는 들어가지 않지만, 오답노트·북마크 같은 사용자 히스토리에서는 계속 보인다.
export const ARCHIVED_QUESTIONS: Question[] = [];
