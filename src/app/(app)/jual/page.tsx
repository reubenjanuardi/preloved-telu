import type { Metadata } from "next";
import { tambahBarang } from "@/app/actions";
import { BarangForm } from "@/components/barang-form";
import { requireMahasiswa } from "@/lib/auth";

export const metadata: Metadata = { title: "Jual Barang" };

export default async function Jual() {
  await requireMahasiswa();
  return (
    <div className="grid gap-4">
      <h1 className="text-lg font-semibold">Tambah Barang</h1>
      <BarangForm action={tambahBarang} />
    </div>
  );
}
