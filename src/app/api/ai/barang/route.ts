import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText, Output } from "ai";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { KATEGORI, KONDISI, fotoMilik } from "@/lib/data";

const input = z.object({
  nama: z.string().trim().min(3).max(100),
  kategori: z.enum(KATEGORI),
  kondisi: z.enum(KONDISI),
  fotoUrl: z.string().url(),
});

const hasil = z.object({
  deskripsi: z.string().describe("Deskripsi jualan 2-4 kalimat, bahasa Indonesia santai, jujur soal kondisi"),
  hargaSaran: z.number().int().describe("Saran harga barang bekas dalam Rupiah, bulat ke ribuan"),
});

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
    const { output } = await generateText({
      model: router.chatModel(process.env.AI_MODEL ?? ""),
      output: Output.object({ schema: hasil }),
      abortSignal: AbortSignal.timeout(25_000),
      maxRetries: 0,
      system:
        "Kamu membantu mahasiswa Telkom University menjual barang bekas ke sesama mahasiswa di Bandung. " +
        "Tulis deskripsi berdasarkan foto dan data. Sarankan harga bekas yang wajar dan terjangkau mahasiswa sesuai kondisi.",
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
    return Response.json({ deskripsi: output.deskripsi.trim(), hargaSaran: Math.max(0, Math.round(output.hargaSaran / 1000) * 1000) });
  } catch (e) {
    console.error("[ai/barang]", e);
    return Response.json({ error: "AI_GAGAL" }, { status: 502 });
  }
}
