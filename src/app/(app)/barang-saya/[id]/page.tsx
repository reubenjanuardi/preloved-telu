import { notFound } from "next/navigation";
import { ubahBarang } from "@/app/actions";
import { BarangForm } from "@/components/barang-form";
import { requireMahasiswa } from "@/lib/auth";
import type { Barang } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export default async function UbahBarang({ params }: PageProps<"/barang-saya/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const me = await requireMahasiswa();
  const supabase = await createClient();
  const { data } = await supabase.from("barang").select("*").eq("id", id).eq("penjual_id", me.id).maybeSingle<Barang>();
  if (!data) notFound();
  return (
    <div className="grid gap-4">
      <h1 className="text-lg font-semibold">Ubah Barang</h1>
      <BarangForm action={ubahBarang.bind(null, id)} barang={data} />
    </div>
  );
}
