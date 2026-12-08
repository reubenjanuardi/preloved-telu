import Link from "next/link";
import { redirect } from "next/navigation";
import { NavAtas, NavBawah, TombolKembali } from "@/components/app-nav";
import { buttonVariants } from "@/components/ui/button";
import { getProfil } from "@/lib/auth";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const me = await getProfil();
  if (me?.role === "admin") redirect("/admin/laporan");
  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
          <div className="flex min-w-0 items-center gap-1">
            <TombolKembali />
            <Link href="/" className="truncate font-bold text-primary">PreLoved Tel-U</Link>
          </div>
          <nav aria-label="Navigasi" className="flex items-center gap-2 text-sm">
            <NavAtas login={!!me} />
            {!me && <Link href="/login" className={buttonVariants({ size: "sm" })}>Masuk</Link>}
          </nav>
        </div>
      </header>
      {/* pb mobile = tinggi bottom nav (56px) + jarak + safe area, supaya item terakhir tidak tertutup */}
      <main className="mx-auto w-full max-w-4xl flex-1 p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-8">{children}</main>
      <NavBawah />
    </>
  );
}
