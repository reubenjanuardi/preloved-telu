"use client";

import Link from "next/link";
import { useActionState } from "react";
import { daftar, verifikasiEmail } from "@/app/actions";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const [reg, regAction] = useActionState(daftar, undefined);
  const [otp, otpAction] = useActionState(verifikasiEmail, undefined);
  const email = otp?.email ?? reg?.email;

  if (email) {
    return (
      <form action={otpAction} className="grid gap-5">
        <div className="grid gap-1.5">
          <h2 className="text-2xl font-semibold tracking-tight">Cek email kampusmu</h2>
          <p className="text-sm text-muted-foreground">
            Kode verifikasi sudah dikirim ke{" "}
            {/* email kampus panjang tanpa spasi: harus boleh patah supaya tidak keluar dari kolom */}
            <span className="font-medium break-all text-foreground">{email}</span>. Tidak ada di kotak masuk? Cek folder spam.
          </p>
        </div>
        <input type="hidden" name="email" value={email} />
        <Field label="Kode verifikasi" htmlFor="token">
          <Input id="token" name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required autoFocus className="h-14 pl-[0.35em] text-center text-2xl font-semibold tracking-[0.35em] tabular-nums sm:h-14 sm:text-2xl" />
        </Field>
        <FormMessage state={otp} />
        <SubmitButton size="lg" className="mt-1">Verifikasi dan aktifkan akun</SubmitButton>
      </form>
    );
  }

  return (
    <form action={regAction} className="grid gap-5">
      <div className="grid gap-1.5">
        <h2 className="text-2xl font-semibold tracking-tight">Buat akun</h2>
        <p className="text-sm text-muted-foreground">Kode verifikasi akan dikirim ke email kampusmu.</p>
      </div>
      <Field label="Nama" htmlFor="nama">
        <Input id="nama" name="nama" autoComplete="name" required />
      </Field>
      <Field label="Email kampus" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="nama@student.telkomuniversity.ac.id" className="placeholder:text-sm sm:text-sm" />
      </Field>
      <Field label="Nomor HP (WhatsApp)" htmlFor="no_hp">
        <Input id="no_hp" name="no_hp" type="tel" autoComplete="tel" required placeholder="08xxxxxxxxxx" />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <FormMessage state={reg} />
      <SubmitButton size="lg" className="mt-1">Daftar dan kirim kode</SubmitButton>
      <p className="text-sm text-muted-foreground">
        Sudah punya akun? <Link href="/login" className="font-medium text-primary underline underline-offset-4">Masuk</Link>
      </p>
    </form>
  );
}
