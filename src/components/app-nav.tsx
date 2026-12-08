"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, House, Plus, Receipt, Search, User } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/cari", label: "Cari", icon: Search },
  { href: "/jual", label: "Jual", icon: Plus },
  { href: "/transaksi", label: "Transaksi", icon: Receipt },
  { href: "/profil", label: "Profil", icon: User },
];

function aktif(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

// PWA standalone tidak punya tombol back browser: halaman di luar tab utama (detail, ubah, barang saya, lapor) diberi tombol kembali.
export function TombolKembali() {
  const path = usePathname();
  const router = useRouter();
  if (NAV.some((n) => n.href === path)) return null;
  return (
    <button
      type="button"
      aria-label="Kembali"
      onClick={() => (history.length > 1 ? router.back() : router.push("/"))}
      className="-ml-2 grid size-11 place-items-center rounded-md outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted sm:size-8"
    >
      <ChevronLeft className="size-5" aria-hidden />
    </button>
  );
}

// Header desktop (sm ke atas). Tanda halaman aktif: warna + garis bawah, bukan warna saja.
export function NavAtas({ login }: { login: boolean }) {
  const path = usePathname();
  const links = login ? [...NAV, { href: "/barang-saya", label: "Barang Saya" }] : NAV;
  return (
    <span className="hidden items-center gap-1 sm:flex">
      {links.map((n) => {
        const on = aktif(path, n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "rounded-md px-2 py-1.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
              on && "font-semibold text-primary underline decoration-2 underline-offset-8",
            )}
          >
            {n.label}
          </Link>
        );
      })}
    </span>
  );
}

// Bottom nav mobile/PWA. Tinggi 56px + safe area bawah (home indicator iOS).
export function NavBawah() {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t bg-background pb-[env(safe-area-inset-bottom)] sm:hidden">
      {NAV.map((n) => {
        const on = aktif(path, n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex h-14 min-w-0 flex-col items-center justify-center gap-0.5 text-xs text-muted-foreground outline-none active:bg-muted focus-visible:bg-muted",
              on && "font-semibold text-primary",
            )}
          >
            <n.icon className="size-5" strokeWidth={on ? 2.5 : 2} aria-hidden />
            <span className="max-w-full truncate px-0.5">{n.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
