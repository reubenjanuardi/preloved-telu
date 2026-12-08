import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { ajukanTransaksi } from "@/app/actions";
import { AjukanForm } from "./ajukan-form";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getProfil } from "@/lib/auth";
import { rupiah, STATUS_TRANSAKSI, type Barang } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export default async function DetailBarang({ params }: PageProps<"/barang/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const me = await getProfil();
  const supabase = await createClient();
  const { data: b } = await supabase
    .from("barang")
    .select("*, penjual:profiles!penjual_id(id, nama, rating_rata_rata)")
    .eq("id", id)
    .maybeSingle<Barang & { penjual: { id: string; nama: string; rating_rata_rata: number | null } }>();
  if (!b) notFound();

  const milikSendiri = b.penjual_id === me?.id;
  const kosong = Promise.resolve({ data: null });
  const [{ data: titik }, { data: trx }, { data: noHp }, { count: jmlRating }] = await Promise.all([
    me ? supabase.from("titik_cod").select("id, nama_lokasi, gedung").order("id") : kosong,
    me ? supabase.from("transaksi").select("id, status").eq("barang_id", id).eq("pembeli_id", me.id).neq("status", "dibatalkan").maybeSingle() : kosong,
    me ? supabase.rpc("kontak_penjual", { p_barang_id: id }) : kosong,
    supabase.from("rating").select("id", { count: "exact", head: true }).eq("penjual_id", b.penjual_id),
  ]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
        <Image src={b.foto_url} alt={b.nama} fill priority sizes="(max-width: 768px) 100vw, 450px" className="object-cover" />
      </div>
      <div className="grid min-w-0 content-start gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{b.kategori}</Badge>
          <Badge variant="outline">{b.kondisi}</Badge>
          {b.status !== "tersedia" && <Badge>{b.status === "dipesan" ? "Dipesan" : "Terjual"}</Badge>}
        </div>
        <h1 className="text-xl font-semibold [overflow-wrap:anywhere]">{b.nama}</h1>
        <p className="text-2xl font-bold text-primary">{rupiah(b.harga)}</p>
        <p className="whitespace-pre-line text-sm [overflow-wrap:anywhere]">{b.deskripsi}</p>
        <div className="rounded-lg border bg-card p-3 text-sm">
          <p className="font-medium">Penjual: {b.penjual.nama}</p>
          <p className="flex items-center gap-1 text-muted-foreground">
            <Star className="size-4 fill-yellow-400 text-yellow-400" aria-hidden />
            {b.penjual.rating_rata_rata ? `${b.penjual.rating_rata_rata} dari 5 (${jmlRating} rating)` : "Belum ada rating"}
          </p>
          {noHp && (
            <p className="mt-2">
              WhatsApp penjual:{" "}
              <a className="text-primary underline" href={`https://wa.me/${noHp.replace(/^0/, "62").replace(/^\+/, "")}`} target="_blank" rel="noreferrer">{noHp}</a>
            </p>
          )}
        </div>

        {!me ? (
          <Link href={`/login?next=/barang/${b.id}`} className={buttonVariants({ size: "lg" })}>Masuk untuk memesan</Link>
        ) : milikSendiri ? (
          <Link href={`/barang-saya/${b.id}`} className={buttonVariants({ variant: "outline", size: "lg" })}>Ubah barang</Link>
        ) : trx ? (
          <p className="rounded-lg bg-secondary p-3 text-sm">
            Kamu sudah mengajukan transaksi ({STATUS_TRANSAKSI[trx.status]}). Lihat di <Link href="/transaksi" className="text-primary underline">Transaksi</Link>.
          </p>
        ) : b.status === "tersedia" ? (
          <AjukanForm action={ajukanTransaksi.bind(null, b.id)} titik={titik ?? []} />
        ) : null}
      </div>
    </div>
  );
}
