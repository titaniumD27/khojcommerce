import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { createSession } from "@/lib/auth/session";
import { rateLimit, audit } from "@/lib/auth/security";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`login:${ip}`, 8, 60_000)) {
    return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
  }
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });

  const admin = await prisma.adminUser.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  const ok = admin ? await bcrypt.compare(parsed.data.password, admin.passwordHash) : false;
  if (!admin || !ok) {
    await audit(null, "LOGIN_FAILED", "admin", null, parsed.data.email);
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  await createSession(admin.id);
  await audit(admin.id, "LOGIN", "admin", admin.id);
  return NextResponse.json({ ok: true, name: admin.name, email: admin.email });
}
