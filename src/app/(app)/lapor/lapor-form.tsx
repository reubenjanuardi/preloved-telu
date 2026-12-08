"use client";

import { useActionState } from "react";
import { kirimLaporan } from "@/app/actions";
import { Field, selectClass } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { UploadFoto } from "@/components/upload-foto";
import { Textarea } from "@/components/ui/textarea";

// UC-11 kirimLaporan(): kronologi + foto bukti, status awal Menunggu.
export function LaporForm({ transaksi, pilih }: { transaksi: { id: string; label: string }[]; pilih: string }) {
  const [state, action] = useActionState(kirimLaporan, undefined);
  if (!transaksi.length) return <p className="text-sm text-muted-foreground">Laporan hanya bisa dibuat untuk transaksi yang sudah diterima penjual.</p>;
  return (
    <form action={action} className="grid w-full max-w-xl gap-4 rounded-xl border bg-card p-4">
      <Field label="Transaksi" htmlFor="transaksi_id">
        <select id="transaksi_id" name="transaksi_id" required defaultValue={transaksi.some((t) => t.id === pilih) ? pilih : ""} className={selectClass}>
          <option value="" disabled>Pilih transaksi</option>
          {transaksi.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </Field>
      <Field label="Kronologi" htmlFor="kronologi">
        <Textarea id="kronologi" name="kronologi" required minLength={20} maxLength={3000} rows={5} placeholder="Ceritakan apa yang terjadi" />
      </Field>
      <Field label="Foto bukti" htmlFor="bukti_url">
        <UploadFoto name="bukti_url" folder="laporan" />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg">Kirim Laporan</SubmitButton>
    </form>
  );
}
