import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { formatBDT } from "@/lib/utils/format";
import { PageHeader, EmptyState, thCls, tdCls } from "@/components/admin/ui";
import { archiveProduct, restoreProduct, savePromo, deletePromo } from "@/lib/admin/actions";
import ConfirmForm from "@/components/admin/ConfirmForm";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; show?: string }> }) {
  const { q = "", show = "active" } = await searchParams;
  const archived = show === "archived";

  const products = await prisma.product.findMany({
    where: {
      archived,
      ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" as const } }, { handle: { contains: q, mode: "insensitive" as const } }] } : {}),
    },
    include: { category: true, images: { orderBy: { sortOrder: "asc" }, take: 1 }, variants: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const promos = await prisma.promoCode.findMany({ orderBy: { createdAt: "desc" } });

  const btn = "rounded-full border px-3 py-1.5 text-xs font-bold";
  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Manage products, variants, prices, discounts and promo codes."
        action={<Link href="/admin/products/new" className="rounded-full bg-[#800020] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#4B0A14]">+ New product</Link>}
      />

      <form method="get" className="mb-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search products…" className="min-w-[220px] flex-1 rounded-full border border-[#d8d1c4] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7f1d2d]" />
        <select name="show" defaultValue={show} className="rounded-full border border-[#d8d1c4] bg-white px-4 py-2.5 text-sm">
          <option value="active">Active products</option>
          <option value="archived">Archived</option>
        </select>
        <button className="rounded-full bg-[#4B0A14] px-5 py-2.5 text-sm font-bold text-white">Search</button>
      </form>

      {products.length === 0 ? (
        <EmptyState title="No products found" message={archived ? "No archived products. Archived products are hidden from the storefront but keep their order history." : "Create your first product — add images, sizes, colors, prices and stock. It will appear on the storefront immediately."} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">
          <table className="w-full min-w-[760px]">
            <thead className="bg-[#faf7f0]"><tr><th className={thCls}>Product</th><th className={thCls}>Category</th><th className={thCls}>Variants</th><th className={thCls}>Price</th><th className={thCls}>Stock</th><th className={thCls}>Status</th><th className={thCls}>Actions</th></tr></thead>
            <tbody>
              {products.map((p) => {
                const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                const minPrice = p.variants.length ? Math.min(...p.variants.map((v) => Number(v.priceBDT))) : 0;
                return (
                  <tr key={p.id} className="border-t border-[#f0eadc]">
                    <td className={tdCls}>
                      <div className="flex items-center gap-3">
                        {p.images[0]?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.images[0].url} alt="" className="h-11 w-11 rounded-lg object-cover" />
                        ) : <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#f3eee3] text-[9px] font-bold text-neutral-400">NO IMG</span>}
                        <div><Link href={`/admin/products/${p.id}/edit`} className="font-semibold text-[#4B0A14] hover:text-[#800020]">{p.title}</Link><div className="text-xs text-neutral-400">/{p.handle}</div></div>
                      </div>
                    </td>
                    <td className={tdCls}>{p.category?.title ?? "—"}</td>
                    <td className={tdCls}>{p.variants.length}</td>
                    <td className={tdCls}>{minPrice ? formatBDT(minPrice) : "—"}</td>
                    <td className={tdCls}><span className={totalStock === 0 ? "font-bold text-red-600" : totalStock <= 5 ? "font-bold text-amber-700" : ""}>{totalStock}</span></td>
                    <td className={tdCls}>{archived ? <span className="rounded-full bg-neutral-200 px-2.5 py-1 text-[11px] font-bold">ARCHIVED</span> : p.isActive ? <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">ACTIVE</span> : <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">HIDDEN</span>}</td>
                    <td className={tdCls}>
                      <div className="flex flex-wrap gap-1.5">
                        <Link href={`/admin/products/${p.id}/edit`} className={`${btn} border-[#800020] text-[#800020]`}>Edit</Link>
                        {!archived ? (
                          <ConfirmForm action={archiveProduct} fields={{ id: p.id }} confirmMessage={`Archive “${p.title}”? It will be hidden from the storefront. Order history is preserved.`} submitLabel="Archive" className={`${btn} border-red-200 text-red-600`} />
                        ) : (
                          <ConfirmForm action={restoreProduct} fields={{ id: p.id }} confirmMessage={`Restore “${p.title}” from archive?`} submitLabel="Restore" className={`${btn} border-emerald-200 text-emerald-700`} />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <section className="mt-8 rounded-2xl border border-[#e6e0d5] bg-white p-5">
        <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Promo codes</h2>
        <p className="mt-1 text-xs text-neutral-500">Customers apply codes at checkout. Codes are always re-validated on the server.</p>
        <div className="mt-4 space-y-2">
          {promos.map((promo) => (
            <div key={promo.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eee8db] px-4 py-3">
              <div>
                <span className="font-mono font-bold text-[#4B0A14]">{promo.code}</span>
                <span className="ml-3 text-sm text-neutral-600">{promo.type === "PERCENT" ? `${Number(promo.value)}% off` : `${formatBDT(Number(promo.value))} off`}</span>
                <span className="ml-2 text-xs text-neutral-400">used {promo.usedCount}{promo.maxUses ? ` / ${promo.maxUses}` : ""}{promo.minOrderBDT ? ` · min ${formatBDT(Number(promo.minOrderBDT))}` : ""}{promo.expiresAt ? ` · expires ${promo.expiresAt.toLocaleDateString("en-GB")}` : ""}</span>
                {!promo.isActive && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">DISABLED</span>}
              </div>
              <ConfirmForm action={deletePromo} fields={{ id: promo.id }} confirmMessage={`Delete promo code ${promo.code}?`} submitLabel="Delete" className={`${btn} border-red-200 text-red-600`} />
            </div>
          ))}
          {promos.length === 0 && <p className="text-sm text-neutral-500">No promo codes yet.</p>}
        </div>

        <form action={savePromo} className="mt-5 grid gap-3 border-t border-[#eee8db] pt-5 sm:grid-cols-3 lg:grid-cols-6">
          <input name="code" required placeholder="CODE e.g. EID10" className="rounded-xl border border-[#d8d1c4] px-3 py-2.5 text-sm uppercase" />
          <select name="type" className="rounded-xl border border-[#d8d1c4] px-3 py-2.5 text-sm"><option value="PERCENT">% percent</option><option value="FIXED">৳ fixed</option></select>
          <input name="value" required type="number" min="0.01" step="0.01" placeholder="Value" className="rounded-xl border border-[#d8d1c4] px-3 py-2.5 text-sm" />
          <input name="minOrderBDT" type="number" min="0" step="1" placeholder="Min order ৳ (opt)" className="rounded-xl border border-[#d8d1c4] px-3 py-2.5 text-sm" />
          <input name="maxUses" type="number" min="1" step="1" placeholder="Max uses (opt)" className="rounded-xl border border-[#d8d1c4] px-3 py-2.5 text-sm" />
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs font-semibold"><input type="date" name="expiresAt" className="rounded-lg border border-[#d8d1c4] px-2 py-2 text-sm" aria-label="Expiry date" /></label>
            <label className="flex items-center gap-1.5 text-xs font-semibold"><input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 accent-[#800020]" /> Active</label>
          </div>
          <button className="rounded-full bg-[#800020] py-2.5 text-sm font-bold text-white hover:bg-[#4B0A14] sm:col-span-3 lg:col-span-6">Create promo code</button>
        </form>
      </section>
    </div>
  );
}
