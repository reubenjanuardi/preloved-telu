// Umpan balik saat pindah tab di PWA: kerangka grid katalog selagi data server dimuat.
export default function Loading() {
  return (
    <div role="status" aria-label="Memuat" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
