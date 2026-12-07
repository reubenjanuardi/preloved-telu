# PRD PreLoved Tel-U

Dec 7, 2026 · @Stevy Reuben Januardi

## Ringkasan

PreLoved Tel-U adalah PWA marketplace barang preloved khusus mahasiswa Telkom University. Prototype membangun seluruh 9 functional requirement dan 3 non-functional requirement dari analisis tim System Analyst, dengan UC-03 (Menambahkan Barang Jualan dengan bantuan AI) sebagai alur utama demo.

**Tujuan sistem:** menyediakan wadah jual beli barang preloved yang terpusat, mudah dicari, dan aman khusus antar mahasiswa Telkom University.

**Masalah yang dijawab** (fakta pemilik proyek F1 sampai F3):

- Mahasiswa yang lulus atau pindah kos punya banyak barang bekas tidak terpakai.
- Mahasiswa baru butuh barang serupa dengan harga murah.
- Info jual beli tersebar di banyak grup WhatsApp dan Instagram sehingga sulit dicari.

**Konteks proyek:**

| Aspek | Keputusan |
| --- | --- |
| Metodologi | SCRUM, sprint 2 minggu dengan sprint review |
| Dasar kebutuhan | Kuesioner 412 responden (K1 sampai K12) |
| Cakupan prototype | FR-01 sampai FR-09, NFR Performa, Keamanan, Ketersediaan |
| Alur utama demo | UC-03 Menambahkan Barang Jualan dengan AI |
| Pemakaian | Studi kasus knowledge sharing session "The Intelligence Era", sesi Coaching Web Dev |

Sumber analisis: materi tim SA "Rev Studi Kasus PreLoved Tel-U" (fakta, hasil kuesioner, FR, NFR, use case, activity diagram, class diagram, test case).

## Aktor dan hak akses

Aplikasi punya dua jenis akun: mahasiswa dan admin. Pengunjung tanpa login boleh menjelajah katalog, pencarian, dan detail barang, tetapi semua aktivitas (menjual, memesan, rating, melapor) wajib login dengan akun kampus. Satu akun mahasiswa bisa berperan sebagai penjual maupun pembeli, tergantung aktivitas yang sedang dilakukan, sehingga di database keduanya disimpan dalam satu tabel pengguna.

| Aktor | Jenis akun | Email | Hak akses (use case) |
| --- | --- | --- | --- |
| Pengunjung | Tanpa akun | - | UC-06 Cari barang dan melihat detail barang (hanya baca). Nomor HP penjual tidak pernah tampil. |
| Penjual | Mahasiswa | @student.telkomuniversity.ac.id | UC-01 Registrasi, UC-02 Login, UC-03 Tambah barang, UC-04 Ubah barang, UC-05 Hapus barang, UC-08 Pilih titik COD (menerima atau menolak pengajuan) |
| Pembeli | Mahasiswa | @student.telkomuniversity.ac.id | UC-01 Registrasi, UC-02 Login, UC-06 Cari barang, UC-07 Ajukan transaksi, UC-08 Pilih titik COD, UC-09 Konfirmasi barang diterima, UC-10 Beri rating, UC-11 Kirim laporan |
| Admin | Admin | @telkomuniversity.ac.id | UC-02 Login, UC-12 Menindaklanjuti laporan |

Akun admin tidak dibuat lewat registrasi. Akun admin dibuat manual oleh tim pengembang langsung di database.

## Functional requirements

Sembilan FR diambil apa adanya dari materi tim SA. Kolom kriteria penerimaan menjabarkan perilaku yang dibangun, termasuk keputusan implementasi yang sudah disepakati tim web dev.

| Kode | Kebutuhan | Dasar | Use case | Kriteria penerimaan |
| --- | --- | --- | --- | --- |
| FR-01 | Sistem harus mampu memverifikasi bahwa pendaftar menggunakan email @student.telkomuniversity.ac.id. | K1 | UC-01 | Registrasi menolak email di luar domain @student.telkomuniversity.ac.id. Email kampus menerima kode OTP 6 digit lewat email. Akun aktif setelah kode benar dimasukkan. |
| FR-02 | Sistem harus menyediakan fitur login dan logout. | K2 | UC-02 | Login dengan email dan password akun terverifikasi membuka beranda. Logout mengakhiri sesi dan mengarahkan ke halaman login. |
| FR-03 | Sistem harus menyediakan fitur tambah barang jualan dengan bantuan AI untuk menyusun deskripsi dan menyarankan harga sesuai kondisi barang. | K3 | UC-03 | Penjual mengunggah foto dan mengisi nama, kategori, kondisi. Tombol "Buat dengan AI" mengirim teks dan foto ke model AI, lalu menampilkan saran deskripsi dan harga yang bisa diedit. Jika AI gagal, penjual mengisi manual. Tombol "Simpan" menampilkan barang di katalog. |
| FR-04 | Sistem harus menyediakan fitur ubah dan hapus barang jualan. | K4 | UC-04, UC-05 | Penjual hanya bisa mengubah dan menghapus barang miliknya. Barang yang dihapus hilang dari katalog. Barang dengan transaksi berstatus Diajukan atau Diterima Penjual tidak bisa dihapus. |
| FR-05 | Sistem harus menyediakan fitur pencarian barang berdasarkan nama dan kategori. | K5 | UC-06 | Pencarian kata kunci pada nama barang, bisa difilter kategori. Hanya barang berstatus Tersedia yang tampil. |
| FR-06 | Sistem harus menyediakan pengajuan transaksi COD beserta pilihan titik COD di area kampus. | K6 | UC-07, UC-08 | Pembeli mengajukan transaksi dan memilih titik COD dari daftar titik di area kampus. Transaksi tersimpan dengan status Diajukan. Penjual menerima atau menolak pengajuan. |
| FR-07 | Sistem harus menyediakan konfirmasi barang diterima oleh pembeli. | K7 | UC-09 | Pembeli menekan "Barang Diterima" pada transaksi berstatus Diterima Penjual. Status berubah menjadi Selesai dan barang menjadi Terjual. |
| FR-08 | Sistem harus menyediakan fitur rating dari pembeli kepada penjual setelah transaksi selesai. | K8 | UC-10 | Rating 1 sampai 5 bintang dan ulasan opsional, hanya untuk transaksi Selesai, satu rating per transaksi. Rata rata rating penjual diperbarui. |
| FR-09 | Sistem harus menyediakan fitur laporan penipuan yang dapat ditindaklanjuti oleh admin. | K9 | UC-11, UC-12 | Pembeli mengirim kronologi dan foto bukti. Laporan masuk ke dasbor admin dengan status Menunggu. Admin mengubah status dan menambah catatan tindak lanjut. |

## Non-functional requirements

Tiga NFR dari materi tim SA, masing masing dengan target terukur dan cara memenuhinya di implementasi.

| NFR | Kebutuhan | Dasar | Target | Cara memenuhi |
| --- | --- | --- | --- | --- |
| Performa | Sistem harus memuat setiap halaman dalam waktu maksimal 3 detik. | K10 | ≤ 3 detik per halaman lewat jaringan 4G | Foto dikompres di browser sebelum diunggah (maksimal sekitar 1 MB). Gambar ditampilkan dengan `next/image` dan ukuran responsif. Katalog dirender di server dengan pagination. Aset statis di-cache oleh service worker. |
| Keamanan | Sistem harus hanya dapat digunakan oleh pengguna yang login dengan akun kampus. | K11 | Semua aktivitas (jual, pesan, rating, lapor, profil, admin) wajib login akun kampus; pengunjung hanya bisa melihat katalog, pencarian, dan detail barang | Proxy Next.js (`src/proxy.ts`) mengarahkan pengguna tanpa sesi ke halaman login untuk halaman aksi, lalu kembali ke halaman asal setelah login. Row Level Security di Supabase membatasi data per pengguna. Nomor HP penjual hanya tampil ke pembeli setelah transaksi diajukan. API key AI dan R2 hanya ada di server. |
| Ketersediaan | Sistem harus dapat diakses melalui semua jenis perangkat dan browser dalam bentuk PWA. | K12 | Bisa dibuka dan di-install di Android, iOS, dan laptop pada Chrome, Safari, Firefox, Edge | Web app manifest bawaan Next.js (`app/manifest.ts`), service worker dengan Serwist, HTTPS di domain sendiri, layout responsif mobile first. |

## Aturan bisnis

Bagian ini melengkapi hal yang belum dirinci di materi tim SA. Semua aturan di bawah sudah disetujui tim web dev.

### Alur utama UC-03 Menambahkan Barang Jualan

Diambil dari use case description dan activity diagram tim SA.

1. Penjual memilih menu "Tambah Barang".
2. Sistem menampilkan form barang.
3. Penjual mengunggah foto serta mengisi nama, kategori, dan kondisi barang.
4. Penjual menekan tombol "Buat dengan AI".
5. Sistem membuat deskripsi dan saran harga menggunakan AI (teks dan foto dikirim ke model).
   - **5a. AI gagal memproses:** sistem menampilkan pesan gagal, penjual mengisi deskripsi dan harga secara manual, lalu lanjut ke langkah 7.
6. Sistem menampilkan saran deskripsi dan harga.
   - **6a. Penjual ingin mengubah saran:** penjual mengedit deskripsi dan/atau harga, lalu lanjut ke langkah 7.
7. Penjual menekan tombol "Simpan".
8. Sistem menyimpan dan menampilkan barang di katalog.

### Status transaksi

| Status | Diubah oleh | Kondisi | Efek |
| --- | --- | --- | --- |
| Diajukan | Pembeli | Pembeli mengajukan transaksi dan memilih titik COD | Nomor HP penjual tampil ke pembeli. Penjual mendapat pengajuan. |
| Diterima Penjual | Penjual | Penjual menyetujui pengajuan | Barang tidak lagi tampil di katalog. |
| Selesai | Pembeli | Pembeli menekan "Barang Diterima" (FR-07) | Barang berstatus Terjual. Pembeli bisa memberi rating. |
| Dibatalkan | Penjual atau pembeli | Penjual menolak pengajuan, atau salah satu pihak membatalkan sebelum Selesai | Barang kembali Tersedia di katalog. |

### Status laporan penipuan

| Status | Diubah oleh | Arti |
| --- | --- | --- |
| Menunggu | Sistem | Laporan baru masuk dari pembeli |
| Diproses | Admin | Admin sedang meninjau laporan |
| Selesai | Admin | Laporan terbukti dan sudah ditindaklanjuti |
| Ditolak | Admin | Laporan tidak terbukti atau tidak valid |

### Aturan lain

- **Rating:** nilai 1 sampai 5 dan ulasan opsional, hanya untuk transaksi Selesai, satu rating per transaksi. Rata rata rating tampil di profil penjual dan kartu barang.
- **Nomor HP:** nomor HP penjual hanya tampil ke pembeli yang sudah mengajukan transaksi atas barang tersebut. Nomor HP tidak pernah tampil di katalog atau halaman publik.
- **Akun admin:** memakai email @telkomuniversity.ac.id dan dibuat manual di database, tidak lewat halaman registrasi.
- **Status barang:** Tersedia (tampil di katalog), Dipesan (ada transaksi Diterima Penjual), Terjual (transaksi Selesai).
- **Hapus barang:** barang dengan transaksi berstatus Diajukan atau Diterima Penjual tidak bisa dihapus.
- **Kategori dan kondisi barang:** dipilih dari daftar tetap di bawah.
- **Login:** memakai email dan password. OTP konfirmasi email hanya dipakai sekali saat registrasi.

### Daftar kategori dan kondisi barang

| Kategori | Kondisi |
| --- | --- |
| Elektronik | Seperti Baru |
| Perabot Kos | Baik |
| Buku dan Alat Tulis | Cukup |
| Pakaian | Perlu Perbaikan |
| Peralatan Dapur |  |
| Lainnya |  |

### Titik COD

Titik COD dibatasi di area dalam kampus Telkom University. Nomor peta mengacu pada peta kampus resmi.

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

## Model data

Tabel diturunkan dari 10 class di class diagram tim SA. Class Registrasi dan Login ditangani Supabase Auth, sedangkan class Penjual, Pembeli, dan Admin digabung ke tabel `profiles` dengan kolom peran.

| Tabel | Kolom utama | Asal class | Catatan |
| --- | --- | --- | --- |
| `auth.users` (Supabase) | id, email, password, status verifikasi | Registrasi, Login | Dikelola Supabase Auth, termasuk OTP dan sesi |
| `profiles` | id (= auth.users.id), nama, email, no\_hp, role (`mahasiswa` / `admin`), rating\_rata\_rata, created\_at | Penjual, Pembeli, Admin | Satu baris per akun |
| `barang` | id, penjual\_id, nama, kategori, kondisi, foto\_url, deskripsi, harga, status (`tersedia` / `dipesan` / `terjual`), created\_at, updated\_at | Barang | foto\_url menunjuk objek di Cloudflare R2 |
| `titik_cod` | id, nama\_lokasi, gedung | TitikCOD | Data awal diisi tim (seed) |
| `transaksi` | id, barang\_id, pembeli\_id, penjual\_id, titik\_cod\_id, status (`diajukan` / `diterima_penjual` / `selesai` / `dibatalkan`), created\_at, updated\_at | Transaksi |  |
| `rating` | id, transaksi\_id (unik), pembeli\_id, penjual\_id, nilai (1 sampai 5), ulasan, created\_at | Rating | Trigger memperbarui `profiles.rating_rata_rata` |
| `laporan` | id, pelapor\_id, terlapor\_id, transaksi\_id (opsional), kronologi, bukti\_url, status (`menunggu` / `diproses` / `selesai` / `ditolak`), catatan\_admin, created\_at, updated\_at | Laporan | bukti\_url menunjuk objek di R2 |

Operasi class diagram dipetakan ke server action atau API route Next.js dengan nama yang sama, misalnya `tambahBarang()`, `ubahBarang()`, `hapusBarang()`, `cariBarang()`, `buatDeskripsiAI()`, `sarankanHargaAI()`, `ajukanTransaksi()`, `konfirmasiTransaksi()`, `beriRating()`, `kirimLaporan()`, `tindakLanjutiLaporan()`, `pilihTitikCOD()`.

## Arsitektur dan tech stack

Aplikasi Next.js dan 9router berjalan di VPS yang sama, Supabase menangani database dan autentikasi, dan Cloudflare R2 menyimpan foto. Port 9router tidak dibuka ke publik karena aplikasi memanggilnya lewat localhost.

| Lapisan | Teknologi | Peran |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript | Halaman, server action, API route |
| Tampilan | Tailwind CSS + shadcn/ui | Komponen UI responsif |
| PWA | `app/manifest.ts` + Serwist | Install ke home screen, cache aset. Build memakai `next build --webpack` karena Serwist belum mendukung Turbopack |
| Database | Supabase Postgres + Row Level Security | Data aplikasi dan pembatasan akses per pengguna |
| Autentikasi | Supabase Auth + Resend (custom SMTP) | Registrasi, OTP verifikasi email kampus, login, logout |
| Penyimpanan foto | Cloudflare R2 | Foto barang dan bukti laporan, diunggah langsung dari browser lewat presigned URL |
| AI | `oc/deepseek-v4.1-flash-free` (DeepSeek V4.1 Flash) lewat 9router di VPS (endpoint OpenAI compatible) + Vercel AI SDK | Deskripsi dan saran harga dari teks dan foto barang |
| Hosting | VPS: Next.js standalone (PM2 atau Docker) di belakang Caddy | HTTPS otomatis di preloved.reubenjanuardi.my.id |

### Alur unggah foto

1. Browser mengompres foto.
2. Browser meminta presigned URL `PUT` ke API route Next.js (hanya untuk pengguna login).
3. Browser mengunggah foto langsung ke R2.
4. URL publik foto (lewat custom domain R2) disimpan di tabel `barang` atau `laporan`.

### Alur fitur AI (UC-03 langkah 4 sampai 6)

1. Browser mengirim nama, kategori, kondisi, dan URL foto ke API route `/api/ai/barang`.
2. API route memanggil 9router di `http://localhost:20128/v1` memakai model `oc/deepseek-v4.1-flash-free`, yang menerima input teks dan gambar. Provider di 9router yang melayani model ini harus menerima gambar, dan fallback 9router tidak boleh beralih ke model teks saja.
3. 9router tidak mendukung `responseFormat` JSON-schema (`cbai/deepseek-v4.1-flash` juga mengabaikan instruksi JSON), jadi model diminta membalas baris `HARGA: <angka>` lalu deskripsi, dan API route mem-parse hasilnya menjadi deskripsi dan saran harga Rupiah.
4. Jika gagal atau melewati batas waktu, API route mengembalikan error dan form beralih ke pengisian manual (alternate flow 5a).

### Konfigurasi wajib

- Custom SMTP Resend di Supabase, karena pengirim bawaan Supabase hanya mengirim ke anggota tim project dan dibatasi 2 email per jam.
- CORS bucket R2 mengizinkan domain aplikasi untuk metode `PUT`.
- Custom domain publik img.preloved.reubenjanuardi.my.id untuk bucket R2 (DNS domain sudah dikelola di Cloudflare), supaya foto bisa ditampilkan dan dibaca model AI.
- Environment variable rahasia (Supabase service key, kredensial R2, API key 9router) hanya di server, tanpa awalan `NEXT_PUBLIC_`.
- Project Supabase free tier dipakai rutin, karena project yang tidak aktif seminggu akan di-pause.

## Peta halaman

Beranda, pencarian, dan detail barang bisa dibuka tanpa login (hanya lihat). Halaman lain wajib sesi login (NFR Keamanan). Tombol aksi di halaman publik, misalnya ajukan transaksi, mengarahkan pengunjung ke login terlebih dahulu.

| Route | Halaman | Akses | Use case |
| --- | --- | --- | --- |
| `/register` | Registrasi dan input kode OTP | Publik | UC-01 |
| `/login` | Login | Publik | UC-02 |
| `/` | Beranda dan katalog barang terbaru | Publik | UC-06 |
| `/cari` | Pencarian nama dan filter kategori | Publik | UC-06 |
| `/barang/[id]` | Detail barang dan rating penjual (publik); ajukan transaksi dan nomor HP penjual (mahasiswa login) | Publik / Mahasiswa | UC-07, UC-08 |
| `/jual` | Form tambah barang dengan tombol "Buat dengan AI" | Mahasiswa | UC-03 |
| `/barang-saya` | Daftar barang milik penjual, ubah dan hapus | Mahasiswa | UC-04, UC-05 |
| `/transaksi` | Daftar transaksi sebagai pembeli dan penjual, terima, tolak, batalkan, konfirmasi barang diterima, beri rating | Mahasiswa | UC-07, UC-09, UC-10 |
| `/lapor` | Form laporan penipuan | Mahasiswa | UC-11 |
| `/profil` | Profil, nomor HP, rating, logout | Mahasiswa | UC-02 |
| `/admin/laporan` | Dasbor laporan, ubah status, catatan tindak lanjut | Admin | UC-12 |

## Verifikasi

Prototype dianggap selesai jika 12 test case dari materi tim SA lolos.

| ID | Kebutuhan | Jenis uji | Skenario uji | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| TC-01 | FR-01 | Black box | Daftar dengan email @gmail.com, lalu dengan email @student.telkomuniversity.ac.id | Email non kampus ditolak; email kampus menerima kode verifikasi |
| TC-02 | FR-02 | Black box | Login dengan akun terverifikasi, lalu logout | Masuk ke beranda; setelah logout sesi berakhir |
| TC-03 | FR-03 | Black box | Unggah foto, isi data, klik "Buat dengan AI", lalu "Simpan" | Saran deskripsi dan harga muncul, bisa diedit, dan barang tampil di katalog |
| TC-04 | FR-04 | Black box | Ubah harga sebuah barang, lalu hapus barang tersebut | Perubahan tersimpan; barang yang dihapus hilang dari katalog |
| TC-05 | FR-05 | Black box | Cari "kipas angin" dengan kategori Elektronik | Hanya barang yang sesuai yang tampil |
| TC-06 | FR-06 | Black box | Ajukan transaksi dan pilih titik COD | Hanya titik di area kampus yang tersedia; transaksi tersimpan |
| TC-07 | FR-07 | Black box | Pembeli menekan "Barang Diterima" | Status transaksi berubah menjadi Selesai |
| TC-08 | FR-08 | Black box | Beri rating sebelum dan sesudah transaksi selesai | Rating hanya bisa diberikan setelah transaksi Selesai |
| TC-09 | FR-09 | Black box | Kirim laporan beserta bukti | Laporan masuk ke admin dengan status Menunggu |
| TC-10 | Performa | Performance test | Ukur waktu muat beranda, katalog, dan detail barang lewat jaringan 4G dengan Lighthouse | Setiap halaman termuat ≤ 3 detik |
| TC-11 | Keamanan | Security test | Tanpa login: buka beranda, cari, dan detail barang, lalu buka `/jual`, `/transaksi`, dan tekan ajukan transaksi; kemudian coba masuk dengan email non kampus | Katalog, pencarian, dan detail barang bisa dilihat tanpa nomor HP penjual; halaman aksi diarahkan ke login; email non kampus ditolak |
| TC-12 | Ketersediaan | Compatibility test | Buka dan pasang PWA di Android, iOS, dan laptop pada Chrome, Safari, Firefox, dan Edge | Aplikasi berjalan normal di semua kombinasi |

Tambahan untuk aturan bisnis baru: uji alternate flow 5a dengan mematikan 9router (form harus beralih ke isian manual), dan pastikan nomor HP penjual tidak tampil sebelum transaksi diajukan.

## Risiko dan pertanyaan terbuka

### Risiko

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Email OTP ke domain kampus masuk spam atau ditolak | Registrasi gagal saat demo | Verifikasi domain pengirim di Resend, tes ke email kampus sejak awal, siapkan akun demo yang sudah terverifikasi |
| 9router lambat, mati, model tidak mendukung gambar, atau model mengabaikan format balasan | Fitur AI gagal | Batas waktu di API route, alternate flow 5a, uji model sebelum demo |
| 9router tersambung ke akun langganan pribadi (misalnya Claude Code, Codex, Copilot) | Melanggar ketentuan layanan provider dan akun bisa diblokir | Arahkan model aplikasi ke provider berbasis API key atau model gratis yang boleh dipakai untuk aplikasi |
| Project Supabase free tier di-pause | Aplikasi tidak bisa diakses | Pakai aplikasi beberapa hari sebelum acara |
| RAM VPS kecil | `next build` gagal | Build di laptop atau GitHub Actions, kirim hasil ke VPS |
| Internet lokasi acara bermasalah | Demo terhenti | Siapkan video rekaman demo sebagai cadangan |

### Pertanyaan terbuka

- [x] Domain aplikasi: preloved.reubenjanuardi.my.id
- [x] Model AI: `oc/deepseek-v4.1-flash-free` lewat 9router (DeepSeek V4.1 Flash; `cbai/...` ditolak karena mengabaikan format)
- [x] Daftar kategori dan kondisi barang (lihat Aturan bisnis)
- [x] Titik COD di area dalam kampus (lihat Aturan bisnis)
- [x] Status barang Tersedia, Dipesan, Terjual
- [x] Barang dengan transaksi aktif tidak bisa dihapus
- [x] Login email dan password, OTP hanya saat registrasi
- [x] Domain foto R2: img.preloved.reubenjanuardi.my.id (DNS di Cloudflare)
- [x] Pengunjung tanpa login boleh menjelajah katalog, pencarian, dan detail barang; semua aksi wajib login
