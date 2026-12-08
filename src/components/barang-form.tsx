"use client";

import { useActionState, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { Field, selectClass } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { UploadFoto } from "@/components/upload-foto";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { KATEGORI, KONDISI, type Barang, type FormState } from "@/lib/data";

type Action = (s: FormState, fd: FormData) => Promise<FormState>;

// UC-03 (tambah) dan UC-04 (ubah). Langkah 4-6: "Buat dengan AI"; 5a: gagal -> isi manual; 6a: saran bisa diedit.
export function BarangForm({ action, barang }: { action: Action; barang?: Barang }) {
  const [state, formAction] = useActionState(action, undefined);
  const form = useRef<HTMLFormElement>(null);
  const [foto, setFoto] = useState(barang?.foto_url ?? "");
  const [deskripsi, setDeskripsi] = useState(barang?.deskripsi ?? "");
  const [harga, setHarga] = useState(barang ? String(barang.harga) : "");
  const [ai, setAi] = useState<{ loading?: boolean; msg?: string; gagal?: boolean }>({});

  async function buatDenganAI() {
    const fd = new FormData(form.current!);
    const body = { nama: fd.get("nama"), kategori: fd.get("kategori"), kondisi: fd.get("kondisi"), fotoUrl: foto };
    if (!foto || !body.nama || !body.kategori || !body.kondisi) {
      return setAi({ msg: "Unggah foto dan isi nama, kategori, kondisi dulu." });
    }
    setAi({ loading: true });
    try {
      const res = await fetch("/api/ai/barang", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error();
      const j: { deskripsi: string; hargaSaran: number } = await res.json();
      setDeskripsi(j.deskripsi);
      setHarga(String(j.hargaSaran));
      setAi({ msg: "Saran AI sudah diisi. Silakan edit jika perlu." });
    } catch {
      setAi({ gagal: true, msg: "AI sedang tidak bisa dipakai. Silakan isi deskripsi dan harga secara manual." });
    }
  }

  return (
    <form ref={form} action={formAction} className="grid w-full max-w-xl gap-4 rounded-xl border bg-card p-4">
      <Field label="Foto barang" htmlFor="foto_url">
        <UploadFoto name="foto_url" folder="barang" defaultUrl={barang?.foto_url} onUploaded={setFoto} />
      </Field>
      <Field label="Nama barang" htmlFor="nama">
        <Input id="nama" name="nama" defaultValue={barang?.nama} required minLength={3} maxLength={100} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Kategori" htmlFor="kategori">
          <select id="kategori" name="kategori" defaultValue={barang?.kategori ?? ""} required className={selectClass}>
            <option value="" disabled>Pilih</option>
            {KATEGORI.map((k) => <option key={k}>{k}</option>)}
          </select>
        </Field>
        <Field label="Kondisi" htmlFor="kondisi">
          <select id="kondisi" name="kondisi" defaultValue={barang?.kondisi ?? ""} required className={selectClass}>
            <option value="" disabled>Pilih</option>
            {KONDISI.map((k) => <option key={k}>{k}</option>)}
          </select>
        </Field>
      </div>

      <Button type="button" variant="secondary" size="lg" onClick={buatDenganAI} disabled={ai.loading}>
        <Sparkles aria-hidden /> {ai.loading ? "AI sedang menulis..." : "Buat dengan AI"}
      </Button>
      {ai.msg && <p role="status" className={ai.gagal ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>{ai.msg}</p>}

      <Field label="Deskripsi" htmlFor="deskripsi">
        <Textarea id="deskripsi" name="deskripsi" value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} required maxLength={2000} rows={5} />
      </Field>
      <Field label="Harga (Rp)" htmlFor="harga">
        <Input id="harga" name="harga" type="number" inputMode="numeric" min={0} step={500} value={harga} onChange={(e) => setHarga(e.target.value)} required />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg">Simpan</SubmitButton>
    </form>
  );
}
