export default function Mochi({ size = 190 }: { size?: number }) {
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
      <circle cx="38" cy="58" r="4.2" fill="#2a2118" />
      <circle cx="62" cy="58" r="4.2" fill="#2a2118" />
      <path
        d="M43 69 Q50 75 57 69"
        stroke="#2a2118"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="28" cy="68" rx="6.5" ry="4.2" fill="#f4b8a0" opacity=".85" />
      <ellipse cx="72" cy="68" rx="6.5" ry="4.2" fill="#f4b8a0" opacity=".85" />
      <circle cx="66" cy="34" r="2.4" fill="#e8c98f" />
      <circle cx="58" cy="27" r="2" fill="#e8c98f" />
      <circle cx="74" cy="42" r="1.8" fill="#e8c98f" />
    </svg>
  );
}
