import { prisma } from "@/lib/db/prisma";
import { PageHeader, EmptyState, inputCls, labelCls } from "@/components/admin/ui";
import { saveCategory, deleteCategory } from "@/lib/admin/actions";
import ConfirmForm from "@/components/admin/ConfirmForm";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });

  const btn = "rounded-full border px-3 py-1.5 text-xs font-bold";
  return (
    <div>
      <PageHeader title="Categories" subtitle="Categories group products on the storefront. A category can only be deleted when no products use it." />

      {categories.length === 0 ? (
        <EmptyState title="No categories yet" message="Create your first category below — for example “Ready to Wear” or “Winter Drop”." />
      ) : (
        <div className="space-y-3">
          {categories.map((c) => (
            <div key={c.id} className="rounded-2xl border border-[#e6e0d5] bg-white p-4">
              <form action={saveCategory} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <input type="hidden" name="id" value={c.id} />
                <div><label className={labelCls}>Title</label><input name="title" required defaultValue={c.title} className={inputCls} /></div>
                <div><label className={labelCls}>Handle</label><input name="handle" defaultValue={c.handle} className={inputCls} /></div>
                <div><label className={labelCls}>Description</label><input name="description" defaultValue={c.description ?? ""} className={inputCls} /></div>
                <div><label className={labelCls}>Sort order</label><input name="sortOrder" type="number" defaultValue={c.sortOrder} className={inputCls} /></div>
                <div className="flex items-end gap-2 pb-0.5">
                  <button className="rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white">Save</button>
                  <span className="text-xs text-neutral-500">{c._count.products} product(s)</span>
                </div>
              </form>
              <div className="mt-3 flex justify-end">
                <ConfirmForm action={deleteCategory} fields={{ id: c.id }} confirmMessage={`Delete category “${c.title}”? Products must be moved first.`} submitLabel="Delete category" className={`${btn} border-red-200 text-red-600`} />
              </div>
            </div>
          ))}
        </div>
      )}

      <form action={saveCategory} className="mt-6 rounded-2xl border border-[#e6e0d5] bg-white p-5">
        <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Add category</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div><label className={labelCls}>Title *</label><input name="title" required className={inputCls} placeholder="e.g. Winter Drop" /></div>
          <div><label className={labelCls}>Handle (optional)</label><input name="handle" className={inputCls} placeholder="auto from title" /></div>
          <div><label className={labelCls}>Description</label><input name="description" className={inputCls} /></div>
          <div><label className={labelCls}>Sort order</label><input name="sortOrder" type="number" defaultValue={0} className={inputCls} /></div>
        </div>
        <button className="mt-4 rounded-full bg-[#800020] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#4B0A14]">Create category</button>
      </form>
    </div>
  );
}
