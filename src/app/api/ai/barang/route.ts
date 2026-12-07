import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { KATEGORI, KONDISI, fotoMilik } from "@/lib/data";

const input = z.object({
  nama: z.string().trim().min(3).max(100),
  kategori: z.enum(KATEGORI),
  kondisi: z.enum(KONDISI),
  fotoUrl: z.string().url(),
});

// 9router/DeepSeek menolak responseFormat JSON-schema dan sering mengabaikan instruksi JSON,
// jadi format balasan dibuat sederhana: baris pertama "HARGA: <angka>", sisanya deskripsi.
function parseHasil(teks: string): { deskripsi: string; hargaSaran: number } | null {
  const baris = teks.split("\n");
  const iHarga = baris.findIndex((l) => /harga/i.test(l) && /\d/.test(l));
  const angka = (t: string) => Number(t.replace(/[^\d]/g, ""));
  let harga = iHarga >= 0 ? angka(baris[iHarga].replace(/^.*?harga[^\d]*/i, "")) : NaN;
  const deskripsi = (iHarga >= 0 ? baris.filter((_, i) => i !== iHarga).join("\n") : teks)
    .replace(/^\s*[-*#]+\s*/gm, "")
    .trim()
    .slice(0, 2000);
  if (!harga) {
    const m = teks.match(/(?:rp\.?\s*)([\d.]{3,})/i);
    harga = m ? angka(m[1]) : NaN;
  }
  if (!Number.isFinite(harga) || harga <= 0 || deskripsi.length < 20) return null;
  return { deskripsi, hargaSaran: Math.round(harga / 1000) * 1000 };
}

const router = createOpenAICompatible({
  name: "9router",
  baseURL: process.env.AI_BASE_URL ?? "http://localhost:20128/v1",
  apiKey: process.env.AI_API_KEY,
});

// UC-03 langkah 5: buatDeskripsiAI() + sarankanHargaAI() dalam satu panggilan model.
export async function POST(req: Request) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const p = input.safeParse(await req.json().catch(() => null));
  if (!p.success || !fotoMilik(p.data.fotoUrl, "barang", uid)) return Response.json({ error: "INPUT_TIDAK_VALID" }, { status: 400 });
  const { nama, kategori, kondisi, fotoUrl } = p.data;

  try {
    const { text } = await generateText({
      model: router.chatModel(process.env.AI_MODEL ?? ""),
      temperature: 0.4,
      maxOutputTokens: 800,
      abortSignal: AbortSignal.timeout(25_000),
      maxRetries: 0,
      system:
        "Kamu asisten jualan barang bekas mahasiswa Telkom University. Contoh balasan yang benar:\n" +
        "HARGA: 150000\n" +
        "Kipas angin mini 12V, kondisi baik, masih normal. Cocok buat pendingin casing PC atau proyek DIY. Kabel lengkap.\n\n" +
        'Aturan: baris pertama SELALU "HARGA: <angka Rupiah tanpa titik>". Setelah itu tepat 3 kalimat deskripsi ' +
        "bahasa Indonesia santai dan jujur soal kondisi. Tanpa judul, tanpa bullet, tanpa pertanyaan.",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: `Nama: ${nama}\nKategori: ${kategori}\nKondisi: ${kondisi}` },
            { type: "file", mediaType: "image", data: new URL(fotoUrl) },
          ],
        },
      ],
    });
    const out = parseHasil(text);
    if (!out) {
      console.error("[ai/barang] gagal parse:", JSON.stringify(text.slice(0, 500)));
      return Response.json({ error: "AI_GAGAL" }, { status: 502 });
    }
    return Response.json({ deskripsi: out.deskripsi.trim(), hargaSaran: Math.round(out.hargaSaran / 1000) * 1000 });
  } catch (e) {
    console.error("[ai/barang]", e);
    return Response.json({ error: "AI_GAGAL" }, { status: 502 });
  }
}
