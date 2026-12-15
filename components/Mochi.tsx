export type MochiMood = "default" | "happy" | "sad" | "celebrate" | "sleep";

// 찹쌀이 캐릭터: 표정(mood)에 따라 눈·입이 바뀐다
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
    >
      <ellipse cx="50" cy="58" rx="41" ry="35" fill="#fff6e9" />
      <ellipse cx="50" cy="31" rx="27" ry="15" fill="#fff6e9" />
      {mood === "celebrate" && (
        <>
          <path d="M14 22l1.8 4.2L20 28l-4.2 1.8L14 34l-1.8-4.2L8 28l4.2-1.8z" fill="#3b8bff" />
          <path d="M86 16l1.5 3.5L91 21l-3.5 1.5L86 26l-1.5-3.5L81 21l3.5-1.5z" fill="#3b8bff" />
          <circle cx="90" cy="40" r="2.2" fill="#8fce6e" />
          <circle cx="10" cy="46" r="2.2" fill="#ff7a6e" />
        </>
      )}
      {mood === "happy" || mood === "celebrate" ? (
        <>
          <path d="M32 60 Q38 52 44 60" stroke="#232830" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M56 60 Q62 52 68 60" stroke="#232830" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M42 68 Q50 78 58 68 Q50 72 42 68" fill="#232830" />
        </>
      ) : mood === "sad" ? (
        <>
          <circle cx="38" cy="59" r="4.2" fill="#232830" />
          <circle cx="62" cy="59" r="4.2" fill="#232830" />
          <path d="M33 50 L43 54" stroke="#232830" strokeWidth="3" strokeLinecap="round" />
          <path d="M67 50 L57 54" stroke="#232830" strokeWidth="3" strokeLinecap="round" />
          <path d="M43 74 Q50 68 57 74" stroke="#232830" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : mood === "sleep" ? (
        <>
          <path d="M32 58 Q38 62 44 58" stroke="#232830" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M56 58 Q62 62 68 58" stroke="#232830" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="71" r="3" fill="none" stroke="#232830" strokeWidth="3" />
          <text x="76" y="30" fontSize="13" fontWeight="800" fill="#b0b8c1">z</text>
          <text x="84" y="20" fontSize="10" fontWeight="800" fill="#8a7d68">z</text>
        </>
      ) : (
        <>
          <circle cx="38" cy="58" r="4.2" fill="#232830" />
          <circle cx="62" cy="58" r="4.2" fill="#232830" />
          <path d="M43 69 Q50 75 57 69" stroke="#232830" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="28" cy="68" rx="6.5" ry="4.2" fill="#f4b8a0" opacity=".85" />
      <ellipse cx="72" cy="68" rx="6.5" ry="4.2" fill="#f4b8a0" opacity=".85" />
      <circle cx="66" cy="34" r="2.4" fill="#e8c98f" />
      <circle cx="58" cy="27" r="2" fill="#e8c98f" />
      <circle cx="74" cy="42" r="1.8" fill="#e8c98f" />
    </svg>
  );
}
