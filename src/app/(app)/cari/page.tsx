import type { Metadata } from "next";
import { BarangGrid } from "@/components/barang-card";
import { selectClass } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KATEGORI, type Barang } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Cari" };

// UC-06 cariBarang(): nama (kata kunci) + kategori, hanya status Tersedia.
export default async function Cari({ searchParams }: PageProps<"/cari">) {
  const sp = await searchParams;
  const q = String(sp.q ?? "").trim().slice(0, 100);
  const kategori = (KATEGORI as readonly string[]).includes(String(sp.kategori)) ? String(sp.kategori) : "";

  const supabase = await createClient();
  let query = supabase.from("barang").select("*").eq("status", "tersedia").order("created_at", { ascending: false }).limit(60);
  if (q) query = query.ilike("nama", `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`);
  if (kategori) query = query.eq("kategori", kategori);
  const { data } = await query;

  return (
    <div className="grid gap-4">
      <h1 className="sr-only">Cari barang</h1>
      <form className="grid gap-2 sm:grid-cols-[1fr_200px_auto]" role="search">
        <Input name="q" defaultValue={q} placeholder="Cari nama barang, mis. kipas angin" aria-label="Kata kunci" />
        <select name="kategori" defaultValue={kategori} className={selectClass} aria-label="Kategori">
          <option value="">Semua kategori</option>
          {KATEGORI.map((k) => <option key={k}>{k}</option>)}
        </select>
        <Button type="submit">Cari</Button>
      </form>
      <BarangGrid items={(data ?? []) as Barang[]} />
    </div>
  );
}
