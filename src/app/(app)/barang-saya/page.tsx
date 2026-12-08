import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { hapusBarang } from "@/app/actions";
import { ActionButton } from "@/components/action-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireMahasiswa } from "@/lib/auth";
import { rupiah, STATUS_BARANG, type Barang } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Barang Saya" };

export default async function BarangSaya() {
  const me = await requireMahasiswa();
  const supabase = await createClient();
  const { data } = await supabase.from("barang").select("*").eq("penjual_id", me.id).order("created_at", { ascending: false });
  const items = (data ?? []) as Barang[];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">Barang Saya</h1>
        <Link href="/jual" className={buttonVariants()}>Tambah Barang</Link>
      </div>
      {!items.length && <p className="text-muted-foreground">Kamu belum menjual barang. Tekan <b>Tambah Barang</b> untuk memasang barang pertamamu.</p>}
      <ul className="grid gap-3">
        {items.map((b) => (
          <li key={b.id} className="flex gap-3 rounded-xl border bg-card p-3">
            <Image src={b.foto_url} alt="" width={72} height={72} className="size-18 shrink-0 rounded-lg object-cover" />
            <div className="grid min-w-0 flex-1 content-start justify-items-start gap-1">
              <Link href={`/barang/${b.id}`} className="font-medium [overflow-wrap:anywhere] hover:underline">{b.nama}</Link>
              <p className="text-sm text-primary">{rupiah(b.harga)}</p>
              <Badge variant={b.status === "tersedia" ? "outline" : "secondary"}>{STATUS_BARANG[b.status]}</Badge>
            </div>
            {b.status === "tersedia" && (
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-start sm:gap-2">
                <Link href={`/barang-saya/${b.id}`} className={buttonVariants({ variant: "outline" })}>Ubah</Link>
                <ActionButton variant="destructive" confirm={`Hapus "${b.nama}"?`} action={hapusBarang.bind(null, b.id)}>Hapus</ActionButton>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
