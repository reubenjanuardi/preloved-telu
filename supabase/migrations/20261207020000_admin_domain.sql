-- GoTrue menyimpan raw_app_meta_data SETELAH baris auth.users dibuat, sehingga trigger
-- handle_new_user tidak bisa membaca app_metadata.role saat insert. Akibatnya akun admin
-- @telkomuniversity.ac.id selalu ditolak. Sekarang domain staf diterima dengan role mahasiswa,
-- lalu scripts/buat-admin.mjs menaikkan role ke 'admin' lewat service key.
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if lower(new.email) !~ '@(student\.)?telkomuniversity\.ac\.id$' then
    raise exception 'Hanya email kampus Telkom University yang boleh mendaftar';
  end if;
  insert into public.profiles (id, nama, email, no_hp, role)
  values (new.id,
          coalesce(nullif(new.raw_user_meta_data->>'nama',''), split_part(new.email,'@',1)),
          lower(new.email),
          nullif(new.raw_user_meta_data->>'no_hp',''),
          'mahasiswa');
  return new;
end $$;
