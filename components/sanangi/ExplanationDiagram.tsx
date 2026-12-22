import type { SanangiQuestion } from "@/lib/sanangi/data";

// 해설 도식: 해설 이해에 필요한 경우에만 붙는 그림이다.
// 모바일에서 가로로 넘치지 않도록 너비를 컨테이너에 맞추고 비율을 유지한다.
export default function ExplanationDiagram({
  diagram,
}: {
  diagram: NonNullable<SanangiQuestion["explanationDiagram"]>;
}) {
  return (
    <figure className="mt-3 max-w-full overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={diagram.src}
        alt={diagram.alt}
        className="h-auto w-full max-w-full rounded-2xl border border-line"
      />
      {diagram.caption && (
        <figcaption className="mt-1.5 text-sm font-bold text-faint">
          {diagram.caption}
        </figcaption>
      )}
    </figure>
  );
}
