import Link from "next/link";
import { MapPin, PenLine, ShieldCheck } from "lucide-react";

// Fakta produk dari PRD (FR-01, FR-03, FR-06), bukan klaim pemasaran.
const FAKTA = [
  { icon: ShieldCheck, teks: "Hanya untuk email @student.telkomuniversity.ac.id" },
  { icon: MapPin, teks: "COD di titik-titik dalam kampus, tanpa ongkir" },
  { icon: PenLine, teks: "Deskripsi dan saran harga dibantu AI saat menjual" },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="grid flex-1 bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="hidden flex-col justify-between gap-12 bg-primary p-12 text-primary-foreground lg:flex xl:p-16">
        <Link href="/" className="w-fit text-lg font-bold tracking-tight">PreLoved Tel-U</Link>
        <div className="grid max-w-md gap-10">
          <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight text-balance xl:text-5xl">
            Barang lama kakak tingkat, barang baru buat kamu.
          </h1>
          <ul className="grid gap-4 text-primary-foreground/85">
            {FAKTA.map((f) => (
              <li key={f.teks} className="flex items-start gap-3">
                <f.icon className="mt-0.5 size-5 shrink-0" aria-hidden />
                <span className="[overflow-wrap:anywhere]">{f.teks}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-primary-foreground/70">Marketplace preloved khusus mahasiswa Telkom University</p>
      </aside>

      <section className="flex min-w-0 flex-col px-5 sm:justify-center py-10 pt-[calc(2.5rem+env(safe-area-inset-top))] sm:px-10">
        <div className="mx-auto grid w-full max-w-sm gap-8">
          <Link href="/" className="w-fit text-lg font-bold tracking-tight text-primary lg:hidden">PreLoved Tel-U</Link>
          {children}
        </div>
      </section>
    </main>
  );
}
