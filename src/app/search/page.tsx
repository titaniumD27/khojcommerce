import { Search } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import { productService } from "@/services";

export const metadata = { title: "Search", description: "Search KHOJ Clothing products." };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = await productService.search(q);

  return (
    <div className="content-container pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Search</h1>
      <form action="/search" method="get" className="mt-8 flex max-w-xl items-center gap-3 rounded-full border border-neutral-300 bg-white px-5 py-3 focus-within:border-[#800020]">
        <Search className="h-5 w-5 shrink-0 text-neutral-400" />
        <input name="q" defaultValue={q} placeholder="Search hoodies, shirts, dresses…" aria-label="Search products" className="w-full bg-transparent text-sm outline-none placeholder:text-neutral-400" />
        <button type="submit" className="shrink-0 rounded-full bg-[#800020] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white">Search</button>
      </form>
      <p className="mt-6 text-sm text-neutral-600" role="status">
        {q ? `${results.length} result${results.length === 1 ? "" : "s"} for “${q}”` : "Showing all products — type to search."}
      </p>
      {results.length === 0 ? (
        <p className="py-16 text-center text-sm text-neutral-500">Nothing matched. Try “hoodie”, “shirt” or “dress”.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
