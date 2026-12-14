export default function Loading() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">내 기록</h1>
      <div className="mt-6 grid animate-pulse gap-3.5 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 rounded-3xl border border-line bg-card" />
        ))}
      </div>
      <div className="mt-4 h-24 animate-pulse rounded-3xl border border-line bg-card" />
    </section>
  );
}
