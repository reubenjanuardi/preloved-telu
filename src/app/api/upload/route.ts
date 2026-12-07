import { AwsClient } from "aws4fetch";
import { createClient } from "@/lib/supabase/server";

const TIPE: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };

const r2 = new AwsClient({
  accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
  service: "s3",
  region: "auto",
});

// Presigned PUT ke R2, hanya untuk user login. Folder per user supaya URL bisa diverifikasi di server action.
export async function POST(req: Request) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const ext = TIPE[body.contentType];
  const folder = body.folder === "laporan" ? "laporan" : "barang";
  if (!ext) return Response.json({ error: "Format foto harus WEBP, JPG, atau PNG" }, { status: 400 });

  const key = `${folder}/${uid}/${crypto.randomUUID()}.${ext}`;
  const url = new URL(`https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET}/${key}`);
  url.searchParams.set("X-Amz-Expires", "300");
  // ponytail: presigned PUT tidak membatasi ukuran; batas ~1 MB hanya dari kompresi di browser. Ganti ke presigned POST policy jika disalahgunakan.
  const signed = await r2.sign(new Request(url, { method: "PUT" }), { aws: { signQuery: true } });
  return Response.json({ uploadUrl: signed.url, publicUrl: `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}` });
}
