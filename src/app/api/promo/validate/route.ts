import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(req: Request) {
  let body: { code?: string; subtotalBDT?: number };
  try { body = await req.json(); } catch { return NextResponse.json({ valid: false, error: "Invalid request." }, { status: 400 }); }
  const code = (body.code ?? "").trim().toUpperCase();
  const subtotal = Number(body.subtotalBDT ?? 0);
  if (!code) return NextResponse.json({ valid: false, error: "Enter a code." });
  const promo = await prisma.promoCode.findUnique({ where: { code } });
  const now = new Date();
  if (!promo || !promo.isActive) return NextResponse.json({ valid: false, error: "That code isn't valid." });
  if (promo.startsAt && promo.startsAt > now) return NextResponse.json({ valid: false, error: "This code isn't active yet." });
  if (promo.expiresAt && promo.expiresAt < now) return NextResponse.json({ valid: false, error: "This code has expired." });
  if (promo.maxUses != null && promo.usedCount >= promo.maxUses) return NextResponse.json({ valid: false, error: "This code is no longer available." });
  if (promo.minOrderBDT && subtotal < Number(promo.minOrderBDT)) {
    return NextResponse.json({ valid: false, error: `Needs a minimum order of ৳${Number(promo.minOrderBDT).toLocaleString("en-BD")}.` });
  }
  const discountBDT = promo.type === "PERCENT"
    ? Math.round(subtotal * (Number(promo.value) / 100))
    : Math.min(subtotal, Math.round(Number(promo.value)));
  return NextResponse.json({ valid: true, code: promo.code, discountBDT, label: promo.type === "PERCENT" ? `${Number(promo.value)}% off` : `৳${Number(promo.value).toLocaleString("en-BD")} off` });
}
