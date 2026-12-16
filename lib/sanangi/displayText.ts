// 산안기 채점 안내 문구를 사용자용으로 다듬는다.
// 원본 데이터의 내부 필드명·검증 메모·판정 코드는 화면에 노출하지 않는다.
const INTERNAL_SENTENCE =
  /검증한다|게시하지 않는다|이미지 제작 후|법령 원문 대조는 완료|별도 검증/;

export function toUserText(raw: string): string {
  const sentences = raw
    .split(/(?<=\.)\s+/)
    .filter((s) => s.trim() && !INTERNAL_SENTENCE.test(s));

  let text = sentences.join(" ");
  text = text
    // (out_of_pool_recognition 기준), (scoring_excluded_notice), (AMBIGUOUS) 등 내부 표기 제거
    .replace(/\s*\([^)]*[A-Za-z][A-Za-z0-9_]{2,}[^)]*\)/g, "")
    .replace(/[A-Za-z][A-Za-z0-9]*(_[A-Za-z0-9]+)+\s*/g, "")
    .replace(/CONFIRMED 위험요인만 채점하며/g, "사진에서 확인할 수 있는 위험요인만 채점하고")
    .replace(/유효 답안 풀/g, "유효 답안 예시")
    .replace(/풀에서/g, "예시 중에서")
    .replace(/풀 밖/g, "예시에 없는")
    .replace(/풀에 없어도/g, "예시에 없어도")
    .replace(/풀의/g, "예시의")
    // 딱딱한 서술체를 안내 문구 말투로
    .replace(/아니다(?=\.|$)/g, "아니에요")
    .replace(/않는다(?=\.|$)/g, "않아요")
    .replace(/이다(?=\.|$)/g, "이에요")
    .replace(/한다(?=\.|$)/g, "해요")
    .replace(/된다(?=\.|$)/g, "돼요")
    .replace(/했다(?=\.|$)/g, "했어요")
    .replace(/센다(?=\.|$)/g, "세어요")
    .replace(/\s{2,}/g, " ")
    .trim();
  return text;
}
