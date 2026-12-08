"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/app/actions";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="grid gap-5">
      <div className="grid gap-1.5">
        <h2 className="text-2xl font-semibold tracking-tight">Masuk</h2>
        <p className="text-sm text-muted-foreground">Pakai email kampus dan password akunmu.</p>
      </div>
      <input type="hidden" name="next" value={next} />
      <Field label="Email kampus" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="nama@student.telkomuniversity.ac.id" className="placeholder:text-sm sm:text-sm" />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg" className="mt-1">Masuk</SubmitButton>
      <p className="text-sm text-muted-foreground">
        Belum punya akun? <Link href="/register" className="font-medium text-primary underline underline-offset-4">Daftar dengan email kampus</Link>
      </p>
    </form>
  );
}
