# idea.md: PreLoved Tel-U

Ringkasan seluruh diskusi project ini untuk dilanjutkan oleh agent. Semua keputusan di bawah sudah dikonfirmasi user (Reuben), kecuali yang ditandai **[usulan]**.

## 1. Konteks

- **Pemilik:** Reuben (Stevy Reuben Januardi), mahasiswa S1 Sistem Informasi Telkom University. Ia mengerjakan bagian Web Dev bersama Arief Setiawan.
- **Acara:** Knowledge sharing session untuk mata kuliah Pelatihan dan Sertifikasi. Penyelenggara EISD Laboratory. Tema: **"THE INTELLIGENCE ERA: ANALYZE DEEPER AND BUILD FASTER WITH AI"**.
- **Tim:** dua jalur sertifikasi.
  - System Analyst: Haidar Bahri, M. Rizki Aulia Wibowo, Sultan Afdan Zamzami.
  - Web Developer: Reuben Januardi, Arief Setiawan.
- **Konsep acara (final):** tim membedah satu studi kasus, **PreLoved Tel-U**. Tim SA menyajikan analisisnya, lalu tim Web Dev menyajikan implementasinya.
- **Rundown terbaru:**

| Waktu | Durasi | Kegiatan | PIC |
| --- | --- | --- | --- |
| 14.20 sampai 14.40 | 20 menit | Open Gate dan Registrasi | Rizki, Sultan |
| 14.40 sampai 14.50 | 10 menit | Opening (Mars Telkom) | MC (Arief, Haidar) |
| 14.50 sampai 15.35 | 45 menit (15 menit per coach) | Coaching System Analyst dan QnA | Sultan, Rizki, Haidar |
| 15.35 sampai 16.05 | 30 menit (15 menit per coach) | Coaching Web Dev (Next.js) dan QnA | Reuben, Arief |
| 16.05 sampai 16.20 | 15 menit | Kahoot | Rizki, Reuben |
| 16.20 sampai 16.25 | 5 menit | Pembagian hadiah juara | Rizki, Reuben |
| 16.25 sampai 16.30 | 5 menit | Closing dan feedback | MC (Arief, Haidar) |

- **Usulan isi sesi Web Dev [usulan, belum dikonfirmasi]:**
  - Arief (12 menit), "Dari analisis ke arsitektur": NFR dipetakan ke tech stack, class diagram jadi skema DB, 12 use case jadi peta halaman, lalu tur aplikasi live.
  - Reuben (13 menit), "Build faster with AI": demo UC-03, mengubah use case description jadi prompt untuk AI agent, menunjukkan fitur AI di dalam app, lalu bukti TC-03 dan skor Lighthouse.
  - QnA 5 menit bersama.
  - Aplikasi sudah jadi sebelum acara. Saat demo cukup tunjukkan satu perubahan kecil dengan AI. Siapkan video cadangan.

## 2. Studi kasus (dari materi tim SA, file "Rev Studi Kasus PreLoved Tel-U.pptx")

**Tujuan sistem:** menyediakan wadah jual beli barang preloved yang terpusat, mudah dicari, dan aman khusus antar mahasiswa Telkom University.

**Fakta pemilik proyek**

- F1. Mahasiswa yang lulus atau pindah kos punya banyak barang bekas tidak terpakai.
- F2. Mahasiswa baru butuh barang murah.
- F3. Info jual beli tersebar di grup WhatsApp dan Instagram, sulit dicari.
- F4. Aplikasi dipakai mahasiswa (penjual dan pembeli) dan dikelola admin.
- F5. Calon pengguna ribuan mahasiswa.
- F6. Anggaran minim.
- F7. Pemilik proyek ingin tahu keluhan dan saran mahasiswa.
- F8. Waktu pengembangan satu semester.
- F9. Kebutuhan belum final.
- F10. Pemilik proyek ingin melihat progres tiap 2 minggu.

**Keputusan analisis**

- SDLC: SCRUM, sprint 2 minggu dengan sprint review.
- Elisitasi: kuesioner ke 412 responden.

**Hasil kuesioner (K1 sampai K12)**

- K1. Hanya sesama mahasiswa Tel-U yang boleh bergabung.
- K2. Akun tetap aman saat HP dipinjam teman.
- K3. Penjual sulit menulis deskripsi dan menentukan harga.
- K4. Penjual ingin bisa mengubah dan menghapus barang.
- K5. Pembeli ingin mencari barang berdasarkan nama dan kategori.
- K6. Pengguna bingung menentukan lokasi COD.
- K7. Pembeli ingin ada tanda barang sudah diterima.
- K8. Pembeli ragu dengan penjual yang belum dikenal.
- K9. Korban penipuan tidak tahu harus melapor ke mana.
- K10. Pengguna meninggalkan aplikasi yang loading-nya lama.
- K11. Data dan nomor HP tidak boleh terlihat orang luar kampus.
- K12. Aplikasi diakses dari Android, iOS, dan laptop dengan berbagai browser.

**Aktor**

- Penjual (mahasiswa)
- Pembeli (mahasiswa)
- Admin (pihak kampus)

Satu akun mahasiswa bisa berperan sebagai penjual dan pembeli.

### Functional requirements

| Kode | Kebutuhan | Dasar | Use case |
| --- | --- | --- | --- |
| FR-01 | Verifikasi pendaftar memakai email @student.telkomuniversity.ac.id | K1 | UC-01 Melakukan Registrasi |
| FR-02 | Login dan logout | K2 | UC-02 Melakukan Login |
| FR-03 | Tambah barang dengan AI (deskripsi dan saran harga sesuai kondisi) | K3 | UC-03 Menambahkan Barang Jualan (alur utama) |
| FR-04 | Ubah dan hapus barang | K4 | UC-04 Mengubah, UC-05 Menghapus |
| FR-05 | Cari barang berdasarkan nama dan kategori | K5 | UC-06 Mencari Barang |
| FR-06 | Ajukan transaksi COD dan pilih titik COD di kampus | K6 | UC-07 Mengajukan Transaksi, UC-08 Memilih Titik COD |
| FR-07 | Pembeli mengonfirmasi barang diterima | K7 | UC-09 Mengonfirmasi Transaksi |
| FR-08 | Pembeli memberi rating penjual setelah transaksi selesai | K8 | UC-10 Memberi Rating |
| FR-09 | Laporan penipuan yang ditindaklanjuti admin | K9 | UC-11 Mengirim Laporan, UC-12 Menindaklanjuti Laporan |

### Non-functional requirements

| NFR | Kebutuhan | Dasar |
| --- | --- | --- |
| Performa | Setiap halaman termuat ≤ 3 detik lewat 4G | K10 |
| Keamanan | Hanya pengguna login dengan akun kampus yang bisa memakai aplikasi | K11 |
| Ketersediaan | Bisa dipakai di semua perangkat dan browser sebagai PWA | K12 |

### UC-03 Menambahkan Barang Jualan (alur utama)

1. Penjual memilih menu "Tambah Barang".
2. Sistem menampilkan form barang.
3. Penjual mengunggah foto, lalu mengisi nama, kategori, dan kondisi.
4. Penjual menekan "Buat dengan AI".
5. Sistem membuat deskripsi dan saran harga dengan AI.
    - 5a. Jika AI gagal, penjual mengisi deskripsi dan harga manual, lalu lanjut ke langkah 7.
6. Sistem menampilkan saran deskripsi dan harga.
    - 6a. Jika penjual ingin mengubah saran, ia mengedit deskripsi dan/atau harga, lalu lanjut ke langkah 7.
7. Penjual menekan "Simpan".
8. Sistem menyimpan barang dan menampilkannya di katalog.

### Class diagram SA (10 class)

- Login, Registrasi, Penjual, Pembeli, Admin, Barang, Transaksi, Rating, Laporan, TitikCOD.
- Operasi: `tambahBarang()`, `ubahBarang()`, `hapusBarang()`, `cariBarang()`, `buatDeskripsiAI()`, `sarankanHargaAI()`, `ajukanTransaksi()`, `konfirmasiTransaksi()`, `beriRating()`, `kirimLaporan()`, `tindakLanjutiLaporan()`, `pilihTitikCOD()`, `daftar()`, `verifikasiEmail()`, `login()`, `logout()`.

### Test case (kriteria selesai prototype)

| ID | Uji | Hasil yang diharapkan |
| --- | --- | --- |
| TC-01 | Daftar dengan @gmail.com, lalu dengan email kampus | Email non kampus ditolak; email kampus menerima kode verifikasi |
| TC-02 | Login, lalu logout | Masuk beranda; setelah logout sesi berakhir |
| TC-03 | Upload foto, isi data, "Buat dengan AI", lalu "Simpan" | Saran muncul, bisa diedit, barang tampil di katalog |
| TC-04 | Ubah harga, lalu hapus barang | Perubahan tersimpan; barang terhapus hilang dari katalog |
| TC-05 | Cari "kipas angin" dengan kategori Elektronik | Hanya barang yang sesuai tampil |
| TC-06 | Ajukan transaksi dan pilih titik COD | Hanya titik di kampus yang tersedia; transaksi tersimpan |
| TC-07 | Pembeli menekan "Barang Diterima" | Status transaksi menjadi Selesai |
| TC-08 | Rating sebelum dan sesudah transaksi Selesai | Rating hanya bisa setelah Selesai |
| TC-09 | Kirim laporan dengan bukti | Laporan masuk ke admin dengan status Menunggu |
| TC-10 | Lighthouse 4G pada beranda, katalog, dan detail | ≤ 3 detik |
| TC-11 | Tanpa login buka katalog lalu halaman aksi; masuk dengan email non kampus | Katalog bisa dilihat; aksi diarahkan ke login; email non kampus ditolak |
| TC-12 | Install PWA di Android, iOS, dan laptop (Chrome, Safari, Firefox, Edge) | Berjalan normal |

Uji tambahan:

- Matikan 9router; form harus beralih ke isian manual (alternate flow 5a).
- Nomor HP penjual tidak tampil sebelum transaksi diajukan.

## 3. Keputusan produk (PRD)

PRD lengkap ada di Claude Doc "PRD PreLoved Tel-U": https://claude.ai/artifact/EqcLKw1G7xpdJvPJPJqgWL

- **Cakupan prototype:** semua FR-01 sampai FR-09 dan 3 NFR. UC-03 jadi alur utama demo.
- **Login:** email dan password. OTP konfirmasi email (kode 6 digit) hanya dipakai saat registrasi.
- **Akun admin:** email @telkomuniversity.ac.id, dibuat manual di DB, tidak lewat registrasi.
- **Status transaksi:**
  - Diajukan (oleh pembeli, saat memilih titik COD).
  - Diterima Penjual (penjual menyetujui).
  - Selesai (pembeli menekan "Barang Diterima").
  - Dibatalkan (penjual menolak, atau salah satu pihak membatalkan sebelum Selesai).
- **Status barang:**
  - Tersedia: tampil di katalog.
  - Dipesan: ada transaksi Diterima Penjual; barang tidak tampil di katalog.
  - Terjual: transaksi Selesai.
  - Jika transaksi Dibatalkan, barang kembali Tersedia.
- **Hapus barang:** barang dengan transaksi Diajukan atau Diterima Penjual tidak bisa dihapus. Penjual hanya bisa mengubah dan menghapus barang miliknya.
- **Status laporan:**
  - Menunggu (otomatis saat laporan dikirim).
  - Diproses, Selesai, Ditolak (diubah admin, disertai catatan admin).
- **Rating:** 1 sampai 5 dan ulasan opsional, hanya untuk transaksi Selesai, satu rating per transaksi. Rata rata rating penjual diperbarui.
- **Nomor HP penjual:** hanya tampil ke pembeli yang sudah mengajukan transaksi atas barang itu. Tidak pernah tampil di katalog atau halaman publik.
- **Kategori:** Elektronik, Perabot Kos, Buku dan Alat Tulis, Pakaian, Peralatan Dapur, Lainnya.
- **Kondisi:** Seperti Baru, Baik, Cukup, Perlu Perbaikan.
- **Titik COD** (area dalam kampus; nomor mengacu peta resmi Tel-U):

| No. peta | Nama lokasi | Gedung |
| --- | --- | --- |
| 1 | Lobby TULT | Telkom University Landmark Tower |
| 2 | Kantin TULT | Telkom University Landmark Tower |
| 5 | Sport Center | Sport Center |
| 8 | Tel-U Coffee | Gedung Tokong Nanas (GKU) |
| 14 | Open Library | Open Library |
| 15 | Kantin Dekanat | Kantin Dekanat |
| 18 | Danau Situ Techno | Area Danau |
| 21 | Lobby CACUK | Grha Wiyata Cacuk Sudarijanto |
| 28 | Lobby GSG | Gedung Pelampong (Gedung Serba Guna) |
| 31 | Student Center | Gedung Karaweira |
| 34 | Kantin Teknik | Kantin Teknik |
| 37 | Masjid Syamsul Ulum | Masjid Syamsul Ulum |

## 4. Tech stack dan arsitektur

| Lapisan | Pilihan |
| --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript |
| UI | Tailwind CSS + shadcn/ui, mobile first |
| PWA | `app/manifest.ts` + Serwist. Build memakai `next build --webpack` (Serwist butuh Webpack); service worker hanya aktif di production build |
| DB | Supabase Postgres + Row Level Security |
| Auth | Supabase Auth + **Resend** sebagai custom SMTP |
| Foto | **Cloudflare R2**, upload langsung dari browser lewat presigned URL `PUT`, custom domain `img.preloved.reubenjanuardi.my.id` |
| AI | **`oc/deepseek-v4.1-flash-free`** (DeepSeek V4.1 Flash) lewat **9router** di VPS (OpenAI compatible) + Vercel AI SDK (`@ai-sdk/openai-compatible`, `generateText` + zod). `cbai/deepseek-v4.1-flash` ditolak: menerima gambar tapi mengabaikan format balasan |
| Hosting | **VPS milik Reuben**: Next.js `output: 'standalone'` (PM2 atau Docker) di belakang Caddy (HTTPS otomatis) |
| Domain | `preloved.reubenjanuardi.my.id` (DNS di Cloudflare) |

**Kenapa begini**

- Next.js dan 9router satu VPS, jadi app memanggil 9router lewat localhost dan port 20128 tidak dibuka ke publik.
- Vercel sempat dipertimbangkan, lalu ditolak.
- Supabase dipilih karena cukup untuk prototype.
- R2 dipilih user, menggantikan Supabase Storage.

**Alur upload foto**

1. Browser mengompres foto (sekitar 1 MB atau kurang).
2. Browser meminta presigned URL ke API route (hanya untuk user login).
3. Browser `PUT` langsung ke R2.
4. URL publik foto disimpan di DB.

**Alur AI (`/api/ai/barang`)**

1. Browser mengirim nama, kategori, kondisi, dan URL foto.
2. API route memanggil 9router dengan input teks dan gambar.
3. 9router/DeepSeek tidak mendukung `responseFormat` JSON-schema, jadi model diminta membalas `HARGA: <angka>` di baris pertama lalu 3 kalimat deskripsi; API route mem-parse dengan regex + zod.
4. Jika error atau timeout, API route mengembalikan `502 { error: 'AI_GAGAL' }`, dan UI beralih ke isian manual (alternate flow 5a).

**Konfigurasi wajib**

- Custom SMTP Resend di Supabase. Pengirim bawaan Supabase hanya mengirim ke anggota tim project dan dibatasi 2 email per jam. Domain pengirim harus diverifikasi di Resend.
- CORS bucket R2 mengizinkan domain app untuk metode `PUT`. Custom domain bucket R2 dipasang di Cloudflare.
- Secret (Supabase service key, kredensial R2, API key 9router) hanya di server, tanpa prefix `NEXT_PUBLIC_`.
- Provider DeepSeek di 9router harus versi yang menerima gambar **dan** mematuhi format balasan. Fallback 9router tidak boleh beralih ke model teks saja.
- Project Supabase free tier di-pause setelah 7 hari tidak aktif. Pakai app secara rutin sebelum acara.

## 5. Model data

- **`auth.users` (Supabase):** email, password, status verifikasi.
- **`profiles`:**
  - Kolom: id (= auth.users.id), nama, email, no_hp, role (`mahasiswa` / `admin`), rating_rata_rata, created_at.
  - Menggabungkan class Penjual, Pembeli, dan Admin.
- **`barang`:**
  - Kolom: id, penjual_id, nama, kategori, kondisi, foto_url, deskripsi, harga (int, Rupiah), status (`tersedia` / `dipesan` / `terjual`), created_at, updated_at.
- **`titik_cod`:**
  - Kolom: id, nama_lokasi, gedung.
  - Diisi lewat seed dari tabel titik COD di atas.
- **`transaksi`:**
  - Kolom: id, barang_id, pembeli_id, penjual_id, titik_cod_id, status (`diajukan` / `diterima_penjual` / `selesai` / `dibatalkan`), created_at, updated_at.
- **`rating`:**
  - Kolom: id, transaksi_id (unik), pembeli_id, penjual_id, nilai (1 sampai 5), ulasan, created_at.
  - Trigger memperbarui `profiles.rating_rata_rata`.
- **`laporan`:**
  - Kolom: id, pelapor_id, terlapor_id, transaksi_id (opsional), kronologi, bukti_url (R2), status (`menunggu` / `diproses` / `selesai` / `ditolak`), catatan_admin, created_at, updated_at.

Operasi di class diagram jadi server action atau API route dengan nama yang sama.

## 6. Peta halaman

`/`, `/cari`, dan `/barang/[id]` bisa dijelajahi tanpa login (hanya lihat, nomor HP penjual tetap tersembunyi). Semua aksi dan halaman lain wajib login; proxy (`src/proxy.ts`) mengarahkan ke `/login?next=...` lalu kembali ke halaman asal.

| Route | Isi | Akses |
| --- | --- | --- |
| `/register` | Registrasi dan input OTP | Publik |
| `/login` | Login | Publik |
| `/` | Beranda dan katalog barang terbaru | Publik |
| `/cari` | Pencarian nama dan filter kategori | Publik |
| `/barang/[id]` | Detail barang, rating penjual (publik); ajukan transaksi dan pilih titik COD (login) | Publik / Mahasiswa |
| `/jual` | Form tambah barang dan "Buat dengan AI" | Mahasiswa |
| `/barang-saya` | Daftar barang milik penjual, ubah dan hapus | Mahasiswa |
| `/transaksi` | Transaksi sebagai pembeli dan penjual: terima, tolak, batalkan, "Barang Diterima", rating | Mahasiswa |
| `/lapor` | Form laporan penipuan | Mahasiswa |
| `/profil` | Profil, nomor HP, rating, logout | Mahasiswa |
| `/admin/laporan` | Dasbor laporan, ubah status, catatan | Admin |

## 7. Risiko yang sudah dicatat

- **Email OTP ke domain kampus masuk spam atau ditolak.** Tes sejak awal dan siapkan akun demo yang sudah terverifikasi.
- **9router lambat atau mati.** Pasang timeout di API route dan andalkan alternate flow 5a.
- **9router tersambung ke akun langganan pribadi** (Claude Code, Codex, Copilot). Memakainya sebagai backend app publik bisa melanggar ketentuan layanan provider. Pakai provider berbasis API key atau model gratis yang memang boleh dipakai untuk aplikasi.
- **RAM VPS kecil membuat `next build` gagal.** Build di laptop atau GitHub Actions, lalu kirim hasilnya ke VPS.
- **Internet di lokasi acara bermasalah.** Siapkan video rekaman demo.

## 8. Langkah berikutnya

Mulai implementasi berdasarkan PRD:

1. Setup project Next.js, Supabase, R2, Resend, dan 9router.
2. Skema DB dan RLS.
3. Auth (FR-01, FR-02).
4. UC-03 dengan AI (FR-03).
5. FR-04 dan FR-05.
6. Transaksi dan titik COD (FR-06, FR-07).
7. Rating (FR-08).
8. Laporan dan admin (FR-09).
9. PWA.
10. Deploy ke VPS.
11. Jalankan TC-01 sampai TC-12.

Bahas bersama user sebelum mengubah keputusan apa pun di dokumen ini.
