"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

// Kompres di browser ke WEBP sisi terpanjang 1280px (~200-500 KB), lalu PUT langsung ke R2.
async function kompres(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const skala = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * skala);
  canvas.height = Math.round(bmp.height * skala);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.8));
  // Safari lama tidak bisa encode WEBP -> fallback JPEG
  if (blob && blob.type === "image/webp") return blob;
  return (await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.8)))!;
}

export function UploadFoto({
  name,
  folder,
  defaultUrl,
  onUploaded,
}: {
  name: string;
  folder: "barang" | "laporan";
  defaultUrl?: string;
  onUploaded?: (url: string) => void;
}) {
  const [url, setUrl] = useState(defaultUrl ?? "");
  const [status, setStatus] = useState<string>("");

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setStatus("File harus berupa gambar");
    try {
      setStatus("Mengunggah...");
      const blob = await kompres(file);
      if (blob.size > 1_500_000) return setStatus("Foto terlalu besar setelah dikompres");
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: blob.type, folder }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      const put = await fetch(j.uploadUrl, { method: "PUT", body: blob, headers: { "Content-Type": blob.type } });
      if (!put.ok) throw new Error("Upload ke penyimpanan gagal");
      setUrl(j.publicUrl);
      onUploaded?.(j.publicUrl);
      setStatus("");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload gagal");
    }
  }

  return (
    <div className="grid gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau lokal */}
      {url && <img src={url} alt="Pratinjau foto" className="aspect-square w-40 rounded-lg border object-cover" />}
      <Input id={name} type="file" accept="image/*" onChange={onChange} />
      <input type="hidden" name={name} value={url} />
      {status && <p className="text-sm text-muted-foreground" role="status">{status}</p>}
    </div>
  );
}
