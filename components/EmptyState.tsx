import Mochi, { type MochiMood } from "./Mochi";

// 빈 상태: 찹쌀이와 함께 안내
export default function EmptyState({
  title,
  desc,
  mood = "sleep",
}: {
  title: string;
  desc?: string;
  mood?: MochiMood;
}) {
  return (
    <div className="animate-fade-up rounded-3xl border border-line bg-card p-8 text-center">
      <div className="flex justify-center">
        <Mochi size={110} mood={mood} />
      </div>
      <p className="mt-3 font-extrabold">{title}</p>
      {desc && <p className="mt-1.5 text-sm text-muted">{desc}</p>}
    </div>
  );
}
