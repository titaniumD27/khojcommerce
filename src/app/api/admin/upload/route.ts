import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export async function POST(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secret = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");
  if (!accountId || !accessKeyId || !secret || !bucket || !publicUrl) {
    return NextResponse.json({ error: "Image storage is not configured yet. You can paste an image URL instead — see README (Cloudflare R2 setup)." }, { status: 501 });
  }

  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "Invalid upload." }, { status: 400 }); }
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: "Only JPG, PNG, WebP or AVIF images are allowed." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image must be under 8 MB." }, { status: 400 });

  // S3-compatible PUT to Cloudflare R2 (signed via SigV4 using fetch + crypto)
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const key = `products/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const url = `https://${accountId}.r2.cloudflarestorage.com/${bucket}/${key}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";
  const payloadHash = await sha256Hex(await file.arrayBuffer());
  const canonicalHeaders = `content-type:${file.type}\nhost:${new URL(url).host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = ["PUT", new URL(url).pathname, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, credentialScope, await sha256Hex(new TextEncoder().encode(canonicalRequest))].join("\n");
  const kDate = await hmac(await signingKey(secret, dateStamp, region, service), dateStamp);
  const kRegion = await hmac(kDate, region);
  const kService = await hmac(kRegion, service);
  const kSigning = await hmac(kService, "aws4_request");
  const signature = bytesToHex(await hmac(kSigning, stringToSign));
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": file.type, Authorization: authorization, "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate },
    body: await file.arrayBuffer(),
  });
  if (!res.ok) return NextResponse.json({ error: `Upload failed (${res.status}).` }, { status: 502 });
  return NextResponse.json({ url: `${publicUrl}/${key}` });
}

async function sha256Hex(data: ArrayBuffer | Uint8Array) {
  const buf = await crypto.subtle.digest("SHA-256", data as ArrayBuffer);
  return bytesToHex(new Uint8Array(buf));
}
async function hmac(key: ArrayBuffer | Uint8Array, msg: string) {
  const cryptoKey = await crypto.subtle.importKey("raw", key as ArrayBuffer, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(msg));
  return new Uint8Array(sig);
}
function signingKey(secret: string, date: string, region: string, service: string): Promise<Uint8Array> {
  return (async () => {
    const k = await hmac(new TextEncoder().encode(`AWS4${secret}`), date);
    const kr = await hmac(k, region);
    const ks = await hmac(kr, service);
    return hmac(ks, "aws4_request");
  })();
}
function bytesToHex(bytes: Uint8Array) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
