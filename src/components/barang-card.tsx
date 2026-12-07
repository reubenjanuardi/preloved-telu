import Image from "next/image";
import Link from "next/link";
import { rupiah, type Barang } from "@/lib/data";

export function BarangCard({ b, priority }: { b: Barang; priority?: boolean }) {
  return (
    <Link href={`/barang/${b.id}`} className="group overflow-hidden rounded-xl border bg-card focus-visible:ring-3 focus-visible:ring-ring/50 outline-none">
      <div className="relative aspect-square bg-muted">
        <Image src={b.foto_url} alt={b.nama} fill sizes="(max-width: 640px) 50vw, 200px" className="object-cover" priority={priority} />
      </div>
      <div className="p-2.5">
        <p className="line-clamp-2 text-sm font-medium group-hover:underline">{b.nama}</p>
        <p className="mt-1 font-semibold text-primary">{rupiah(b.harga)}</p>
        <p className="text-xs text-muted-foreground">{b.kondisi}</p>
      </div>
    </Link>
  );
}

export function BarangGrid({ items }: { items: Barang[] }) {
  if (!items.length) return <p className="py-10 text-center text-muted-foreground">Belum ada barang.</p>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {items.map((b, i) => (
        <BarangCard key={b.id} b={b} priority={i < 4} />
      ))}
    </div>
  );
}
