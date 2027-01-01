import { products as mockProducts, categories as mockCategories, getProductByHandle, getCategoryByHandle } from "@/data/catalog";
import { dbProducts, dbCategories } from "@/lib/db/services";
import type { Category, Product } from "@/types";

/**
 * Storefront data access. Tries the database first (Phase 2);
 * falls back to the Phase-1 mock catalogue if the DB is unreachable,
 * so `npm run dev` still works before setup. See README.
 */

async function withFallback<T>(fn: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    const result = await fn();
    if (Array.isArray(result) && result.length === 0) return fallback();
    return result;
  } catch {
    return fallback();
  }
}

export const productService = {
  async list(): Promise<Product[]> {
    return withFallback(() => dbProducts.list(), () => mockProducts);
  },
  async getByHandle(handle: string): Promise<Product | null> {
    try {
      const fromDb = await dbProducts.getByHandle(handle);
      if (fromDb) return fromDb;
    } catch { /* fall through to mock */ }
    return getProductByHandle(handle) ?? null;
  },
  async search(query: string): Promise<Product[]> {
    return withFallback(() => dbProducts.search(query), () => {
      const q = query.trim().toLowerCase();
      if (!q) return mockProducts;
      return mockProducts.filter((p) => [p.title, p.subtitle ?? "", p.description, p.categoryTitle, ...p.tags].join(" ").toLowerCase().includes(q));
    });
  },
  async byCategory(handle: string): Promise<Product[]> {
    return withFallback(() => dbProducts.byCategory(handle), () => mockProducts.filter((p) => p.categoryHandle === handle));
  },
  async bestsellers(limit = 8): Promise<Product[]> {
    return withFallback(() => dbProducts.bestsellers(limit), () => {
      const flagged = mockProducts.filter((p) => p.isBestseller);
      return (flagged.length ? flagged : mockProducts).slice(0, limit);
    });
  },
};

export const categoryService = {
  async list(): Promise<Category[]> {
    return withFallback(() => dbCategories.list(), () => mockCategories);
  },
  async getByHandle(handle: string): Promise<Category | null> {
    try {
      const fromDb = await dbCategories.getByHandle(handle);
      if (fromDb) return fromDb;
    } catch { /* fall through */ }
    return getCategoryByHandle(handle) ?? null;
  },
};
