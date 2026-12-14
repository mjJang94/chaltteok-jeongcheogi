import MochiLoading from "@/components/MochiLoading";

export default function Loading() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">내 기록</h1>
      <MochiLoading label="내 기록을 불러오고 있어요" />
    </section>
  );
}
