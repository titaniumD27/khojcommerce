import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import { productService, categoryService } from "@/services";
import { cn } from "@/lib/utils/format";

export const metadata = { title: "Store", description: "Shop all KHOJ Clothing products in Bangladesh." };

export default async function StorePage({ searchParams }: { searchParams: Promise<{ category?: string; sort?: string }> }) {
  const params = await searchParams;
  const [cats, all] = await Promise.all([categoryService.list(), productService.list()]);
  let items = params.category ? all.filter((p) => p.categoryHandle === params.category) : [...all];
  if (params.sort === "price-asc") items.sort((a, b) => Math.min(...a.variants.map((v) => v.priceBDT)) - Math.min(...b.variants.map((v) => v.priceBDT)));
  if (params.sort === "price-desc") items.sort((a, b) => Math.max(...b.variants.map((v) => v.priceBDT)) - Math.max(...a.variants.map((v) => v.priceBDT)));
  if (params.sort === "new") items = [...items].reverse();

  const chip = (label: string, href: string, active: boolean) => (
    <Link key={label} href={href} className={cn("rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors", active ? "border-[#800020] bg-[#800020] text-white" : "border-neutral-300 text-neutral-700 hover:border-[#800020] hover:text-[#800020]")}>{label}</Link>
  );

  return (
    <div className="content-container pb-20 pt-28 md:pt-32">
      <h1 className="font-serif text-4xl font-bold tracking-tight md:text-5xl">Store</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600">All KHOJ Clothing — prices in BDT (৳), Cash on Delivery across Bangladesh.</p>

      <div className="mt-8 flex flex-wrap items-center gap-2" aria-label="Filter by category">
        {chip("All", "/store", !params.category)}
        {cats.map((c) => chip(c.title, `/store?category=${c.handle}`, params.category === c.handle))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Sort products">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Sort:</span>
        {chip("Featured", "/store", !params.sort)}
        {chip("Newest", "/store?sort=new", params.sort === "new")}
        {chip("Price ↑", "/store?sort=price-asc", params.sort === "price-asc")}
        {chip("Price ↓", "/store?sort=price-desc", params.sort === "price-desc")}
      </div>

      {items.length === 0 ? (
        <p className="py-16 text-center text-sm text-neutral-500">No products in this category yet.</p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
