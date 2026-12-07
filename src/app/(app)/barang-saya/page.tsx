import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { hapusBarang } from "@/app/actions";
import { ActionButton } from "@/components/action-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireMahasiswa } from "@/lib/auth";
import { rupiah, type Barang } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Barang Saya" };

export default async function BarangSaya() {
  const me = await requireMahasiswa();
  const supabase = await createClient();
  const { data } = await supabase.from("barang").select("*").eq("penjual_id", me.id).order("created_at", { ascending: false });
  const items = (data ?? []) as Barang[];

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Barang Saya</h1>
        <Link href="/jual" className={buttonVariants()}>Tambah Barang</Link>
      </div>
      {!items.length && <p className="text-muted-foreground">Kamu belum menjual barang.</p>}
      <ul className="grid gap-3">
        {items.map((b) => (
          <li key={b.id} className="flex gap-3 rounded-xl border bg-card p-3">
            <Image src={b.foto_url} alt="" width={72} height={72} className="size-18 rounded-lg object-cover" />
            <div className="flex-1">
              <Link href={`/barang/${b.id}`} className="font-medium hover:underline">{b.nama}</Link>
              <p className="text-sm text-primary">{rupiah(b.harga)}</p>
              <Badge variant="outline" className="capitalize">{b.status}</Badge>
            </div>
            {b.status === "tersedia" && (
              <div className="flex flex-col gap-2">
                <Link href={`/barang-saya/${b.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>Ubah</Link>
                <ActionButton variant="destructive" size="sm" confirm={`Hapus "${b.nama}"?`} action={hapusBarang.bind(null, b.id)}>Hapus</ActionButton>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
