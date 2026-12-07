"use client";

import { useActionState } from "react";
import { selectClass } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/lib/data";

export function TindakLanjutForm({ action, status, catatan }: { action: (s: FormState, fd: FormData) => Promise<FormState>; status: string; catatan: string }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-2 border-t pt-2">
      <select name="status" defaultValue={status === "menunggu" ? "diproses" : status} className={selectClass} aria-label="Status laporan">
        <option value="diproses">Diproses</option>
        <option value="selesai">Selesai</option>
        <option value="ditolak">Ditolak</option>
      </select>
      <Textarea name="catatan" defaultValue={catatan} placeholder="Catatan tindak lanjut" rows={2} aria-label="Catatan admin" />
      <FormMessage state={state} />
      <SubmitButton size="sm" className="justify-self-start">Simpan</SubmitButton>
    </form>
  );
}
