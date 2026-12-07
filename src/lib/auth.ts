import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profil = {
  id: string;
  nama: string;
  email: string;
  no_hp: string | null;
  role: "mahasiswa" | "admin";
  rating_rata_rata: number | null;
};

export const getProfil = cache(async (): Promise<Profil | null> => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("profil_saya").maybeSingle<Profil>();
  return data;
});

export async function requireMahasiswa() {
  const p = await getProfil();
  if (!p) redirect("/login");
  if (p.role === "admin") redirect("/admin/laporan");
  return p;
}

export async function requireAdmin() {
  const p = await getProfil();
  if (!p) redirect("/login");
  if (p.role !== "admin") redirect("/");
  return p;
}
