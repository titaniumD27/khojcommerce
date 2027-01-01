import { prisma } from "@/lib/db/prisma";
import ProductForm from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } });
  return (
    <div>
      <PageHeader title="New product" subtitle="Add details, images and size/color variants with their own prices and stock." />
      <ProductForm
        categories={categories}
        initial={{ title: "", handle: "", subtitle: "", description: "", categoryId: "", isActive: true, isNew: false, isBestseller: false, discountType: "", discountValue: "", costPriceBDT: "" }}
        initialImages={[]}
        initialVariants={[]}
      />
    </div>
  );
}
