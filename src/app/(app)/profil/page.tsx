import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/actions";
import { ProfilForm } from "./profil-form";
import { Button } from "@/components/ui/button";
import { requireMahasiswa } from "@/lib/auth";

export const metadata: Metadata = { title: "Profil" };

export default async function Profil() {
  const me = await requireMahasiswa();
  return (
    <div className="grid gap-4">
      <div className="rounded-xl border bg-card p-4">
        <p className="text-lg font-semibold">{me.nama}</p>
        <p className="text-sm text-muted-foreground">{me.email}</p>
        <p className="text-sm">Rating penjual: {me.rating_rata_rata ? `${me.rating_rata_rata} / 5` : "belum ada"}</p>
      </div>
      <ProfilForm nama={me.nama} noHp={me.no_hp ?? ""} />
      <div className="grid gap-2 text-sm">
        <Link href="/barang-saya" className="underline">Barang Saya</Link>
        <Link href="/lapor" className="underline">Laporkan Penipuan</Link>
      </div>
      <form action={logout}>
        <Button type="submit" variant="outline" size="lg" className="w-full">Keluar</Button>
      </form>
    </div>
  );
}
