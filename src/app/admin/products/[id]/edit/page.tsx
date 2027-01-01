import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import ProductForm from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: [{ color: "asc" }, { size: "asc" }] } } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } }),
  ]);
  if (!product) notFound();

  return (
    <div>
      <PageHeader title={`Edit — ${product.title}`} subtitle={product.archived ? "This product is archived and hidden from the storefront." : "Changes save immediately and appear on the storefront."} />
      <ProductForm
        productId={product.id}
        categories={categories}
        initial={{
          title: product.title, handle: product.handle, subtitle: product.subtitle ?? "", description: product.description,
          categoryId: product.categoryId ?? "", isActive: product.isActive, isNew: product.isNew, isBestseller: product.isBestseller,
          discountType: product.discountType ?? "", discountValue: product.discountValue ? String(Number(product.discountValue)) : "",
          costPriceBDT: product.costPriceBDT ? String(Number(product.costPriceBDT)) : "",
        }}
        initialImages={product.images.map((i) => ({ url: i.url, alt: i.alt }))}
        initialVariants={product.variants.map((v) => ({
          size: v.size, color: v.color, priceBDT: Number(v.priceBDT),
          compareAtBDT: v.compareAtBDT ? Number(v.compareAtBDT) : null,
          costBDT: v.costBDT ? Number(v.costBDT) : null,
          stock: v.stock, isAvailable: v.isAvailable,
        }))}
      />
    </div>
  );
}
