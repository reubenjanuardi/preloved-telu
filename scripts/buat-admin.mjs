// Buat akun admin (@telkomuniversity.ac.id) langsung via Admin API, tanpa registrasi publik.
// Pakai: node --env-file=.env.local scripts/buat-admin.mjs admin@telkomuniversity.ac.id "Nama Admin"
// Password dibaca dari env ADMIN_PASSWORD supaya tidak tersimpan di history shell.
import { createClient } from "@supabase/supabase-js";

const [email, nama = "Admin"] = process.argv.slice(2);
const password = process.env.ADMIN_PASSWORD;
if (!/^[^\s@]+@telkomuniversity\.ac\.id$/i.test(email ?? "") || !password || password.length < 12) {
  console.error("Butuh email @telkomuniversity.ac.id dan env ADMIN_PASSWORD (min 12 karakter)");
  process.exit(1);
}
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  app_metadata: { role: "admin" },
  user_metadata: { nama },
});
if (error) {
  console.error(error.message);
  process.exit(1);
}
// Trigger membuat profil dengan role mahasiswa; di sini dinaikkan ke admin.
const { error: e2 } = await supabase.from("profiles").update({ role: "admin" }).eq("id", data.user.id);
if (e2) {
  console.error("User dibuat tapi role gagal dinaikkan:", e2.message);
  process.exit(1);
}
console.log("Admin dibuat:", data.user.id);
