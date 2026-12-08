# PreLoved Tel-U

PWA marketplace barang preloved khusus mahasiswa Telkom University. Konteks dan keputusan: `IDEA.md`, `PRD PreLoved Tel-U.md`.

Next.js 16 (App Router, build `--webpack` untuk Serwist) · Supabase (Postgres + RLS + Auth) · Cloudflare R2 · 9router (OpenAI compatible) + AI SDK.

## Jalankan lokal

```bash
pnpm install
cp .env.example .env.local   # isi
pnpm dev
pnpm test:db                 # uji skema + aturan bisnis di postgres:16 (butuh Docker)
node scripts/buat-ikon.mjs   # buat ulang favicon + ikon PWA dari scripts/aset/logo-telu.png
```

## Setup layanan (sekali)

1. **Supabase**
   - Jalankan `supabase/migrations/20261207000000_init.sql` (SQL Editor atau `supabase db push`).
   - Auth > Sign In / Providers > Email: aktifkan *Confirm email*.
   - Auth > Email Templates > *Confirm signup*: ganti isi dengan kode OTP, mis. `Kode verifikasi PreLoved Tel-U: {{ .Token }}`. Tanpa ini email berisi link, bukan kode 6 digit.
   - Auth > SMTP Settings: Resend (`smtp.resend.com`, port 465, user `resend`, password = API key Resend). Domain pengirim harus terverifikasi di Resend.
   - Auth > URL Configuration: Site URL `https://preloved.reubenjanuardi.my.id`.
   - Admin: `ADMIN_PASSWORD=... node --env-file=.env.local scripts/buat-admin.mjs admin@telkomuniversity.ac.id "Nama"`.
2. **Cloudflare R2**: bucket `preloved`, custom domain `img.preloved.reubenjanuardi.my.id`, API token Object Read & Write, CORS:
   ```json
   [{ "AllowedOrigins": ["https://preloved.reubenjanuardi.my.id", "http://localhost:3000"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
   ```
3. **9router**: buat API key, isi `AI_MODEL` dengan ID dari `GET /v1/models`. Syarat: model menerima gambar **dan** mematuhi format balasan. `oc/deepseek-v4.1-flash-free` lolos; `cbai/deepseek-v4.1-flash` menerima gambar tapi mengabaikan instruksi format dan tidak mendukung `responseFormat`. Jangan pakai provider berbasis akun langganan pribadi (lihat Risiko di PRD).

## Deploy

```bash
docker build -t ghcr.io/reubenjanuardi/preloved-telu:latest \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=... \
  --build-arg NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=... \
  --build-arg NEXT_PUBLIC_R2_PUBLIC_URL=https://img.preloved.reubenjanuardi.my.id .
docker push ghcr.io/reubenjanuardi/preloved-telu:latest
```

Di VPS: salin `deploy/docker-compose.yml` ke `/opt/stacks/preloved/`, buat `.env` (isi seperti `.env.example`), `docker compose up -d`, lalu tambahkan public hostname di Cloudflare Zero Trust: `preloved.reubenjanuardi.my.id -> http://172.19.0.1:3100`.

## Pemetaan class diagram

| Operasi | Implementasi |
| --- | --- |
| `daftar()`, `verifikasiEmail()`, `login()`, `logout()` | `src/app/actions.ts` + Supabase Auth; domain dicek juga di trigger `handle_new_user` |
| `tambahBarang()`, `ubahBarang()`, `hapusBarang()` | `src/app/actions.ts` + RLS `barang` |
| `cariBarang()` | `src/app/(app)/cari/page.tsx` |
| `buatDeskripsiAI()`, `sarankanHargaAI()` | `src/app/api/ai/barang/route.ts` |
| `ajukanTransaksi()`, `pilihTitikCOD()`, `konfirmasiTransaksi()` | fungsi SQL `ajukan_transaksi`, `terima_transaksi`, `batalkan_transaksi`, `konfirmasi_transaksi` |
| `beriRating()` | fungsi SQL `beri_rating` + trigger rata-rata |
| `kirimLaporan()`, `tindakLanjutiLaporan()` | `src/app/actions.ts` + fungsi SQL `tindak_lanjuti_laporan` |
