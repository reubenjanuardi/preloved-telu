import type { Metadata } from "next";
import { logout, tindakLanjutiLaporan } from "@/app/actions";
import { TindakLanjutForm } from "./tindak-lanjut-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { STATUS_LAPORAN } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Dasbor Laporan" };

type Lap = {
  id: string;
  status: string;
  kronologi: string;
  bukti_url: string;
  catatan_admin: string | null;
  created_at: string;
  pelapor: { nama: string };
  terlapor: { nama: string; rating_rata_rata: number | null };
  transaksi: { status: string; barang: { nama: string } | null } | null;
};

// UC-12 tindakLanjutiLaporan()
export default async function AdminLaporan({ searchParams }: PageProps<"/admin/laporan">) {
  await requireAdmin();
  const filter = String((await searchParams).status ?? "");
  const supabase = await createClient();
  let q = supabase
    .from("laporan")
    .select("id, status, kronologi, bukti_url, catatan_admin, created_at, pelapor:profiles!pelapor_id(nama), terlapor:profiles!terlapor_id(nama, rating_rata_rata), transaksi(status, barang(nama))")
    .order("created_at", { ascending: false });
  if (filter in STATUS_LAPORAN) q = q.eq("status", filter);
  const { data } = await q.returns<Lap[]>();

  return (
    <main className="mx-auto grid w-full max-w-4xl gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Dasbor Laporan Penipuan</h1>
        <form action={logout}><Button type="submit" variant="outline" size="sm">Keluar</Button></form>
      </div>
      <nav className="flex flex-wrap gap-2 text-sm">
        {[["", "Semua"], ...Object.entries(STATUS_LAPORAN)].map(([k, v]) => (
          <a key={k} href={k ? `?status=${k}` : "?"} className={filter === k ? "font-semibold text-primary underline" : "underline"}>{v}</a>
        ))}
      </nav>
      {!data?.length && <p className="text-muted-foreground">Tidak ada laporan.</p>}
      {data?.map((l) => (
        <article key={l.id} className="grid gap-2 rounded-xl border bg-card p-4 text-sm">
          <div className="flex justify-between gap-2">
            <p>
              <b>{l.pelapor.nama}</b> melaporkan <b>{l.terlapor.nama}</b>
              {l.transaksi?.barang && <> · {l.transaksi.barang.nama}</>}
            </p>
            <Badge variant={l.status === "menunggu" ? "destructive" : "secondary"}>{STATUS_LAPORAN[l.status]}</Badge>
          </div>
          <p className="text-muted-foreground">{new Date(l.created_at).toLocaleString("id-ID")}</p>
          <p className="whitespace-pre-line">{l.kronologi}</p>
          <a href={l.bukti_url} target="_blank" rel="noreferrer" className="text-primary underline">Lihat bukti</a>
          <TindakLanjutForm action={tindakLanjutiLaporan.bind(null, l.id)} status={l.status} catatan={l.catatan_admin ?? ""} />
        </article>
      ))}
    </main>
  );
}
