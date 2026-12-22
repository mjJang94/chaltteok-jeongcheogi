export type MochiMood = "default" | "happy" | "sad" | "celebrate" | "sleep";

// 찹쌀이 캐릭터 (B 시안, 2026-12-22): 하얀 톤 둥근 몸통, 검은 외곽선, 분홍 볼
// 표정(mood)에 따라 눈·입이 바뀐다
export default function Mochi({
  size = 190,
  mood = "default",
}: {
  size?: number;
  mood?: MochiMood;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label="찹쌀이 캐릭터"
      className="block shrink-0"
    >
      {/* 몸통 중심(y 22~90, 중심 56)을 박스 중심 50에 맞춰 텍스트와 세로 정렬 */}
      <g transform="translate(0 -6)">
      <path
        d="M8 62 Q8 22 50 22 Q92 22 92 62 Q92 90 50 90 Q8 90 8 62"
        fill="#ffffff"
        stroke="#111111"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {mood === "celebrate" && (
        <>
          <path d="M10 14l1.6 3.8L15.4 19.4l-3.8 1.6L10 24.8l-1.6-3.8L4.6 19.4l3.8-1.6z" fill="#3b8bff" />
          <path d="M90 10l1.4 3.2 3.2 1.4-3.2 1.4L90 19.2l-1.4-3.2-3.2-1.4 3.2-1.4z" fill="#3b8bff" />
          <circle cx="94" cy="34" r="2" fill="#22c55e" />
          <circle cx="6" cy="40" r="2" fill="#ff7a6e" />
        </>
      )}
      {mood === "happy" || mood === "celebrate" ? (
        <>
          <path d="M30 56 Q36 49 42 56" stroke="#111111" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M58 56 Q64 49 70 56" stroke="#111111" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M42 66 Q50 75 58 66 Q50 69.5 42 66" fill="#111111" />
        </>
      ) : mood === "sad" ? (
        <>
          <circle cx="36" cy="56" r="3.2" fill="#111111" />
          <circle cx="64" cy="56" r="3.2" fill="#111111" />
          <path d="M31 48 L41 52" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
          <path d="M69 48 L59 52" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
          <path d="M43 73 Q50 67 57 73" stroke="#111111" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : mood === "sleep" ? (
        <>
          <path d="M30 56 Q36 60 42 56" stroke="#111111" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M58 56 Q64 60 70 56" stroke="#111111" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="69" r="2.8" fill="none" stroke="#111111" strokeWidth="3" />
          <text x="80" y="24" fontSize="13" fontWeight="800" fill="#b0b8c1">z</text>
          <text x="88" y="14" fontSize="10" fontWeight="800" fill="#8a94a3">z</text>
        </>
      ) : (
        <>
          <circle cx="36" cy="56" r="3.2" fill="#111111" />
          <circle cx="64" cy="56" r="3.2" fill="#111111" />
          <path d="M43 67 Q50 73 57 67" stroke="#111111" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="24" cy="67" rx="7" ry="4.5" fill="#ffc7d6" />
      <ellipse cx="76" cy="67" rx="7" ry="4.5" fill="#ffc7d6" />
      </g>
    </svg>
  );
}
