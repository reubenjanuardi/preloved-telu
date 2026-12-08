import Link from "next/link";
import { BarangGrid } from "@/components/barang-card";
import { buttonVariants } from "@/components/ui/button";
import { KATEGORI, type Barang } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

const PER_HALAMAN = 20;

export default async function Beranda({ searchParams }: PageProps<"/">) {
  const hal = Math.max(1, Number((await searchParams).hal) || 1);
  const supabase = await createClient();
  const { data, count } = await supabase
    .from("barang")
    .select("*", { count: "estimated" })
    .eq("status", "tersedia")
    .order("created_at", { ascending: false })
    .range((hal - 1) * PER_HALAMAN, hal * PER_HALAMAN - 1);

  return (
    <div className="grid gap-4">
      <div className="-mx-4 flex gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none]">
        {KATEGORI.map((k) => (
          <Link key={k} href={`/cari?kategori=${encodeURIComponent(k)}`} className={buttonVariants({ variant: "outline", size: "sm" })}>{k}</Link>
        ))}
      </div>
      <h1 className="text-lg font-semibold">Barang terbaru</h1>
      <BarangGrid items={(data ?? []) as Barang[]} />
      <div className="flex justify-between">
        {hal > 1 ? <Link href={`/?hal=${hal - 1}`} className={buttonVariants({ variant: "outline" })}>Sebelumnya</Link> : <span />}
        {(count ?? 0) > hal * PER_HALAMAN && <Link href={`/?hal=${hal + 1}`} className={buttonVariants({ variant: "outline" })}>Berikutnya</Link>}
      </div>
    </div>
  );
}
