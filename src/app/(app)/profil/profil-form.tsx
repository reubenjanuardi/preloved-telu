"use client";

import { useActionState } from "react";
import { ubahProfil } from "@/app/actions";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";

export function ProfilForm({ nama, noHp }: { nama: string; noHp: string }) {
  const [state, action] = useActionState(ubahProfil, undefined);
  return (
    <form action={action} className="grid gap-3 rounded-xl border bg-card p-4">
      <Field label="Nama" htmlFor="nama">
        <Input id="nama" name="nama" defaultValue={nama} required />
      </Field>
      <Field label="Nomor HP (hanya terlihat oleh pembeli yang mengajukan transaksi)" htmlFor="no_hp">
        <Input id="no_hp" name="no_hp" type="tel" defaultValue={noHp} required />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="justify-self-start">Simpan</SubmitButton>
    </form>
  );
}
