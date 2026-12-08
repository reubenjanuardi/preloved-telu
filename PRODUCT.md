# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

PWA installable (Android, iOS, laptop; Chrome, Safari, Firefox, Edge). Mobile first; sebagian besar pemakaian terjadi di HP, sering dalam mode standalone tanpa tombol back browser.

## Users

- **Mahasiswa Telkom University** (email @student.telkomuniversity.ac.id). Satu akun berperan sebagai penjual dan pembeli.
  - Penjual: mahasiswa yang lulus atau pindah kos dan punya barang bekas tidak terpakai. Tugasnya memasang barang dengan cepat tanpa repot menulis deskripsi dan menentukan harga.
  - Pembeli: terutama mahasiswa baru yang butuh barang murah (perabot kos, elektronik, buku, peralatan dapur). Tugasnya menemukan barang, mengajukan COD, lalu mengonfirmasi barang diterima.
- **Pengunjung tanpa login:** boleh menjelajah katalog, pencarian, dan detail barang; semua aksi wajib login.
- **Admin kampus** (@telkomuniversity.ac.id, akun dibuat manual): meninjau dan menindaklanjuti laporan penipuan.

## Product Purpose

Wadah jual beli barang preloved yang terpusat, mudah dicari, dan aman khusus antar mahasiswa Telkom University, menggantikan info jual beli yang tersebar di grup WhatsApp dan Instagram.

Dibangun sebagai prototype studi kasus untuk knowledge sharing session "The Intelligence Era: Analyze Deeper and Build Faster with AI" (sesi Coaching Web Dev), dengan UC-03 (tambah barang dengan AI) sebagai alur utama demo. Kualitasnya harus layak dipakai mahasiswa sungguhan, bukan sekadar mockup demo.

Sukses: 12 test case TC-01 sampai TC-12 di PRD lolos, setiap halaman termuat ≤ 3 detik lewat 4G, dan demo UC-03 berjalan mulus.

## Positioning

Hanya untuk mahasiswa Tel-U yang terverifikasi email kampus, transaksi COD di titik-titik dalam kampus, dan AI yang menyusun deskripsi serta menyarankan harga dari foto dan kondisi barang. Marketplace umum atau grup WhatsApp tidak bisa menjanjikan lingkaran pengguna sesama kampus yang sama.

## Operating Context

- Alur jual: unggah foto, isi nama/kategori/kondisi, "Buat dengan AI", edit saran, "Simpan". Jika AI gagal, isi manual (alternate flow 5a).
- Alur beli: cari atau jelajah katalog, ajukan transaksi dan pilih titik COD, penjual menerima atau menolak, bertemu di kampus, pembeli menekan "Barang Diterima", lalu memberi rating.
- Status transaksi: Diajukan, Diterima Penjual, Selesai, Dibatalkan. Status barang: Tersedia, Dipesan, Terjual. Status laporan: Menunggu, Diproses, Selesai, Ditolak.
- 12 titik COD resmi di dalam kampus (nomor mengacu peta kampus resmi), misalnya Lobby TULT, Open Library, Kantin Teknik. Daftar lengkap di PRD.
- Kontak lanjutan lewat WhatsApp penjual, yang hanya tampil setelah transaksi diajukan.

## Capabilities and Constraints

- FR-01 sampai FR-09 dan NFR Performa, Keamanan, Ketersediaan; lihat `PRD PreLoved Tel-U.md`.
- Kategori tetap: Elektronik, Perabot Kos, Buku dan Alat Tulis, Pakaian, Peralatan Dapur, Lainnya. Kondisi tetap: Seperti Baru, Baik, Cukup, Perlu Perbaikan.
- Nomor HP penjual tidak pernah tampil di katalog atau halaman publik.
- Barang dengan transaksi Diajukan atau Diterima Penjual tidak bisa dihapus.
- Login email dan password; OTP hanya saat registrasi (panjang kode mengikuti Supabase, 6 sampai 10 digit).
- Stack: Next.js 16 (App Router, build `--webpack` untuk Serwist), Tailwind CSS + shadcn/ui (base-ui), Supabase, Cloudflare R2, 9router + AI SDK. Hosting di VPS, domain preloved.reubenjanuardi.my.id.
- Belum ada pembayaran online; semua transaksi COD.

## Brand Commitments

- Nama: **PreLoved Tel-U**. Tampilan bebas punya identitas sendiri; merah Telkom University bukan komitmen wajib.
- Bahasa Indonesia, nada santai antar teman kampus dengan "kamu", tetap jelas dan sopan. Istilah produk dari analisis SA dipakai apa adanya (COD, titik COD, Barang Diterima, Laporkan Penipuan).

## Evidence on Hand

- Dokumen analisis tim SA: kuesioner 412 responden (K1 sampai K12), use case, activity dan class diagram, test case. Ringkasan di `IDEA.md` dan `PRD PreLoved Tel-U.md`.
- Belum ada pengguna, testimoni, angka transaksi, atau logo mitra. Jangan mengarang testimoni, jumlah pengguna, statistik, atau klaim keamanan di luar fakta FR/NFR.

## Product Principles

- **Kampus dulu.** Setiap keputusan menjaga lingkaran tertutup mahasiswa Tel-U: verifikasi email kampus, COD di dalam kampus, data pribadi tidak bocor ke publik.
- **Jual dalam satu menit.** Memasang barang harus lebih cepat daripada menulis postingan di grup WhatsApp; AI membantu, tetapi penjual tetap memegang keputusan akhir.
- **Status selalu jelas.** Pembeli dan penjual selalu tahu posisi transaksi dan langkah berikutnya.
- **Ringan di HP.** Halaman ≤ 3 detik lewat 4G dan terasa seperti aplikasi saat di-install sebagai PWA.
- **Tetap jalan saat AI gagal.** Fitur AI tidak pernah menjadi satu-satunya jalan untuk menyelesaikan tugas.

## Accessibility & Inclusion

- Dipakai dengan satu tangan di HP: tap target minimal 44 px, input berukuran ≥ 16 px agar iOS tidak zoom, safe area iPhone dihormati.
- Kontras teks memenuhi WCAG AA; status tidak dibedakan oleh warna saja.
