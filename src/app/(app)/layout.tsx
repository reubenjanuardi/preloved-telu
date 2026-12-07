import Link from "next/link";
import { House, Plus, Receipt, Search, User } from "lucide-react";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { getProfil } from "@/lib/auth";

const NAV = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/cari", label: "Cari", icon: Search },
  { href: "/jual", label: "Jual", icon: Plus },
  { href: "/transaksi", label: "Transaksi", icon: Receipt },
  { href: "/profil", label: "Profil", icon: User },
];

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const me = await getProfil();
  if (me?.role === "admin") redirect("/admin/laporan");
  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
          <Link href="/" className="font-bold text-primary">PreLoved Tel-U</Link>
          <nav className="flex items-center gap-4 text-sm">
            <span className="hidden gap-4 sm:flex">
              {NAV.map((n) => <Link key={n.href} href={n.href} className="hover:text-primary">{n.label}</Link>)}
              {me && <Link href="/barang-saya" className="hover:text-primary">Barang Saya</Link>}
            </span>
            {!me && <Link href="/login" className={buttonVariants({ size: "sm" })}>Masuk</Link>}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 p-4 pb-24 sm:pb-8">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t bg-background pb-[env(safe-area-inset-bottom)] sm:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="flex flex-col items-center gap-0.5 py-2 text-xs">
            <n.icon className="size-5" aria-hidden />
            {n.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
