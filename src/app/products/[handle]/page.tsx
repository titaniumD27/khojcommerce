import { notFound } from "next/navigation";
import { productService } from "@/services";
import ProductDetail from "@/components/products/ProductDetail";
import ProductCard from "@/components/products/ProductCard";

// export async function generateStaticParams() {
//   const all = await productService.list();
//   return all.map((p) => ({ handle: p.handle }));
// }

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = await productService.getByHandle(handle);
  if (!product) return { title: "Product not found" };
  return { title: product.title, description: product.description };
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = await productService.getByHandle(handle);
  if (!product) notFound();
  const all = await productService.list();
  const related = all.filter((p) => p.categoryHandle === product.categoryHandle && p.id !== product.id).slice(0, 4);

  return (
    <div className="pt-24 md:pt-28">
      <ProductDetail product={product} />
      {related.length > 0 && (
        <section className="content-container pb-20 pt-4" aria-label="Related products">
          <h2 className="font-serif text-3xl font-bold tracking-tight">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
