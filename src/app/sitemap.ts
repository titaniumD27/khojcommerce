import type { MetadataRoute } from "next";
import { productService } from "@/services";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
  const products = await productService.list();
  const staticRoutes = ["", "/store", "/categories", "/search", "/contact", "/shipping", "/returns", "/privacy", "/terms"];
  return [
    ...staticRoutes.map((r) => ({ url: `${base}${r}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: r === "" ? 1 : 0.8 })),
    ...products.map((p) => ({ url: `${base}/products/${p.handle}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.9 })),
  ];
}
