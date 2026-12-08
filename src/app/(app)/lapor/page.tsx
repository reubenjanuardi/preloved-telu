import type { Metadata } from "next";
import { LaporForm } from "./lapor-form";
import { Badge } from "@/components/ui/badge";
import { requireMahasiswa } from "@/lib/auth";
import { STATUS_LAPORAN } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Lapor Penipuan" };

export default async function Lapor({ searchParams }: PageProps<"/lapor">) {
  const me = await requireMahasiswa();
  const pilih = String((await searchParams).transaksi ?? "");
  const supabase = await createClient();
  const [{ data: trx }, { data: laporan }] = await Promise.all([
    supabase
      .from("transaksi")
      .select("id, created_at, pembeli_id, barang(nama), pembeli:profiles!pembeli_id(nama), penjual:profiles!penjual_id(nama)")
      .neq("status", "diajukan")
      .order("created_at", { ascending: false })
      .returns<{ id: string; created_at: string; pembeli_id: string; barang: { nama: string } | null; pembeli: { nama: string }; penjual: { nama: string } }[]>(),
    supabase.from("laporan").select("id, status, catatan_admin, created_at, kronologi").eq("pelapor_id", me.id).order("created_at", { ascending: false }),
  ]);

  const opsi = (trx ?? []).map((t) => ({
    id: t.id,
    label: `${t.barang?.nama ?? "Barang dihapus"} · ${t.pembeli_id === me.id ? t.penjual.nama : t.pembeli.nama} · ${new Date(t.created_at).toLocaleDateString("id-ID")}`,
  }));

  return (
    <div className="grid gap-6">
      <section className="grid gap-3">
        <h1 className="text-lg font-semibold">Laporkan Penipuan</h1>
        <LaporForm transaksi={opsi} pilih={pilih} />
      </section>
      <section className="grid gap-3">
        <h2 className="font-semibold">Laporan Saya</h2>
        {!laporan?.length && <p className="text-sm text-muted-foreground">Belum ada laporan.</p>}
        {laporan?.map((l) => (
          <div key={l.id} className="grid gap-1 rounded-xl border bg-card p-3 text-sm">
            <div className="flex justify-between gap-2">
              <span>{new Date(l.created_at).toLocaleDateString("id-ID")}</span>
              <Badge variant="secondary">{STATUS_LAPORAN[l.status]}</Badge>
            </div>
            <p className="line-clamp-2 text-muted-foreground [overflow-wrap:anywhere]">{l.kronologi}</p>
            {l.catatan_admin && <p>Catatan admin: {l.catatan_admin}</p>}
          </div>
        ))}
      </section>
    </div>
  );
}
