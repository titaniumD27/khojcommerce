import { NextResponse } from "next/server";
import { z } from "zod";
import { createOrder, OrderError } from "@/lib/orders/create-order";
import { isValidBdPhone } from "@/lib/validations/bd";
import { rateLimit } from "@/lib/auth/security";
import { prisma } from "@/lib/db/prisma";

const schema = z.object({
  name: z.string().min(3),
  phone: z.string().refine((v) => isValidBdPhone(v), "Invalid Bangladeshi mobile number"),
  address: z.string().min(8),
  district: z.string().optional().default(""),
  area: z.string().optional().default(""),
  note: z.string().optional(),
  zone: z.enum(["inside-dhaka", "outside-dhaka"]),
  promoCode: z.string().optional(),
  idempotencyKey: z.string().max(100).optional(),
  items: z.array(z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(50) })).min(1).max(50),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`order:${ip}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute and try again." }, { status: 429 });
  }
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form and try again." }, { status: 400 });
  }
  try {
    const order = await createOrder({
      ...parsed.data,
      idempotencyKey: parsed.data.idempotencyKey ?? crypto.randomUUID(),
    });
    const items = "items" in order && Array.isArray(order.items) ? order.items : (await prisma.orderItem.findMany({ where: { orderId: order.id } }));
    return NextResponse.json({
      orderNumber: order.orderNumber,
      totalBDT: Number(order.totalBDT),
      subtotalBDT: Number(order.subtotalBDT),
      discountBDT: Number(order.discountBDT),
      deliveryBDT: Number(order.deliveryBDT),
      phone: order.custPhone,
      items: items.map((i) => ({ title: i.productTitle, variant: `${i.color} / ${i.size}`, quantity: i.quantity, lineTotalBDT: Number(i.lineTotalBDT) })),
    }, { status: 201 });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("[orders] create failed:", e);
    return NextResponse.json({ error: "Could not place your order right now. Please try again." }, { status: 500 });
  }
}
