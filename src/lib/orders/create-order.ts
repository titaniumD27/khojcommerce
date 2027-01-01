import { prisma } from "@/lib/db/prisma";
import { getStoreSettings } from "@/lib/db/services";
import { normalizeBdPhone } from "@/lib/validations/bd";
import { sendOrderNotification } from "@/lib/email/send-order-email";

export interface OrderInputItem { variantId: string; quantity: number }
export interface OrderInput {
  name: string;
  phone: string;
  address: string;
  district?: string;
  area?: string;
  note?: string;
  zone: "inside-dhaka" | "outside-dhaka";
  promoCode?: string;
  items: OrderInputItem[];
  idempotencyKey?: string;
}

export class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) { super(message); this.status = status; }
}

function effectiveUnitPrice(priceBDT: number, discountType: string | null, discountValue: number | null) {
  if (discountType === "PERCENT" && discountValue != null) return Math.round(priceBDT * (1 - discountValue / 100));
  if (discountType === "FIXED" && discountValue != null) return Math.max(0, Math.round(priceBDT - discountValue));
  return priceBDT;
}

export async function createOrder(input: OrderInput) {
  if (!input.items?.length) throw new OrderError("Your cart is empty.");
  if (input.name.trim().length < 3) throw new OrderError("Please enter your full name.");
  if (input.address.trim().length < 8) throw new OrderError("Please enter your full delivery address.");

  const phone = normalizeBdPhone(input.phone);
  const settings = await getStoreSettings();

  // Idempotency: same key returns the already-created order
  if (input.idempotencyKey) {
    const existing = await prisma.order.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
    if (existing) return existing;
  }

  const result = await prisma.$transaction(async (tx) => {
    // Load variants with product discount info; lock rows via update pattern below
    const variantIds = input.items.map((i) => i.variantId);
    const variants = await tx.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } } },
    });
    if (variants.length !== new Set(variantIds).size) throw new OrderError("One of the selected items is no longer available.");

    const lines = input.items.map((item) => {
      const v = variants.find((x) => x.id === item.variantId)!;
      if (!v.product.isActive || v.product.archived || !v.isAvailable) {
        throw new OrderError(`${v.product.title} (${v.color} / ${v.size}) is unavailable.`);
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1) throw new OrderError("Invalid quantity.");
      if (v.stock < item.quantity) {
        throw new OrderError(`Only ${v.stock} left for ${v.product.title} (${v.color} / ${v.size}).`);
      }
      const base = Number(v.priceBDT);
      const unit = effectiveUnitPrice(base, v.product.discountType, v.product.discountValue ? Number(v.product.discountValue) : null);
      const unitDiscount = base - unit;
      const cost = v.costBDT ? Number(v.costBDT) : v.product.costPriceBDT ? Number(v.product.costPriceBDT) : 0;
      return { variant: v, quantity: item.quantity, unit, unitDiscount, cost, lineSubtotal: unit * item.quantity };
    });

    const subtotal = lines.reduce((s, l) => s + l.lineSubtotal, 0);

    // Promo validation (server-side, inside transaction)
    let promoDiscount = 0;
    let promo: { id: string; code: string } | null = null;
    if (input.promoCode?.trim()) {
      const code = input.promoCode.trim().toUpperCase();
      const found = await tx.promoCode.findUnique({ where: { code } });
      const now = new Date();
      if (!found || !found.isActive) throw new OrderError("That promo code is invalid.");
      if (found.startsAt && found.startsAt > now) throw new OrderError("That promo code is not active yet.");
      if (found.expiresAt && found.expiresAt < now) throw new OrderError("That promo code has expired.");
      if (found.maxUses != null && found.usedCount >= found.maxUses) throw new OrderError("That promo code is no longer available.");
      if (found.minOrderBDT && subtotal < Number(found.minOrderBDT)) {
        throw new OrderError(`This code needs a minimum order of ৳${Number(found.minOrderBDT).toLocaleString("en-BD")}.`);
      }
      promoDiscount = found.type === "PERCENT"
        ? Math.round(subtotal * (Number(found.value) / 100))
        : Math.min(subtotal, Math.round(Number(found.value)));
      promo = { id: found.id, code: found.code };
      await tx.promoCode.update({ where: { id: found.id }, data: { usedCount: { increment: 1 } } });
    }

    const afterDiscount = subtotal - promoDiscount;
    const baseDelivery = input.zone === "inside-dhaka" ? settings.insideDhakaChargeBDT : settings.outsideDhakaChargeBDT;
    const delivery = afterDiscount >= settings.freeDeliveryThresholdBDT ? 0 : baseDelivery;
    const total = afterDiscount + delivery;

    // Customer upsert by normalized phone (no duplicates)
    const customer = await tx.customer.upsert({
      where: { phone },
      update: { name: input.name.trim() },
      create: { phone, name: input.name.trim() },
    });
    const address = await tx.address.create({
      data: {
        customerId: customer.id, name: input.name.trim(), phone,
        address: input.address.trim(), district: input.district ?? "", area: input.area ?? "",
        note: input.note?.trim() || null,
      },
    });

    // Order number: KH-YYYYMMDD-XXXXXX
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Math.floor(100000 + Math.random() * 900000).toString();
    const orderNumber = `KH-${stamp}-${rand}`;

    const order = await tx.order.create({
      data: {
        orderNumber,
        customerId: customer.id,
        addressId: address.id,
        custName: input.name.trim(),
        custPhone: phone,
        delivAddress: input.address.trim(),
        delivDistrict: input.district ?? "",
        delivArea: input.area ?? "",
        delivNote: input.note?.trim() || null,
        deliveryZone: input.zone,
        status: "PENDING",
        paymentStatus: "UNPAID",
        paymentMethod: "cod",
        subtotalBDT: subtotal,
        discountBDT: promoDiscount,
        deliveryBDT: delivery,
        totalBDT: total,
        promoCodeId: promo?.id ?? null,
        promoCodeStr: promo?.code ?? null,
        stockDeducted: true,
        idempotencyKey: input.idempotencyKey ?? null,
        items: {
          create: lines.map((l) => ({
            variantId: l.variant.id,
            productTitle: l.variant.product.title,
            productImage: l.variant.product.images[0]?.url ?? "",
            size: l.variant.size,
            color: l.variant.color,
            unitPriceBDT: l.unit,
            discountBDT: l.unitDiscount * l.quantity + (promoDiscount > 0 ? Math.round((promoDiscount * l.lineSubtotal) / Math.max(1, subtotal)) : 0),
            costBDT: l.cost,
            quantity: l.quantity,
            lineTotalBDT: l.lineSubtotal,
          })),
        },
        history: { create: { status: "PENDING", note: "Order placed (Cash on Delivery)" } },
      },
      include: { items: true },
    });

    // Deduct stock atomically per variant + movement log
    for (const l of lines) {
      const updated = await tx.productVariant.update({
        where: { id: l.variant.id },
        data: { stock: { decrement: l.quantity } },
      });
      await tx.inventoryMovement.create({
        data: {
          variantId: l.variant.id,
          quantityDelta: -l.quantity,
          beforeQty: l.variant.stock,
          afterQty: updated.stock,
          reason: "ORDER_DEDUCT",
          orderId: order.id,
          note: `Order ${orderNumber}`,
        },
      });
    }

    return order;
  });

  // Email AFTER commit — failure must not cancel the order
  try {
    const notifyTo = settings.adminEmail || process.env.ADMIN_NOTIFY_EMAIL || "";
    if (notifyTo) {
      await sendOrderNotification(notifyTo, {
        orderNumber: result.orderNumber,
        customerName: result.custName,
        phone: result.custPhone,
        totalBDT: Number(result.totalBDT),
        deliveryZone: result.deliveryZone,
        items: result.items.map((i) => ({ title: i.productTitle, variant: `${i.color} / ${i.size}`, quantity: i.quantity, lineTotalBDT: Number(i.lineTotalBDT) })),
      });
    }
  } catch (e) {
    console.error("[order-email] failed (order saved):", e);
  }

  return result;
}
