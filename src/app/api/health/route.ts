// Healthcheck untuk Docker dan CI: sengaja tidak menyentuh Supabase supaya tetap ringan.
export function GET() {
  return Response.json({ ok: true, waktu: new Date().toISOString() });
}
