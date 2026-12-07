-- PreLoved Tel-U: skema, RLS, aturan bisnis, seed titik COD.

create type kategori_barang as enum ('Elektronik','Perabot Kos','Buku dan Alat Tulis','Pakaian','Peralatan Dapur','Lainnya');
create type kondisi_barang as enum ('Seperti Baru','Baik','Cukup','Perlu Perbaikan');
create type status_barang as enum ('tersedia','dipesan','terjual');
create type status_transaksi as enum ('diajukan','diterima_penjual','selesai','dibatalkan');
create type status_laporan as enum ('menunggu','diproses','selesai','ditolak');

-- ---------- tabel ----------
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  nama text not null,
  email text not null unique,
  no_hp text,
  role text not null default 'mahasiswa' check (role in ('mahasiswa','admin')),
  rating_rata_rata numeric(2,1),
  created_at timestamptz not null default now()
);

create table barang (
  id uuid primary key default gen_random_uuid(),
  penjual_id uuid not null references profiles on delete cascade,
  nama text not null check (length(nama) between 3 and 100),
  kategori kategori_barang not null,
  kondisi kondisi_barang not null,
  foto_url text not null,
  deskripsi text not null check (length(deskripsi) between 1 and 2000),
  harga integer not null check (harga between 0 and 100000000),
  status status_barang not null default 'tersedia',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index barang_katalog_idx on barang (status, kategori, created_at desc);
create index barang_penjual_idx on barang (penjual_id);

create table titik_cod (
  id smallint primary key,            -- nomor peta resmi Tel-U
  nama_lokasi text not null,
  gedung text not null
);

create table transaksi (
  id uuid primary key default gen_random_uuid(),
  barang_id uuid references barang on delete set null,
  pembeli_id uuid not null references profiles on delete cascade,
  penjual_id uuid not null references profiles on delete cascade,
  titik_cod_id smallint not null references titik_cod,
  status status_transaksi not null default 'diajukan',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (pembeli_id <> penjual_id)
);
-- satu pengajuan aktif per pembeli per barang
create unique index transaksi_aktif_unik on transaksi (barang_id, pembeli_id)
  where status in ('diajukan','diterima_penjual');

create table rating (
  id uuid primary key default gen_random_uuid(),
  transaksi_id uuid not null unique references transaksi on delete cascade,
  pembeli_id uuid not null references profiles on delete cascade,
  penjual_id uuid not null references profiles on delete cascade,
  nilai smallint not null check (nilai between 1 and 5),
  ulasan text check (length(ulasan) <= 500),
  created_at timestamptz not null default now()
);

create table laporan (
  id uuid primary key default gen_random_uuid(),
  pelapor_id uuid not null references profiles on delete cascade,
  terlapor_id uuid not null references profiles on delete cascade,
  transaksi_id uuid references transaksi on delete set null,
  kronologi text not null check (length(kronologi) between 20 and 3000),
  bukti_url text not null,
  status status_laporan not null default 'menunggu',
  catatan_admin text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (pelapor_id <> terlapor_id)
);

-- ---------- helper ----------
create function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger barang_updated before update on barang for each row execute function set_updated_at();
create trigger transaksi_updated before update on transaksi for each row execute function set_updated_at();
create trigger laporan_updated before update on laporan for each row execute function set_updated_at();

create function is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

-- FR-01 / K1: mahasiswa hanya @student.telkomuniversity.ac.id. Admin @telkomuniversity.ac.id
-- hanya lewat scripts/buat-admin.mjs (service key, app_metadata.role = 'admin'); signUp publik tidak bisa set app_metadata.
create function handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_admin boolean := coalesce(new.raw_app_meta_data->>'role', '') = 'admin';
begin
  if not (lower(new.email) ~ '@student\.telkomuniversity\.ac\.id$'
          or (v_admin and lower(new.email) ~ '@telkomuniversity\.ac\.id$')) then
    raise exception 'Hanya email @student.telkomuniversity.ac.id yang boleh mendaftar';
  end if;
  insert into public.profiles (id, nama, email, no_hp, role)
  values (new.id,
          coalesce(nullif(new.raw_user_meta_data->>'nama',''), split_part(new.email,'@',1)),
          lower(new.email),
          nullif(new.raw_user_meta_data->>'no_hp',''),
          case when v_admin then 'admin' else 'mahasiswa' end);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- FR-08: rata-rata rating penjual
create function update_rating_penjual() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles p
     set rating_rata_rata = (select round(avg(nilai)::numeric, 1) from public.rating where penjual_id = p.id)
   where p.id = coalesce(new.penjual_id, old.penjual_id);
  return null;
end $$;
create trigger rating_changed after insert or delete on rating
  for each row execute function update_rating_penjual();

-- ---------- RLS ----------
alter table profiles enable row level security;
alter table barang enable row level security;
alter table titik_cod enable row level security;
alter table transaksi enable row level security;
alter table rating enable row level security;
alter table laporan enable row level security;

-- K11: email & no_hp tidak bisa dibaca langsung; lewat fungsi profil_saya() / kontak_penjual().
revoke all on profiles from anon, authenticated;
grant select (id, nama, role, rating_rata_rata, created_at) on profiles to authenticated;
grant update (nama, no_hp) on profiles to authenticated;
create policy profiles_select on profiles for select to authenticated using (true);
create policy profiles_update on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

revoke all on barang, titik_cod, transaksi, rating, laporan from anon;

create policy barang_select on barang for select to authenticated using (
  status = 'tersedia' or penjual_id = auth.uid()
  or exists (select 1 from transaksi t where t.barang_id = barang.id and t.pembeli_id = auth.uid())
);
create policy barang_insert on barang for insert to authenticated
  with check (penjual_id = auth.uid() and status = 'tersedia');
-- status hanya diubah lewat fungsi transaksi (security definer)
revoke update on barang from authenticated;
grant update (nama, kategori, kondisi, foto_url, deskripsi, harga) on barang to authenticated;
create policy barang_update on barang for update to authenticated
  using (penjual_id = auth.uid()) with check (penjual_id = auth.uid());
-- FR-04: tidak bisa hapus jika ada transaksi aktif
create policy barang_delete on barang for delete to authenticated using (
  penjual_id = auth.uid()
  and not exists (select 1 from transaksi t where t.barang_id = barang.id and t.status in ('diajukan','diterima_penjual'))
);

create policy titik_cod_select on titik_cod for select to authenticated using (true);
revoke insert, update, delete on titik_cod from authenticated;

-- transaksi hanya dibuat/diubah lewat fungsi di bawah
create policy transaksi_select on transaksi for select to authenticated
  using (pembeli_id = auth.uid() or penjual_id = auth.uid() or is_admin());
revoke insert, update, delete on transaksi from authenticated;

create policy rating_select on rating for select to authenticated using (true);
revoke insert, update, delete on rating from authenticated;

create policy laporan_select on laporan for select to authenticated using (pelapor_id = auth.uid() or is_admin());
create policy laporan_insert on laporan for insert to authenticated
  with check (pelapor_id = auth.uid() and status = 'menunggu' and catatan_admin is null);
revoke update, delete on laporan from authenticated;

-- ---------- operasi (nama mengikuti class diagram) ----------
create function profil_saya() returns table (id uuid, nama text, email text, no_hp text, role text, rating_rata_rata numeric)
language sql stable security definer set search_path = '' as $$
  select id, nama, email, no_hp, role, rating_rata_rata from public.profiles where id = auth.uid()
$$;

-- Nomor HP penjual hanya untuk pembeli yang sudah mengajukan transaksi atas barang itu.
create function kontak_penjual(p_barang_id uuid) returns text
language sql stable security definer set search_path = '' as $$
  select p.no_hp from public.transaksi t join public.profiles p on p.id = t.penjual_id
   where t.barang_id = p_barang_id and t.pembeli_id = auth.uid() and t.status <> 'dibatalkan'
   limit 1
$$;

-- UC-07 + UC-08 (FR-06)
create function ajukan_transaksi(p_barang_id uuid, p_titik_cod_id smallint) returns uuid
language plpgsql security definer set search_path = '' as $$
declare b public.barang; v_id uuid;
begin
  select * into b from public.barang where id = p_barang_id for update;
  if b.id is null or b.status <> 'tersedia' then raise exception 'Barang tidak tersedia'; end if;
  if b.penjual_id = auth.uid() then raise exception 'Tidak bisa membeli barang sendiri'; end if;
  if not exists (select 1 from public.titik_cod where id = p_titik_cod_id) then raise exception 'Titik COD tidak valid'; end if;
  insert into public.transaksi (barang_id, pembeli_id, penjual_id, titik_cod_id)
  values (b.id, auth.uid(), b.penjual_id, p_titik_cod_id) returning id into v_id;
  return v_id;
end $$;

-- Penjual: terima. Barang jadi dipesan; pengajuan lain atas barang itu otomatis dibatalkan.
create function terima_transaksi(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.transaksi;
begin
  select * into t from public.transaksi where id = p_id for update;
  if t.id is null or t.penjual_id <> auth.uid() or t.status <> 'diajukan' then raise exception 'Transaksi tidak bisa diterima'; end if;
  update public.transaksi set status = 'diterima_penjual' where id = p_id;
  update public.transaksi set status = 'dibatalkan' where barang_id = t.barang_id and id <> p_id and status = 'diajukan';
  update public.barang set status = 'dipesan' where id = t.barang_id;
end $$;

-- Penjual menolak / salah satu pihak membatalkan sebelum Selesai.
create function batalkan_transaksi(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.transaksi;
begin
  select * into t from public.transaksi where id = p_id for update;
  if t.id is null or auth.uid() not in (t.pembeli_id, t.penjual_id) or t.status not in ('diajukan','diterima_penjual') then
    raise exception 'Transaksi tidak bisa dibatalkan';
  end if;
  update public.transaksi set status = 'dibatalkan' where id = p_id;
  if t.status = 'diterima_penjual' then
    update public.barang set status = 'tersedia' where id = t.barang_id;
  end if;
end $$;

-- UC-09 (FR-07)
create function konfirmasi_transaksi(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.transaksi;
begin
  select * into t from public.transaksi where id = p_id for update;
  if t.id is null or t.pembeli_id <> auth.uid() or t.status <> 'diterima_penjual' then raise exception 'Transaksi tidak bisa dikonfirmasi'; end if;
  update public.transaksi set status = 'selesai' where id = p_id;
  update public.barang set status = 'terjual' where id = t.barang_id;
end $$;

-- UC-10 (FR-08)
create function beri_rating(p_transaksi_id uuid, p_nilai smallint, p_ulasan text) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.transaksi;
begin
  select * into t from public.transaksi where id = p_transaksi_id;
  if t.id is null or t.pembeli_id <> auth.uid() then raise exception 'Transaksi tidak ditemukan'; end if;
  if t.status <> 'selesai' then raise exception 'Rating hanya bisa setelah transaksi Selesai'; end if;
  insert into public.rating (transaksi_id, pembeli_id, penjual_id, nilai, ulasan)
  values (t.id, t.pembeli_id, t.penjual_id, p_nilai, nullif(trim(p_ulasan), ''));
end $$;

-- UC-12 (FR-09)
create function tindak_lanjuti_laporan(p_id uuid, p_status status_laporan, p_catatan text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  if p_status = 'menunggu' then raise exception 'Status tidak valid'; end if;
  update public.laporan set status = p_status, catatan_admin = nullif(trim(p_catatan), '') where id = p_id;
  if not found then raise exception 'Laporan tidak ditemukan'; end if;
end $$;

revoke execute on all functions in schema public from anon, public;
grant execute on function is_admin, profil_saya, kontak_penjual, ajukan_transaksi, terima_transaksi,
  batalkan_transaksi, konfirmasi_transaksi, beri_rating, tindak_lanjuti_laporan to authenticated;

-- ---------- seed ----------
insert into titik_cod (id, nama_lokasi, gedung) values
  (1,'Lobby TULT','Telkom University Landmark Tower'),
  (2,'Kantin TULT','Telkom University Landmark Tower'),
  (5,'Sport Center','Sport Center'),
  (8,'Tel-U Coffee','Gedung Tokong Nanas (GKU)'),
  (14,'Open Library','Open Library'),
  (15,'Kantin Dekanat','Kantin Dekanat'),
  (18,'Danau Situ Techno','Area Danau'),
  (21,'Lobby CACUK','Grha Wiyata Cacuk Sudarijanto'),
  (28,'Lobby GSG','Gedung Pelampong (Gedung Serba Guna)'),
  (31,'Student Center','Gedung Karaweira'),
  (34,'Kantin Teknik','Kantin Teknik'),
  (37,'Masjid Syamsul Ulum','Masjid Syamsul Ulum');
