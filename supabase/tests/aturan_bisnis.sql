-- Uji aturan bisnis di Postgres polos (tanpa Supabase).
-- Jalankan: bash supabase/tests/run.sh
\set ON_ERROR_STOP 1
\set QUIET 1

-- ---- stub minimal Supabase ----
create role anon nologin; create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;

\i /migrations/20261207000000_init.sql
\i /migrations/20261207010000_explore_publik.sql
\i /migrations/20261207020000_admin_domain.sql

-- otomatis di Supabase via default privileges; di sini manual
grant select, insert, delete on barang, laporan to authenticated;
grant select on titik_cod, transaksi, rating to authenticated;

create function expect_error(sql text, pesan text) returns void language plpgsql as $$
begin
  begin execute sql; exception when others then
    if sqlerrm not like '%' || pesan || '%' then raise exception 'Error salah: % (harap: %)', sqlerrm, pesan; end if;
    return;
  end;
  raise exception 'Harusnya gagal: %', sql;
end $$;
grant execute on function expect_error to authenticated;

-- ---- TC-01: domain kampus ----
select expect_error($$insert into auth.users (email) values ('a@gmail.com')$$, 'Hanya email');

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'penjual@student.telkomuniversity.ac.id', '{"nama":"Penjual","no_hp":"0811"}'),
  ('00000000-0000-0000-0000-00000000000b', 'pembeli@student.telkomuniversity.ac.id', '{"nama":"Pembeli"}'),
  ('00000000-0000-0000-0000-00000000000c', 'pembeli2@student.telkomuniversity.ac.id', '{}');
-- staf kampus boleh ada, tapi role default mahasiswa; admin dinaikkan lewat service key
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000ad', 'admin@telkomuniversity.ac.id', '{"nama":"Admin"}');
do $$ begin assert (select role from profiles where email = 'admin@telkomuniversity.ac.id') = 'mahasiswa'; end $$;
update profiles set role = 'admin' where email = 'admin@telkomuniversity.ac.id';
do $$ begin assert (select role from profiles where email = 'admin@telkomuniversity.ac.id') = 'admin'; end $$;

-- ---- sebagai penjual ----
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select expect_error($$select no_hp from profiles$$, 'permission denied');
do $$ begin assert (select no_hp from profil_saya()) = '0811'; end $$;
select expect_error($$update profiles set role = 'admin'$$, 'permission denied');
insert into barang (id, penjual_id, nama, kategori, kondisi, foto_url, deskripsi, harga) values
  ('10000000-0000-0000-0000-000000000001', auth.uid(), 'Kipas Angin Cosmos', 'Elektronik', 'Baik', 'https://x/1.webp', 'Masih dingin', 75000),
  ('10000000-0000-0000-0000-000000000002', auth.uid(), 'Rak Buku', 'Perabot Kos', 'Cukup', 'https://x/2.webp', 'Kayu', 50000);
update barang set harga = 70000 where id = '10000000-0000-0000-0000-000000000001';           -- TC-04 ubah
select expect_error($$update barang set status = 'terjual'$$, 'permission denied');
select expect_error($$select ajukan_transaksi('10000000-0000-0000-0000-000000000001', 1::smallint)$$, 'barang sendiri');

-- ---- sebagai pembeli lain: tidak bisa ubah/hapus barang orang ----
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
update barang set harga = 1;
delete from barang where id = '10000000-0000-0000-0000-000000000002';
reset role;
do $$ begin assert (select count(*) from barang) = 2 and (select harga from barang where id = '10000000-0000-0000-0000-000000000001') = 70000; end $$;

-- ---- TC-06: ajukan transaksi ----
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin assert kontak_penjual('10000000-0000-0000-0000-000000000001') is null, 'no_hp bocor sebelum ajukan'; end $$;
select expect_error($$select ajukan_transaksi('10000000-0000-0000-0000-000000000001', 3::smallint)$$, 'Titik COD tidak valid');
select ajukan_transaksi('10000000-0000-0000-0000-000000000001', 1::smallint) \gset t1_
do $$ begin assert kontak_penjual('10000000-0000-0000-0000-000000000001') = '0811'; end $$;
select expect_error($$insert into transaksi (pembeli_id, penjual_id, titik_cod_id) values (auth.uid(), auth.uid(), 1)$$, 'permission denied');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select ajukan_transaksi('10000000-0000-0000-0000-000000000001', 8::smallint) \gset t2_

-- ---- TC-04: tidak bisa hapus barang dengan transaksi aktif ----
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
delete from barang where id = '10000000-0000-0000-0000-000000000001';
do $$ begin assert exists (select 1 from barang where id = '10000000-0000-0000-0000-000000000001'); end $$;
delete from barang where id = '10000000-0000-0000-0000-000000000002';
do $$ begin assert not exists (select 1 from barang where id = '10000000-0000-0000-0000-000000000002'); end $$;

-- penjual terima t1 -> t2 otomatis batal, barang dipesan
select terima_transaksi(:'t1_ajukan_transaksi');
reset role;
do $$ begin
  assert (select status from barang where id = '10000000-0000-0000-0000-000000000001') = 'dipesan';
  assert (select count(*) from transaksi where status = 'dibatalkan') = 1;
end $$;

-- ---- TC-08 (sebelum) + TC-07 ----
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select expect_error(format($$select beri_rating(%L, 5::smallint, '')$$, :'t1_ajukan_transaksi'), 'setelah transaksi Selesai');
select konfirmasi_transaksi(:'t1_ajukan_transaksi');
select beri_rating(:'t1_ajukan_transaksi', 4::smallint, 'Mantap');
select expect_error(format($$select beri_rating(%L, 5::smallint, '')$$, :'t1_ajukan_transaksi'), 'duplicate');
reset role;
do $$ begin
  assert (select status from transaksi where id = (select id from transaksi where status <> 'dibatalkan')) = 'selesai';
  assert (select status from barang where id = '10000000-0000-0000-0000-000000000001') = 'terjual';
  assert (select rating_rata_rata from profiles where email like 'penjual%') = 4.0;
end $$;

-- ---- batal setelah diterima -> barang tersedia lagi ----
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into barang (id, penjual_id, nama, kategori, kondisi, foto_url, deskripsi, harga) values
  ('10000000-0000-0000-0000-000000000003', auth.uid(), 'Panci', 'Peralatan Dapur', 'Baik', 'https://x/3.webp', 'Panci', 30000);
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select ajukan_transaksi('10000000-0000-0000-0000-000000000003', 14::smallint) \gset t3_
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select terima_transaksi(:'t3_ajukan_transaksi');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select batalkan_transaksi(:'t3_ajukan_transaksi');
reset role;
do $$ begin assert (select status from barang where id = '10000000-0000-0000-0000-000000000003') = 'tersedia'; end $$;

-- ---- TC-09 + UC-12 ----
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select expect_error($$insert into laporan (pelapor_id, terlapor_id, kronologi, bukti_url, status) values (auth.uid(), '00000000-0000-0000-0000-00000000000a', 'Barang tidak sesuai deskripsi sama sekali', 'https://x/b.webp', 'selesai')$$, 'row-level security');
insert into laporan (id, pelapor_id, terlapor_id, kronologi, bukti_url) values
  ('20000000-0000-0000-0000-000000000001', auth.uid(), '00000000-0000-0000-0000-00000000000a', 'Barang tidak sesuai deskripsi sama sekali', 'https://x/b.webp');
select expect_error($$select tindak_lanjuti_laporan('20000000-0000-0000-0000-000000000001', 'selesai', 'x')$$, 'Hanya admin');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
do $$ begin assert (select count(*) from laporan) = 0, 'laporan orang lain terlihat'; end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000ad';
do $$ begin assert (select status from laporan) = 'menunggu'; end $$;
select tindak_lanjuti_laporan('20000000-0000-0000-0000-000000000001', 'diproses', 'Sedang dicek');
reset role;
do $$ begin assert (select status from laporan) = 'diproses'; end $$;

-- ---- pengunjung tanpa login: hanya lihat barang tersedia, tidak bisa aksi apa pun ----
grant execute on function expect_error to anon;
set role anon;
do $$ begin
  assert (select count(*) from barang) = 1, 'anon harus hanya melihat barang tersedia';
  assert (select nama from profiles where id = '00000000-0000-0000-0000-00000000000a') = 'Penjual';
  assert (select count(*) from rating) = 1;
end $$;
select expect_error($$select email from profiles$$, 'permission denied');
select expect_error($$select no_hp from profiles$$, 'permission denied');
select expect_error($$select ulasan from rating$$, 'permission denied');
select expect_error($$select * from transaksi$$, 'permission denied');
select expect_error($$select * from laporan$$, 'permission denied');
select expect_error($$select kontak_penjual('10000000-0000-0000-0000-000000000003')$$, 'permission denied');
select expect_error($$select ajukan_transaksi('10000000-0000-0000-0000-000000000003', 1::smallint)$$, 'permission denied');
select expect_error($$insert into barang (penjual_id, nama, kategori, kondisi, foto_url, deskripsi, harga) values ('00000000-0000-0000-0000-00000000000a', 'Hack', 'Lainnya', 'Baik', 'x', 'x', 1)$$, 'permission denied');
reset role;

\echo 'SEMUA UJI LULUS'
