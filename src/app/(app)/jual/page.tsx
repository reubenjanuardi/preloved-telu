import type { Metadata } from "next";
import { tambahBarang } from "@/app/actions";
import { BarangForm } from "@/components/barang-form";

export const metadata: Metadata = { title: "Jual Barang" };

export default function Jual() {
  return (
    <div className="grid gap-4">
      <h1 className="text-lg font-semibold">Tambah Barang</h1>
      <BarangForm action={tambahBarang} />
    </div>
  );
}
