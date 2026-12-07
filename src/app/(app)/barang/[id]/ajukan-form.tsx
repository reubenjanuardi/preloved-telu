"use client";

import { useActionState } from "react";
import { Field, selectClass } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import type { FormState } from "@/lib/data";

// UC-07 ajukanTransaksi() + UC-08 pilihTitikCOD(): hanya titik di kampus (dari tabel titik_cod).
export function AjukanForm({
  action,
  titik,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  titik: { id: number; nama_lokasi: string; gedung: string }[];
}) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-3 rounded-lg border bg-card p-3">
      <Field label="Titik COD di kampus" htmlFor="titik_cod_id">
        <select id="titik_cod_id" name="titik_cod_id" required defaultValue="" className={selectClass}>
          <option value="" disabled>Pilih titik COD</option>
          {titik.map((t) => (
            <option key={t.id} value={t.id}>{t.id}. {t.nama_lokasi} ({t.gedung})</option>
          ))}
        </select>
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg">Ajukan Transaksi COD</SubmitButton>
    </form>
  );
}
