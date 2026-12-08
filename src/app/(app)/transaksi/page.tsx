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
      <h1 className="text-lg font-semibold">Transaksi</h1>
      <Bagian judul="Sebagai Pembeli" items={beli} sebagai="pembeli" />
      <Bagian judul="Sebagai Penjual" items={jual} sebagai="penjual" />
    </div>
  );
}

function Bagian({ judul, items, sebagai }: { judul: string; items: Trx[]; sebagai: "pembeli" | "penjual" }) {
  return (
    <section className="grid gap-3">
      <h2 className="font-semibold">{judul}</h2>
      {!items.length && (
        <p className="text-sm text-muted-foreground">
          Belum ada transaksi.{" "}
          {sebagai === "pembeli" ? (
            <>Pilih barang di <Link href="/" className="text-primary underline">katalog</Link> lalu ajukan COD.</>
          ) : (
            <>Pasang barang lewat <Link href="/jual" className="text-primary underline">Jual</Link> agar pembeli bisa mengajukan.</>
          )}
        </p>
      )}
      {items.map((t) => (
        <article key={t.id} className="grid gap-2 rounded-xl border bg-card p-3 text-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 [overflow-wrap:anywhere]">
              {t.barang ? <Link href={`/barang/${t.barang.id}`} className="font-medium hover:underline">{t.barang.nama}</Link> : <span className="font-medium">Barang dihapus</span>}
              {t.barang && <p className="text-primary">{rupiah(t.barang.harga)}</p>}
            </div>
            <Badge className="shrink-0" variant={t.status === "selesai" ? "default" : t.status === "dibatalkan" ? "destructive" : "secondary"}>{STATUS_TRANSAKSI[t.status]}</Badge>
          </div>
          <p className="text-muted-foreground">
            COD: {t.titik.nama_lokasi} ({t.titik.gedung}) · {sebagai === "pembeli" ? `Penjual: ${t.penjual.nama}` : `Pembeli: ${t.pembeli.nama}`}
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-2">
            {sebagai === "penjual" && t.status === "diajukan" && (
              <>
                <ActionButton action={terimaTransaksi.bind(null, t.id)}>Terima</ActionButton>
                <ActionButton variant="destructive" confirm="Tolak pengajuan ini?" action={batalkanTransaksi.bind(null, t.id)}>Tolak</ActionButton>
              </>
            )}
            {sebagai === "pembeli" && t.status === "diterima_penjual" && (
              <ActionButton confirm="Barang sudah kamu terima?" action={konfirmasiTransaksi.bind(null, t.id)}>Barang Diterima</ActionButton>
            )}
            {((sebagai === "pembeli" && t.status === "diajukan") || t.status === "diterima_penjual") && (
              <ActionButton variant="outline" confirm="Batalkan transaksi ini?" action={batalkanTransaksi.bind(null, t.id)}>Batalkan</ActionButton>
            )}
            {t.status !== "diajukan" && (
              <Link href={`/lapor?transaksi=${t.id}`} className="inline-flex min-h-11 items-center px-1 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground sm:min-h-0">Laporkan penipuan</Link>
            )}
          </div>
          {sebagai === "pembeli" && t.status === "selesai" &&
            (t.rating ? <p>Rating kamu: {t.rating.nilai} dari 5</p> : <RatingForm action={beriRating.bind(null, t.id)} />)}
        </article>
      ))}
    </section>
  );
}
