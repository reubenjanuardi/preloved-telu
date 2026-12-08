export const KATEGORI = ["Elektronik", "Perabot Kos", "Buku dan Alat Tulis", "Pakaian", "Peralatan Dapur", "Lainnya"] as const;
export const KONDISI = ["Seperti Baru", "Baik", "Cukup", "Perlu Perbaikan"] as const;

export const EMAIL_MAHASISWA = /^[^\s@]+@student\.telkomuniversity\.ac\.id$/i;
export const EMAIL_KAMPUS = /^[^\s@]+@(student\.)?telkomuniversity\.ac\.id$/i;

export const STATUS_TRANSAKSI: Record<string, string> = {
  diajukan: "Diajukan",
  diterima_penjual: "Diterima Penjual",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};
export const STATUS_BARANG: Record<string, string> = { tersedia: "Tersedia", dipesan: "Dipesan", terjual: "Terjual" };

export const STATUS_LAPORAN: Record<string, string> = {
  menunggu: "Menunggu",
  diproses: "Diproses",
  selesai: "Selesai",
  ditolak: "Ditolak",
};

export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export type Barang = {
  id: string;
  penjual_id: string;
  nama: string;
  kategori: string;
  kondisi: string;
  foto_url: string;
  deskripsi: string;
  harga: number;
  status: "tersedia" | "dipesan" | "terjual";
  created_at: string;
};

export type FormState = { error?: string; ok?: string } | undefined;

// URL foto harus objek R2 milik user sendiri (cegah menyimpan URL sembarang).
export const fotoMilik = (url: string, folder: "barang" | "laporan", userId: string) =>
  url.startsWith(`${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${folder}/${userId}/`);
