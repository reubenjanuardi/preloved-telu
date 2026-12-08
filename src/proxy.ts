import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const AUTH = ["/login", "/register"];
// Pengunjung boleh menjelajah tanpa login; semua aksi wajib login.
// /api/health dipakai healthcheck Docker dan CI, jadi harus terbuka.
const bolehTanpaLogin = (path: string) =>
  path === "/" || path === "/cari" || path === "/api/health" || /^\/barang\/[^/]+$/.test(path) || AUTH.includes(path);

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const { pathname, search } = request.nextUrl;

  if (!data?.claims && !bolehTanpaLogin(pathname)) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (data?.claims && AUTH.includes(pathname)) return NextResponse.redirect(new URL("/", request.url));
  return response;
}

export const config = {
  // Berkas statis harus dilewati proxy; kalau tidak, favicon/ikon PWA ter-redirect ke /login.
  matcher: [
    "/((?!_next/static|_next/image|sw.js|swe-worker|manifest.webmanifest|icons/|apple-touch-icon.png|favicon.ico|icon.svg).*)",
  ],
};
