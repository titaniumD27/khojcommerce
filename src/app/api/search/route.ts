import { NextResponse } from "next/server";
import { dbProducts } from "@/lib/db/services";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  const results = await dbProducts.search(q);
  return NextResponse.json({
    results: results.slice(0, 8).map((p) => ({
      handle: p.handle,
      title: p.title,
      thumbnail: p.thumbnail,
      categoryTitle: p.categoryTitle,
      priceBDT: Math.min(...p.variants.map((v) => v.priceBDT)),
    })),
  });
}
