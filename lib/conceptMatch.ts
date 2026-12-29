import { CONCEPTS, type Concept } from "./concepts";
import type { Question } from "./questions";

// 문제와 관련 있는 이론 개념을 찾는다.
// 단원이 겹치는 것만으로는 부족해서(예: DB 단원 개념이 수십 개),
// 개념 제목의 핵심 단어가 문제·해설에 실제로 등장할 때만 연결한다.
function titleTokens(title: string): string[] {
  return title
    .replace(/[()~·,:]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !["핵심", "기법", "비교", "구분", "유형"].includes(t));
}

export function relatedConcepts(question: Question, limit = 2): Concept[] {
  const haystack = `${question.question} ${question.explanation} ${question.options.join(" ")}`;
  const scored = CONCEPTS.map((concept) => {
    let score = 0;
    const unitIndex = concept.relatedUnits.indexOf(question.unit);
    if (unitIndex === 0) score += 3;
    else if (unitIndex > 0) score += 2;
    for (const token of titleTokens(concept.title)) {
      if (haystack.includes(token)) score += 2;
    }
    return { concept, score };
  })
    .filter((s) => s.score >= 5)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.concept);
}
