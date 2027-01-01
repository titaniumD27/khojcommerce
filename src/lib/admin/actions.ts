"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getCurrentAdmin } from "@/lib/auth/session";
import { audit } from "@/lib/auth/session-helpers";
import { normalizeBdPhone, isValidBdPhone } from "@/lib/validations/bd";

async function guard() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("Unauthorized");
  return admin;
}

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || `item-${Date.now()}`;
}

const money = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

/* ---------------- Categories ---------------- */

export async function saveCategory(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const handleRaw = String(formData.get("handle") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const sortOrder = Number(formData.get("sortOrder") ?? 0) || 0;
  if (title.length < 2) throw new Error("Category title is required.");
  const handle = slugify(handleRaw || title);
  if (id) {
    await prisma.category.update({ where: { id }, data: { title, handle, description, sortOrder } });
    await audit(admin.id, "CATEGORY_UPDATE", "category", id, title);
  } else {
    const created = await prisma.category.create({ data: { title, handle, description, sortOrder } });
    await audit(admin.id, "CATEGORY_CREATE", "category", created.id, title);
  }
  revalidatePath("/admin/categories"); revalidatePath("/store"); revalidatePath("/");
}

export async function deleteCategory(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) throw new Error(`Cannot delete: ${count} product(s) still use this category. Move them first.`);
  await prisma.category.delete({ where: { id } });
  await audit(admin.id, "CATEGORY_DELETE", "category", id);
  revalidatePath("/admin/categories");
}

/* ---------------- Products ---------------- */

const variantSchema = z.object({
  size: z.string().min(1), color: z.string().min(1),
  priceBDT: z.number().min(0), compareAtBDT: z.number().min(0).optional(),
  costBDT: z.number().min(0).optional(), stock: z.number().int().min(0),
  isAvailable: z.boolean().default(true),
});

export async function saveProduct(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const handleRaw = String(formData.get("handle") ?? "").trim();
  const subtitle = String(formData.get("subtitle") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  const isActive = formData.get("isActive") === "on";
  const isNew = formData.get("isNew") === "on";
  const isBestseller = formData.get("isBestseller") === "on";
  const discountTypeRaw = String(formData.get("discountType") ?? "");
  const discountType = discountTypeRaw === "PERCENT" || discountTypeRaw === "FIXED" ? discountTypeRaw : null;
  const discountValue = discountType ? money(formData.get("discountValue")) : null;
  const costPriceBDT = money(formData.get("costPriceBDT")) || null;

  const imagesRaw = String(formData.get("images") ?? "[]");
  let images: { url: string; alt: string }[] = [];
  try { images = JSON.parse(imagesRaw); } catch { images = []; }
  images = images.filter((i) => i.url?.startsWith("http")).slice(0, 12);

  const variantsRaw = String(formData.get("variants") ?? "[]");
  let variants: z.infer<typeof variantSchema>[] = [];
  try { variants = z.array(variantSchema).parse(JSON.parse(variantsRaw)); } catch { throw new Error("Invalid variant data. Check prices and stock."); }
  const seen = new Set<string>();
  for (const v of variants) {
    const key = `${v.size.toLowerCase()}|${v.color.toLowerCase()}`;
    if (seen.has(key)) throw new Error(`Duplicate variant: ${v.color} / ${v.size}. Each size+color can appear once.`);
    seen.add(key);
  }
  if (title.length < 3) throw new Error("Product title is required.");
  if (!variants.length) throw new Error("Add at least one variant (size + color + price + stock).");

  const handle = slugify(handleRaw || title);
  const data = {
    title, handle, subtitle, description, categoryId, isActive, isNew, isBestseller,
    discountType: discountType as "PERCENT" | "FIXED" | null,
    discountValue, costPriceBDT,
  };

  let productId = id;
  await prisma.$transaction(async (tx) => {
    if (id) {
      await tx.product.update({ where: { id }, data });
      productId = id;
    } else {
      const created = await tx.product.create({ data });
      productId = created.id;
    }
    await tx.productImage.deleteMany({ where: { productId } });
    if (images.length) {
      await tx.productImage.createMany({ data: images.map((im, i) => ({ productId, url: im.url, alt: im.alt ?? "", sortOrder: i })) });
    }
    // Sync variants: upsert by size+color, delete removed ones, log stock changes
    const existing = await tx.productVariant.findMany({ where: { productId } });
    const keepIds = new Set<string>();
    for (const v of variants) {
      const match = existing.find((e) => e.size.toLowerCase() === v.size.toLowerCase() && e.color.toLowerCase() === v.color.toLowerCase());
      if (match) {
        keepIds.add(match.id);
        if (match.stock !== v.stock) {
          await tx.inventoryMovement.create({
            data: { variantId: match.id, quantityDelta: v.stock - match.stock, beforeQty: match.stock, afterQty: v.stock, reason: "MANUAL_ADJUST", adminId: admin.id, note: `Edited via product form: ${title}` },
          });
        }
        await tx.productVariant.update({
          where: { id: match.id },
          data: { priceBDT: v.priceBDT, compareAtBDT: v.compareAtBDT ?? null, costBDT: v.costBDT ?? null, stock: v.stock, isAvailable: v.isAvailable },
        });
      } else {
        const created = await tx.productVariant.create({
          data: { productId, size: v.size, color: v.color, priceBDT: v.priceBDT, compareAtBDT: v.compareAtBDT ?? null, costBDT: v.costBDT ?? null, stock: v.stock, isAvailable: v.isAvailable },
        });
        keepIds.add(created.id);
        if (v.stock !== 0) {
          await tx.inventoryMovement.create({
            data: { variantId: created.id, quantityDelta: v.stock, beforeQty: 0, afterQty: v.stock, reason: "INITIAL", adminId: admin.id, note: `New variant: ${title}` },
          });
        }
      }
    }
    const removed = existing.filter((e) => !keepIds.has(e.id));
    if (removed.length) await tx.productVariant.deleteMany({ where: { id: { in: removed.map((r) => r.id) } } });
  });

  await audit(admin.id, id ? "PRODUCT_UPDATE" : "PRODUCT_CREATE", "product", productId, title);
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}/edit`);
  revalidatePath("/store"); revalidatePath("/"); revalidatePath("/admin/inventory");
  return { id: productId };
}

export async function archiveProduct(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  const product = await prisma.product.update({ where: { id }, data: { archived: true, isActive: false } });
  await audit(admin.id, "PRODUCT_ARCHIVE", "product", id, product.title);
  revalidatePath("/admin/products"); revalidatePath("/store"); revalidatePath("/");
}

export async function restoreProduct(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  await prisma.product.update({ where: { id }, data: { archived: false } });
  await audit(admin.id, "PRODUCT_RESTORE", "product", id);
  revalidatePath("/admin/products"); revalidatePath("/store"); revalidatePath("/");
}

export async function adjustStock(formData: FormData) {
  const admin = await guard();
  const variantId = String(formData.get("variantId") ?? "");
  const newStock = Number(formData.get("stock"));
  if (!Number.isInteger(newStock) || newStock < 0) throw new Error("Stock must be a whole number ≥ 0.");
  await prisma.$transaction(async (tx) => {
    const v = await tx.productVariant.findUnique({ where: { id: variantId } });
    if (!v) throw new Error("Variant not found.");
    if (v.stock === newStock) return;
    await tx.productVariant.update({ where: { id: variantId }, data: { stock: newStock } });
    await tx.inventoryMovement.create({
      data: { variantId, quantityDelta: newStock - v.stock, beforeQty: v.stock, afterQty: newStock, reason: "MANUAL_ADJUST", adminId: admin.id, note: "Inventory page adjustment" },
    });
  });
  await audit(admin.id, "STOCK_ADJUST", "variant", variantId, `→ ${newStock}`);
  revalidatePath("/admin/inventory"); revalidatePath("/admin/products"); revalidatePath("/store");
}

/* ---------------- Promo codes ---------------- */

export async function savePromo(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const type = String(formData.get("type") ?? "PERCENT") === "FIXED" ? "FIXED" : "PERCENT";
  const value = money(formData.get("value"));
  const minOrderBDT = money(formData.get("minOrderBDT")) || null;
  const maxUsesRaw = String(formData.get("maxUses") ?? "").trim();
  const maxUses = maxUsesRaw ? Number(maxUsesRaw) : null;
  const startsAt = String(formData.get("startsAt") ?? "") ? new Date(String(formData.get("startsAt"))) : null;
  const expiresAt = String(formData.get("expiresAt") ?? "") ? new Date(String(formData.get("expiresAt"))) : null;
  const isActive = formData.get("isActive") === "on";
  if (!code || value <= 0) throw new Error("Code and a value greater than 0 are required.");
  const data = { code, type: type as "PERCENT" | "FIXED", value, minOrderBDT, maxUses, startsAt, expiresAt, isActive };
  if (id) {
    await prisma.promoCode.update({ where: { id }, data });
    await audit(admin.id, "PROMO_UPDATE", "promo", id, code);
  } else {
    const c = await prisma.promoCode.create({ data });
    await audit(admin.id, "PROMO_CREATE", "promo", c.id, code);
  }
  revalidatePath("/admin/products");
}

export async function deletePromo(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  await prisma.promoCode.delete({ where: { id } });
  await audit(admin.id, "PROMO_DELETE", "promo", id);
  revalidatePath("/admin/products");
}

/* ---------------- Orders ---------------- */

const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED", "DELIVERED"],
  RETURNED: ["EXCHANGED"],
  CANCELLED: [], EXCHANGE_REQUESTED: ["EXCHANGED"], EXCHANGED: [],
};

export async function updateOrderStatus(formData: FormData) {
  const admin = await guard();
  const orderId = String(formData.get("orderId") ?? "");
  const next = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "").trim() || null;

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order) throw new Error("Order not found.");
    const allowed = VALID_TRANSITIONS[order.status] ?? [];
    if (!allowed.includes(next)) throw new Error(`Cannot move order from ${order.status.replace(/_/g, " ")} to ${next.replace(/_/g, " ")}.`);

    if (next === "CANCELLED" && order.stockDeducted && !order.stockRestored) {
      for (const item of order.items) {
        if (!item.variantId) continue;
        const v = await tx.productVariant.findUnique({ where: { id: item.variantId } });
        if (!v) continue;
        const updated = await tx.productVariant.update({ where: { id: v.id }, data: { stock: { increment: item.quantity } } });
        await tx.inventoryMovement.create({
          data: { variantId: v.id, quantityDelta: item.quantity, beforeQty: v.stock, afterQty: updated.stock, reason: "ORDER_RESTORE", orderId: order.id, adminId: admin.id, note: `Order ${order.orderNumber} cancelled` },
        });
      }
      await tx.order.update({ where: { id: orderId }, data: { stockRestored: true } });
    }

    await tx.order.update({ where: { id: orderId }, data: { status: next as never } });
    await tx.orderHistory.create({ data: { orderId, status: next as never, note: note ?? `Status → ${next.replace(/_/g, " ")} by ${admin.name}` } });
  });
  await audit(admin.id, "ORDER_STATUS", "order", orderId, `→ ${next}`);
  revalidatePath(`/admin/orders/${orderId}`); revalidatePath("/admin/orders"); revalidatePath("/admin");
}

export async function updatePaymentStatus(formData: FormData) {
  const admin = await guard();
  const orderId = String(formData.get("orderId") ?? "");
  const paymentStatus = String(formData.get("paymentStatus") ?? "");
  if (!["UNPAID", "COLLECTED", "PARTIALLY_REFUNDED", "REFUNDED"].includes(paymentStatus)) throw new Error("Invalid payment status.");
  await prisma.order.update({ where: { id: orderId }, data: { paymentStatus: paymentStatus as never } });
  await audit(admin.id, "PAYMENT_STATUS", "order", orderId, paymentStatus);
  revalidatePath(`/admin/orders/${orderId}`); revalidatePath("/admin/orders"); revalidatePath("/admin");
}

/* ---------------- Returns & exchanges ---------------- */

export async function createReturn(formData: FormData) {
  const admin = await guard();
  const orderId = String(formData.get("orderId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error("Order not found.");
  if (order.status !== "DELIVERED") throw new Error("Only delivered orders can be marked for return.");
  await prisma.$transaction(async (tx) => {
    await tx.returnRecord.create({ data: { orderId, reason, status: "REQUESTED" } });
    await tx.order.update({ where: { id: orderId }, data: { status: "RETURN_REQUESTED" } });
    await tx.orderHistory.create({ data: { orderId, status: "RETURN_REQUESTED", note: reason || "Return requested" } });
  });
  await audit(admin.id, "RETURN_REQUEST", "order", orderId, reason);
  revalidatePath(`/admin/orders/${orderId}`); revalidatePath("/admin/orders");
}

export async function resolveReturn(formData: FormData) {
  const admin = await guard();
  const returnId = String(formData.get("returnId") ?? "");
  const action = String(formData.get("action") ?? "");
  const inspectionNote = String(formData.get("inspectionNote") ?? "").trim() || null;

  await prisma.$transaction(async (tx) => {
    const ret = await tx.returnRecord.findUnique({ where: { id: returnId }, include: { order: { include: { items: true } } } });
    if (!ret) throw new Error("Return not found.");
    const order = ret.order;

    if (action === "reject") {
      await tx.returnRecord.update({ where: { id: returnId }, data: { status: "REJECTED", inspectionNote } });
      await tx.order.update({ where: { id: order.id }, data: { status: "DELIVERED" } });
      await tx.orderHistory.create({ data: { orderId: order.id, status: "DELIVERED", note: "Return rejected" } });
    } else if (action === "approve") {
      await tx.returnRecord.update({ where: { id: returnId }, data: { status: "APPROVED", inspectionNote } });
    } else if (action === "received-sellable" || action === "received-damaged") {
      const sellable = action === "received-sellable";
      await tx.returnRecord.update({ where: { id: returnId }, data: { status: "RECEIVED", isSellable: sellable, inspectionNote } });
      if (sellable) {
        for (const item of order.items) {
          if (!item.variantId) continue;
          const v = await tx.productVariant.findUnique({ where: { id: item.variantId } });
          if (!v) continue;
          const updated = await tx.productVariant.update({ where: { id: v.id }, data: { stock: { increment: item.quantity } } });
          await tx.inventoryMovement.create({
            data: { variantId: v.id, quantityDelta: item.quantity, beforeQty: v.stock, afterQty: updated.stock, reason: "RETURN_SELLABLE", orderId: order.id, adminId: admin.id, note: `Return received (sellable) — ${order.orderNumber}` },
          });
        }
      } else {
        for (const item of order.items) {
          if (!item.variantId) continue;
          const v = await tx.productVariant.findUnique({ where: { id: item.variantId } });
          if (!v) continue;
          await tx.inventoryMovement.create({
            data: { variantId: v.id, quantityDelta: 0, beforeQty: v.stock, afterQty: v.stock, reason: "RETURN_DAMAGED", orderId: order.id, adminId: admin.id, note: `Return received (damaged, not restocked) — ${order.orderNumber}` },
          });
        }
      }
      await tx.returnRecord.update({ where: { id: returnId }, data: { status: "COMPLETED" } });
      await tx.order.update({ where: { id: order.id }, data: { status: "RETURNED" } });
      await tx.orderHistory.create({ data: { orderId: order.id, status: "RETURNED", note: sellable ? "Return received — sellable, stock restored" : "Return received — damaged, stock NOT restored" } });
    } else if (action === "exchange") {
      const replacementVariantId = String(formData.get("replacementVariantId") ?? "");
      const replacement = await tx.productVariant.findUnique({ where: { id: replacementVariantId } });
      if (!replacement) throw new Error("Select a replacement variant.");
      const needed = order.items.reduce((s, i) => s + i.quantity, 0);
      if (replacement.stock < needed) throw new Error(`Replacement has only ${replacement.stock} in stock.`);
      const updated = await tx.productVariant.update({ where: { id: replacement.id }, data: { stock: { decrement: needed } } });
      await tx.inventoryMovement.create({
        data: { variantId: replacement.id, quantityDelta: -needed, beforeQty: replacement.stock, afterQty: updated.stock, reason: "EXCHANGE_OUT", orderId: order.id, adminId: admin.id, note: `Exchange replacement for ${order.orderNumber}` },
      });
      // Return originals as sellable (assumed inspected ok)
      for (const item of order.items) {
        if (!item.variantId || item.variantId === replacement.id) continue;
        const v = await tx.productVariant.findUnique({ where: { id: item.variantId } });
        if (!v) continue;
        const u = await tx.productVariant.update({ where: { id: v.id }, data: { stock: { increment: item.quantity } } });
        await tx.inventoryMovement.create({
          data: { variantId: v.id, quantityDelta: item.quantity, beforeQty: v.stock, afterQty: u.stock, reason: "EXCHANGE_IN", orderId: order.id, adminId: admin.id, note: `Exchange original returned — ${order.orderNumber}` },
        });
      }
      await tx.returnRecord.update({ where: { id: returnId }, data: { status: "COMPLETED", isSellable: true, replacementVariantId, inspectionNote } });
      await tx.order.update({ where: { id: order.id }, data: { status: "EXCHANGED" } });
      await tx.orderHistory.create({ data: { orderId: order.id, status: "EXCHANGED", note: `Exchanged → ${replacement.color} / ${replacement.size}` } });
    } else {
      throw new Error("Unknown return action.");
    }
  });
  await audit(admin.id, "RETURN_RESOLVE", "return", returnId, action);
  revalidatePath("/admin/orders"); revalidatePath("/admin/inventory"); revalidatePath("/admin");
}

/* ---------------- Expenses ---------------- */

export async function saveExpense(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  const date = new Date(String(formData.get("date") ?? ""));
  const amountBDT = money(formData.get("amountBDT"));
  const categoryId = String(formData.get("categoryId") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (Number.isNaN(date.getTime())) throw new Error("Date is required.");
  if (amountBDT <= 0) throw new Error("Amount must be greater than 0.");
  if (!categoryId) throw new Error("Category is required.");
  const data = { date, amountBDT, categoryId, note };
  if (id) {
    await prisma.expense.update({ where: { id }, data });
    await audit(admin.id, "EXPENSE_UPDATE", "expense", id, `৳${amountBDT}`);
  } else {
    const e = await prisma.expense.create({ data });
    await audit(admin.id, "EXPENSE_CREATE", "expense", e.id, `৳${amountBDT}`);
  }
  revalidatePath("/admin/expenses"); revalidatePath("/admin/reports"); revalidatePath("/admin");
}

export async function deleteExpense(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  await prisma.expense.delete({ where: { id } });
  await audit(admin.id, "EXPENSE_DELETE", "expense", id);
  revalidatePath("/admin/expenses"); revalidatePath("/admin/reports"); revalidatePath("/admin");
}

export async function saveExpenseCategory(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const kind = String(formData.get("kind") ?? "OPERATING") === "INVENTORY" ? "INVENTORY" : "OPERATING";
  if (name.length < 2) throw new Error("Category name is required.");
  if (id) await prisma.expenseCategory.update({ where: { id }, data: { name, kind: kind as never } });
  else await prisma.expenseCategory.create({ data: { name, kind: kind as never } });
  await audit(admin.id, "EXPENSE_CATEGORY_SAVE", "expenseCategory", id || null, name);
  revalidatePath("/admin/expenses");
}

export async function deleteExpenseCategory(formData: FormData) {
  const admin = await guard();
  const id = String(formData.get("id") ?? "");
  const count = await prisma.expense.count({ where: { categoryId: id } });
  if (count > 0) throw new Error(`Cannot delete: ${count} expense(s) use this category.`);
  await prisma.expenseCategory.delete({ where: { id } });
  await audit(admin.id, "EXPENSE_CATEGORY_DELETE", "expenseCategory", id);
  revalidatePath("/admin/expenses");
}

/* ---------------- Settings ---------------- */

export async function saveSettings(formData: FormData) {
  const admin = await guard();
  const storeName = String(formData.get("storeName") ?? "").trim() || "KHOJ Clothing";
  const contactPhone = String(formData.get("contactPhone") ?? "").trim();
  const contactEmail = String(formData.get("contactEmail") ?? "").trim();
  const insideDhakaChargeBDT = money(formData.get("insideDhakaChargeBDT"));
  const outsideDhakaChargeBDT = money(formData.get("outsideDhakaChargeBDT"));
  const freeDeliveryThresholdBDT = money(formData.get("freeDeliveryThresholdBDT"));
  const lowStockThreshold = Math.max(0, Number(formData.get("lowStockThreshold") ?? 5) || 0);
  const adminEmail = String(formData.get("adminEmail") ?? "").trim();
  await prisma.storeSetting.upsert({
    where: { id: "singleton" },
    update: { storeName, contactPhone, contactEmail, insideDhakaChargeBDT, outsideDhakaChargeBDT, freeDeliveryThresholdBDT, lowStockThreshold, adminEmail },
    create: { id: "singleton", storeName, contactPhone, contactEmail, insideDhakaChargeBDT, outsideDhakaChargeBDT, freeDeliveryThresholdBDT, lowStockThreshold, adminEmail },
  });
  await audit(admin.id, "SETTINGS_UPDATE", "settings", "singleton");
  revalidatePath("/admin/settings"); revalidatePath("/checkout"); revalidatePath("/shipping"); revalidatePath("/cart");
}

/* ---------------- Customers (display only edits) ---------------- */

export async function updateCustomerNote(formData: FormData) {
  const admin = await guard();
  void admin; void formData;
  throw new Error("Customer records are created automatically from orders. Edit details come from their latest order.");
}

export { normalizeBdPhone, isValidBdPhone };
