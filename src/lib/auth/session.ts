import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { randomBytes, createHash } from "crypto";
import { prisma } from "@/lib/db/prisma";

const COOKIE = "khoj_admin_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  const s = process.env.SESSION_SECRET ?? "";
  if (s.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return new TextEncoder().encode(s);
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(adminId: string) {
  const token = randomBytes(32).toString("hex");
  const payload = await new SignJWT({ sid: token })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(adminId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());

  await prisma.session.create({
    data: { tokenHash: hashToken(token), adminId, expiresAt: new Date(Date.now() + MAX_AGE * 1000) },
  });

  const jar = await cookies();
  jar.set(COOKIE, payload, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return payload;
}

export async function getCurrentAdmin() {
  try {
    const jar = await cookies();
    const raw = jar.get(COOKIE)?.value;
    if (!raw) return null;
    const { payload } = await jwtVerify(raw, secret());
    const sid = payload.sid as string | undefined;
    const adminId = payload.sub;
    if (!sid || !adminId) return null;
    const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(sid) }, include: { admin: true } });
    if (!session || session.expiresAt < new Date()) return null;
    if (session.adminId !== adminId) return null;
    return session.admin;
  } catch {
    return null;
  }
}

export async function destroySession() {
  try {
    const jar = await cookies();
    const raw = jar.get(COOKIE)?.value;
    if (raw) {
      const { payload } = await jwtVerify(raw, secret());
      if (payload.sid) {
        await prisma.session.deleteMany({ where: { tokenHash: hashToken(payload.sid as string) } });
      }
    }
  } catch { /* ignore */ }
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("Unauthorized");
  return admin;
}
