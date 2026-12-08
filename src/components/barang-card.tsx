import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { rupiah, type Barang } from "@/lib/data";

export function BarangCard({ b, priority }: { b: Barang; priority?: boolean }) {
  return (
    <Link href={`/barang/${b.id}`} className="group min-w-0 overflow-hidden rounded-xl border bg-card outline-none transition-colors hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted">
      <div className="relative aspect-square bg-muted">
        <Image src={b.foto_url} alt={b.nama} fill sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 220px" className="object-cover" priority={priority} />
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
  if (!items.length)
    return (
      <div className="grid justify-items-center gap-3 py-10 text-center">
        <p className="text-muted-foreground">Belum ada barang tersedia di sini. Punya barang tidak terpakai? Pasang di katalog.</p>
        <Link href="/jual" className={buttonVariants({ variant: "outline" })}>Jual barang</Link>
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {items.map((b, i) => (
        <BarangCard key={b.id} b={b} priority={i < 4} />
      ))}
    </div>
  );
}
