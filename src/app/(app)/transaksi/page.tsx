import type { Metadata } from "next";
import Link from "next/link";
import { batalkanTransaksi, beriRating, konfirmasiTransaksi, terimaTransaksi } from "@/app/actions";
import { ActionButton } from "@/components/action-button";
import { RatingForm } from "./rating-form";
import { Badge } from "@/components/ui/badge";
import { requireMahasiswa } from "@/lib/auth";
import { rupiah, STATUS_TRANSAKSI } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Transaksi" };

type Trx = {
  id: string;
  status: keyof typeof STATUS_TRANSAKSI;
  pembeli_id: string;
  created_at: string;
  barang: { id: string; nama: string; harga: number } | null;
  titik: { nama_lokasi: string; gedung: string };
  pembeli: { nama: string };
  penjual: { nama: string };
  rating: { nilai: number } | null;
};

export default async function Transaksi() {
  const me = await requireMahasiswa();
  const supabase = await createClient();
  const { data } = await supabase
    .from("transaksi")
    .select("id, status, pembeli_id, created_at, barang(id, nama, harga), titik:titik_cod(nama_lokasi, gedung), pembeli:profiles!pembeli_id(nama), penjual:profiles!penjual_id(nama), rating(nilai)")
    .order("created_at", { ascending: false })
    .returns<Trx[]>();
  const list = data ?? [];
  const beli = list.filter((t) => t.pembeli_id === me.id);
  const jual = list.filter((t) => t.pembeli_id !== me.id);

  return (
    <div className="grid gap-6">
      <Bagian judul="Sebagai Pembeli" items={beli} sebagai="pembeli" />
      <Bagian judul="Sebagai Penjual" items={jual} sebagai="penjual" />
    </div>
  );
}

function Bagian({ judul, items, sebagai }: { judul: string; items: Trx[]; sebagai: "pembeli" | "penjual" }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">{judul}</h2>
      {!items.length && <p className="text-sm text-muted-foreground">Belum ada transaksi.</p>}
      {items.map((t) => (
        <article key={t.id} className="grid gap-2 rounded-xl border bg-card p-3 text-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              {t.barang ? <Link href={`/barang/${t.barang.id}`} className="font-medium hover:underline">{t.barang.nama}</Link> : <span className="font-medium">Barang dihapus</span>}
              {t.barang && <p className="text-primary">{rupiah(t.barang.harga)}</p>}
            </div>
            <Badge variant={t.status === "selesai" ? "default" : t.status === "dibatalkan" ? "destructive" : "secondary"}>{STATUS_TRANSAKSI[t.status]}</Badge>
          </div>
          <p className="text-muted-foreground">
            COD: {t.titik.nama_lokasi} ({t.titik.gedung}) · {sebagai === "pembeli" ? `Penjual: ${t.penjual.nama}` : `Pembeli: ${t.pembeli.nama}`}
          </p>
          <div className="flex flex-wrap gap-2">
            {sebagai === "penjual" && t.status === "diajukan" && (
              <>
                <ActionButton size="sm" action={terimaTransaksi.bind(null, t.id)}>Terima</ActionButton>
                <ActionButton size="sm" variant="destructive" confirm="Tolak pengajuan ini?" action={batalkanTransaksi.bind(null, t.id)}>Tolak</ActionButton>
              </>
            )}
            {sebagai === "pembeli" && t.status === "diterima_penjual" && (
              <ActionButton size="sm" confirm="Barang sudah kamu terima?" action={konfirmasiTransaksi.bind(null, t.id)}>Barang Diterima</ActionButton>
            )}
            {((sebagai === "pembeli" && t.status === "diajukan") || t.status === "diterima_penjual") && (
              <ActionButton size="sm" variant="outline" confirm="Batalkan transaksi ini?" action={batalkanTransaksi.bind(null, t.id)}>Batalkan</ActionButton>
            )}
            {t.status !== "diajukan" && (
              <Link href={`/lapor?transaksi=${t.id}`} className="self-center text-xs text-muted-foreground underline">Laporkan penipuan</Link>
            )}
          </div>
          {sebagai === "pembeli" && t.status === "selesai" &&
            (t.rating ? <p>Rating kamu: {"★".repeat(t.rating.nilai)}{"☆".repeat(5 - t.rating.nilai)}</p> : <RatingForm action={beriRating.bind(null, t.id)} />)}
        </article>
      ))}
    </section>
  );
}
