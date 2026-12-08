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
      <form action={otpAction} className="grid gap-4 rounded-xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Verifikasi email</h2>
        <p className="text-sm text-muted-foreground">Masukkan kode verifikasi yang dikirim ke <b>{email}</b>. Cek juga folder spam.</p>
        <input type="hidden" name="email" value={email} />
        <Field label="Kode verifikasi" htmlFor="token">
          <Input id="token" name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required className="text-center text-lg tracking-[0.5em]" />
        </Field>
        <FormMessage state={otp} />
        <SubmitButton size="lg">Verifikasi</SubmitButton>
      </form>
    );
  }

  return (
    <form action={regAction} className="grid gap-4 rounded-xl border bg-card p-5">
      <h2 className="text-lg font-semibold">Daftar</h2>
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
      <SubmitButton size="lg">Daftar</SubmitButton>
      <p className="text-center text-sm">
        Sudah punya akun? <Link href="/login" className="text-primary underline">Masuk</Link>
      </p>
    </form>
  );
}
