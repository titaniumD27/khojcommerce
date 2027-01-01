import { prisma } from "@/lib/db/prisma";
import type { Category, Product } from "@/types";

type ProductRow = Awaited<ReturnType<typeof fetchProduct>>;

async function fetchProduct(where: { handle: string } | { id: string }) {
  return prisma.product.findFirst({
    where: { ...where, isActive: true, archived: false },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: [{ color: "asc" }, { size: "asc" }] },
    },
  });
}

function effectivePrice(priceBDT: number, product: { discountType: string | null; discountValue: { toNumber(): number } | null }) {
  if (product.discountType === "PERCENT" && product.discountValue) {
    return Math.round(priceBDT * (1 - product.discountValue.toNumber() / 100));
  }
  if (product.discountType === "FIXED" && product.discountValue) {
    return Math.max(0, Math.round(priceBDT - product.discountValue.toNumber()));
  }
  return priceBDT;
}

export function toStorefrontProduct(row: NonNullable<ProductRow>): Product {
  const images = row.images.length
    ? row.images.map((im) => ({ id: im.id, url: im.url, alt: im.alt }))
    : [{ id: `${row.id}-ph`, url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1200&auto=format&fit=crop", alt: row.title }];
  return {
    id: row.id,
    title: row.title,
    handle: row.handle,
    subtitle: row.subtitle ?? undefined,
    description: row.description,
    thumbnail: images[0].url,
    images,
    variants: row.variants.map((v) => ({
      id: v.id,
      title: `${v.color} / ${v.size}`,
      size: v.size,
      color: v.color,
      sku: v.sku ?? "",
      priceBDT: effectivePrice(Number(v.priceBDT), row),
      compareAtPriceBDT: v.compareAtBDT ? Number(v.compareAtBDT) : undefined,
      stock: v.stock,
      purchasable: v.isAvailable && v.stock > 0,
    })),
    sizes: [...new Set(row.variants.map((v) => v.size))],
    colors: [...new Set(row.variants.map((v) => v.color))],
    categoryHandle: row.category?.handle ?? "",
    categoryTitle: row.category?.title ?? "",
    tags: [],
    isNew: row.isNew,
    isBestseller: row.isBestseller,
  };
}

export const dbProducts = {
  async list(): Promise<Product[]> {
    const rows = await prisma.product.findMany({
      where: { isActive: true, archived: false },
      include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true },
      orderBy: { createdAt: "asc" },
    });
    return rows.map((r) => toStorefrontProduct(r as unknown as NonNullable<ProductRow>));
  },
  async getByHandle(handle: string): Promise<Product | null> {
    const row = await fetchProduct({ handle });
    return row ? toStorefrontProduct(row) : null;
  },
  async search(q: string): Promise<Product[]> {
    const all = await dbProducts.list();
    const needle = q.trim().toLowerCase();
    if (!needle) return all;
    return all.filter((p) => [p.title, p.subtitle ?? "", p.description, p.categoryTitle].join(" ").toLowerCase().includes(needle));
  },
  async byCategory(handle: string): Promise<Product[]> {
    const all = await dbProducts.list();
    return all.filter((p) => p.categoryHandle === handle);
  },
  async bestsellers(limit = 8): Promise<Product[]> {
    const all = await dbProducts.list();
    const flagged = all.filter((p) => p.isBestseller);
    return (flagged.length ? flagged : all).slice(0, limit);
  },
};

export const dbCategories = {
  async list(): Promise<Category[]> {
    const rows = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
    return rows.map((r) => ({ id: r.id, title: r.title, handle: r.handle, description: r.description ?? undefined }));
  },
  async getByHandle(handle: string): Promise<Category | null> {
    const r = await prisma.category.findUnique({ where: { handle } });
    return r ? { id: r.id, title: r.title, handle: r.handle, description: r.description ?? undefined } : null;
  },
};

export async function getStoreSettings() {
  const s = await prisma.storeSetting.upsert({ where: { id: "singleton" }, update: {}, create: { id: "singleton" } });
  return {
    storeName: s.storeName,
    contactPhone: s.contactPhone,
    contactEmail: s.contactEmail,
    insideDhakaChargeBDT: Number(s.insideDhakaChargeBDT),
    outsideDhakaChargeBDT: Number(s.outsideDhakaChargeBDT),
    freeDeliveryThresholdBDT: Number(s.freeDeliveryThresholdBDT),
    lowStockThreshold: s.lowStockThreshold,
    adminEmail: s.adminEmail,
  };
}
