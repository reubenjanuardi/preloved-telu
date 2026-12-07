import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-content-center gap-2 p-6 text-center">
      <h1 className="text-lg font-semibold">Halaman tidak ditemukan</h1>
      <Link href="/" className="text-primary underline">Kembali ke beranda</Link>
    </main>
  );
}
