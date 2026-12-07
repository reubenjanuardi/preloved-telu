-- Pengunjung tanpa login boleh menjelajah katalog, pencarian, dan detail barang (hanya baca).
-- Semua aksi (jual, ajukan transaksi, rating, lapor) tetap wajib login. Email & no_hp tetap tertutup (K11).

grant select (id, nama, rating_rata_rata) on profiles to anon;
create policy profiles_select_anon on profiles for select to anon using (true);

grant select on barang to anon;
create policy barang_select_anon on barang for select to anon using (status = 'tersedia');

grant select (id, penjual_id, nilai) on rating to anon;
create policy rating_select_anon on rating for select to anon using (true);
