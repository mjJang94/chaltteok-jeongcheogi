import Mochi from "./Mochi";

// 찹쌀이가 통통 튀는 로딩 화면 (텍스트 대신 캐릭터 애니메이션 + 프로그레스 바)
export default function MochiLoading({
  label = "찹쌀이가 준비하고 있어요",
}: {
  label?: string;
}) {
  return (
    <div
      className="flex flex-col items-center py-16"
      role="status"
      aria-label={label}
    >
      <div className="animate-mochi-bounce">
        <Mochi size={110} />
      </div>
      <div className="animate-mochi-shadow -mt-3 h-3 w-20 rounded-full bg-black" />
      <div className="mt-7 h-2 w-44 overflow-hidden rounded-full bg-card2">
        <div className="animate-mochi-bar h-full w-1/3 rounded-full bg-gold" />
      </div>
      <p className="mt-4 text-sm font-bold text-muted">{label}</p>
    </div>
  );
}
