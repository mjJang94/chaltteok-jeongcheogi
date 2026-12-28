const BREAK_STARTERS = [
  "예를 들어",
  "함정",
  "오답",
  "반면",
  "반대로",
  "따라서",
  "즉,",
  "정리하면",
  "주의할 점",
  "결국",
];

function splitSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  const sentences: string[] = [];
  let start = 0;

  for (let i = 0; i < normalized.length; i += 1) {
    const char = normalized[i];
    if (!".!?".includes(char)) continue;

    const next = normalized[i + 1];
    const prev = normalized[i - 1];
    // 소수점(3.14)처럼 숫자 사이의 마침표는 문장 끝으로 보지 않는다.
    if (char === "." && /\d/.test(prev ?? "") && /\d/.test(next ?? "")) {
      continue;
    }
    if (next && next !== " ") continue;

    const sentence = normalized.slice(start, i + 1).trim();
    if (sentence) sentences.push(sentence);
    start = i + 1;
  }

  const rest = normalized.slice(start).trim();
  if (rest) sentences.push(rest);
  return sentences;
}

function toParagraphs(text: string): string[] {
  const paragraphs: string[] = [];
  let current: string[] = [];

  for (const sentence of splitSentences(text)) {
    const startsNewTopic = BREAK_STARTERS.some((starter) =>
      sentence.startsWith(starter),
    );
    if (current.length > 0 && (startsNewTopic || current.length >= 2)) {
      paragraphs.push(current.join(" "));
      current = [];
    }
    current.push(sentence);
  }
  if (current.length > 0) paragraphs.push(current.join(" "));
  return paragraphs;
}

export default function ExplanationText({ text }: { text: string }) {
  return (
    <span className="mt-1.5 block space-y-2.5">
      {toParagraphs(text).map((paragraph, index) => (
        <span key={index} className="block leading-relaxed">
          {paragraph}
        </span>
      ))}
    </span>
  );
}
