import type { Question } from "@/lib/questions";

// 해설 도식: 동작 과정·상태 변화를 그림으로 보여줄 때만 붙는다 (장식용 금지).
export default function ExplanationImage({
  image,
}: {
  image: NonNullable<Question["explanationImage"]>;
}) {
  return (
    <figure className="mt-3">
      {/* 정적 SVG 도식이라 next/image 최적화가 필요 없고, 원본 비율 그대로 보여준다 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        alt={image.alt}
        className="h-auto max-w-full rounded-2xl border border-line"
        loading="lazy"
      />
      {image.caption && (
        <figcaption className="mt-1.5 text-[13px] text-faint">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
}
