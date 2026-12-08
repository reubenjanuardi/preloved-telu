"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getProfil } from "@/lib/auth";
import { EMAIL_KAMPUS, EMAIL_MAHASISWA, KATEGORI, KONDISI, fotoMilik, type FormState } from "@/lib/data";

// cegah open redirect: hanya path internal
const amanNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n : "/");

const pesan = (e: unknown) => (e && typeof e === "object" && "message" in e ? String(e.message) : "Terjadi kesalahan");

// ---------- UC-01 Registrasi ----------
const registrasiSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().trim().toLowerCase().regex(EMAIL_MAHASISWA, "Gunakan email @student.telkomuniversity.ac.id"),
  no_hp: z.string().trim().regex(/^(\+62|0)8[0-9]{7,12}$/, "Nomor HP tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
});

export async function daftar(_: FormState, fd: FormData): Promise<FormState & { email?: string }> {
  const p = registrasiSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: p.data.email,
    password: p.data.password,
    options: { data: { nama: p.data.nama, no_hp: p.data.no_hp } },
  });
  if (error) return { error: error.message };
  // Supabase mengembalikan user tanpa identities jika email sudah terdaftar
  if (data.user && data.user.identities?.length === 0) return { error: "Email sudah terdaftar, silakan login" };
  return { ok: "Kode verifikasi sudah dikirim ke email kampus kamu", email: p.data.email };
}

export async function verifikasiEmail(_: FormState, fd: FormData): Promise<FormState & { email?: string }> {
  const email = String(fd.get("email") ?? "");
  const token = String(fd.get("token") ?? "").trim();
  if (!/^[0-9]{6,10}$/.test(token)) return { error: "Kode verifikasi tidak valid", email };
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) return { error: "Kode salah atau kedaluwarsa", email };
  redirect("/");
}

// ---------- UC-02 Login / Logout ----------
export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = String(fd.get("next") ?? "/");
  if (!EMAIL_KAMPUS.test(email)) return { error: "Hanya akun kampus Telkom University yang bisa masuk" };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.code === "email_not_confirmed" ? "Email belum diverifikasi" : "Email atau password salah" };
  redirect(amanNext(next));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// ---------- UC-03/04/05 Barang ----------
const barangSchema = z.object({
  nama: z.string().trim().min(3, "Nama barang minimal 3 karakter").max(100),
  kategori: z.enum(KATEGORI, "Pilih kategori"),
  kondisi: z.enum(KONDISI, "Pilih kondisi"),
  foto_url: z.string().url("Unggah foto barang"),
  deskripsi: z.string().trim().min(1, "Deskripsi wajib diisi").max(2000),
  harga: z.coerce.number().int("Harga harus bilangan bulat").min(0).max(100_000_000),
});

export async function tambahBarang(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getProfil();
  if (!me) redirect("/login");
  const p = barangSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  if (!fotoMilik(p.data.foto_url, "barang", me.id)) return { error: "Foto tidak valid" };
  const supabase = await createClient();
  const { data, error } = await supabase.from("barang").insert({ ...p.data, penjual_id: me.id }).select("id").single();
  if (error) return { error: pesan(error) };
  revalidatePath("/");
  redirect(`/barang/${data.id}`);
}

export async function ubahBarang(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const me = await getProfil();
  if (!me) redirect("/login");
  const p = barangSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  if (!fotoMilik(p.data.foto_url, "barang", me.id)) return { error: "Foto tidak valid" };
  const supabase = await createClient();
  const { data, error } = await supabase.from("barang").update(p.data).eq("id", id).select("id");
  if (error) return { error: pesan(error) };
  if (!data.length) return { error: "Barang tidak ditemukan atau bukan milikmu" };
  revalidatePath("/", "layout");
  redirect("/barang-saya");
}

export async function hapusBarang(id: string): Promise<FormState> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("barang").delete().eq("id", id).select("id");
  if (error) return { error: pesan(error) };
  if (!data.length) return { error: "Barang tidak bisa dihapus karena masih ada transaksi aktif" };
  revalidatePath("/", "layout");
  return { ok: "Barang dihapus" };
}

// ---------- UC-07/08/09 Transaksi ----------
async function rpc(fn: string, args: Record<string, unknown>): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  if (error) return { error: pesan(error) };
  revalidatePath("/", "layout");
  return { ok: "Berhasil" };
}

export async function ajukanTransaksi(barangId: string, _: FormState, fd: FormData): Promise<FormState> {
  const titik = Number(fd.get("titik_cod_id"));
  if (!Number.isInteger(titik)) return { error: "Pilih titik COD" };
  const r = await rpc("ajukan_transaksi", { p_barang_id: barangId, p_titik_cod_id: titik });
  return r?.error ? r : { ok: "Transaksi diajukan. Hubungi penjual untuk janjian COD." };
}
export const terimaTransaksi = async (id: string) => rpc("terima_transaksi", { p_id: id });
export const batalkanTransaksi = async (id: string) => rpc("batalkan_transaksi", { p_id: id });
export const konfirmasiTransaksi = async (id: string) => rpc("konfirmasi_transaksi", { p_id: id });

// ---------- UC-10 Rating ----------
export async function beriRating(transaksiId: string, _: FormState, fd: FormData): Promise<FormState> {
  const nilai = Number(fd.get("nilai"));
  if (!Number.isInteger(nilai) || nilai < 1 || nilai > 5) return { error: "Pilih 1 sampai 5 bintang" };
  const ulasan = String(fd.get("ulasan") ?? "").slice(0, 500);
  const r = await rpc("beri_rating", { p_transaksi_id: transaksiId, p_nilai: nilai, p_ulasan: ulasan });
  return r?.error?.includes("duplicate") ? { error: "Transaksi ini sudah diberi rating" } : r;
}

// ---------- UC-11/12 Laporan ----------
const laporanSchema = z.object({
  transaksi_id: z.string().uuid("Pilih transaksi yang dilaporkan"),
  kronologi: z.string().trim().min(20, "Kronologi minimal 20 karakter").max(3000),
  bukti_url: z.string().url("Unggah foto bukti"),
});

export async function kirimLaporan(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getProfil();
  if (!me) redirect("/login");
  const p = laporanSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  if (!fotoMilik(p.data.bukti_url, "laporan", me.id)) return { error: "Bukti tidak valid" };
  const supabase = await createClient();
  // terlapor = lawan transaksi; RLS transaksi menjamin user terlibat
  const { data: t } = await supabase.from("transaksi").select("pembeli_id, penjual_id").eq("id", p.data.transaksi_id).maybeSingle();
  if (!t) return { error: "Transaksi tidak ditemukan" };
  const terlapor_id = t.pembeli_id === me.id ? t.penjual_id : t.pembeli_id;
  const { error } = await supabase.from("laporan").insert({ ...p.data, pelapor_id: me.id, terlapor_id });
  if (error) return { error: pesan(error) };
  revalidatePath("/lapor");
  return { ok: "Laporan terkirim dan menunggu tindak lanjut admin" };
}

export async function tindakLanjutiLaporan(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const status = String(fd.get("status"));
  if (!["diproses", "selesai", "ditolak"].includes(status)) return { error: "Status tidak valid" };
  const r = await rpc("tindak_lanjuti_laporan", { p_id: id, p_status: status, p_catatan: String(fd.get("catatan") ?? "") });
  return r?.error ? r : { ok: "Laporan diperbarui" };
}

// ---------- Profil ----------
export async function ubahProfil(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getProfil();
  if (!me) redirect("/login");
  const p = registrasiSchema.pick({ nama: true, no_hp: true }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(p.data).eq("id", me.id);
  if (error) return { error: pesan(error) };
  revalidatePath("/profil");
  return { ok: "Profil disimpan" };
}
