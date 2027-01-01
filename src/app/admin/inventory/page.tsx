import { prisma } from "@/lib/db/prisma";
import { getStoreSettings } from "@/lib/db/services";
import { PageHeader, EmptyState, thCls, tdCls } from "@/components/admin/ui";
import { adjustStock } from "@/lib/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage({ searchParams }: { searchParams: Promise<{ q?: string; filter?: string }> }) {
  const { q = "", filter = "all" } = await searchParams;
  const settings = await getStoreSettings();

  const variants = await prisma.productVariant.findMany({
    where: {
      product: { archived: false, ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}) },
      ...(filter === "low" ? { stock: { gt: 0, lte: settings.lowStockThreshold } } : {}),
      ...(filter === "out" ? { stock: 0 } : {}),
      ...(filter === "unavailable" ? { isAvailable: false } : {}),
    },
    include: { product: { select: { title: true } } },
    orderBy: [{ product: { title: "asc" } }, { color: "asc" }, { size: "asc" }],
    take: 300,
  });

  const movements = await prisma.inventoryMovement.findMany({
    include: { variant: { include: { product: { select: { title: true } } } } },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <div>
      <PageHeader title="Inventory" subtitle={`Stock per size/color variant. Low stock = ${settings.lowStockThreshold} or fewer. Every change is recorded below.`} />

      <form method="get" className="mb-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search products…" className="min-w-[200px] flex-1 rounded-full border border-[#d8d1c4] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7f1d2d]" />
        <select name="filter" defaultValue={filter} className="rounded-full border border-[#d8d1c4] bg-white px-4 py-2.5 text-sm">
          <option value="all">All variants</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
          <option value="unavailable">Unavailable</option>
        </select>
        <button className="rounded-full bg-[#4B0A14] px-5 py-2.5 text-sm font-bold text-white">Filter</button>
      </form>

      {variants.length === 0 ? (
        <EmptyState title="No variants match" message="Try a different search or filter. Variants are created from the Products page." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">
          <table className="w-full min-w-[720px]">
            <thead className="bg-[#faf7f0]"><tr><th className={thCls}>Product</th><th className={thCls}>Variant</th><th className={thCls}>Price</th><th className={thCls}>Stock</th><th className={thCls}>Set stock</th></tr></thead>
            <tbody>
              {variants.map((v) => (
                <tr key={v.id} className="border-t border-[#f0eadc]">
                  <td className={tdCls}>{v.product.title}{!v.isAvailable && <span className="ml-2 rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] font-bold">UNAVAILABLE</span>}</td>
                  <td className={tdCls}>{v.color} / {v.size}</td>
                  <td className={tdCls}>৳{Number(v.priceBDT).toLocaleString("en-BD")}</td>
                  <td className={tdCls}>
                    <span className={v.stock === 0 ? "font-bold text-red-600" : v.stock <= settings.lowStockThreshold ? "font-bold text-amber-700" : "font-semibold"}>
                      {v.stock === 0 ? "Out of stock" : `${v.stock} in stock`}
                    </span>
                  </td>
                  <td className={tdCls}>
                    <form action={adjustStock} className="flex items-center gap-2">
                      <input type="hidden" name="variantId" value={v.id} />
                      <input name="stock" type="number" min="0" step="1" required defaultValue={v.stock} aria-label={`Stock for ${v.product.title} ${v.color} ${v.size}`} className="w-24 rounded-lg border border-[#d8d1c4] px-3 py-1.5 text-sm" />
                      <button className="rounded-full bg-[#800020] px-3.5 py-1.5 text-xs font-bold text-white">Update</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="mt-8">
        <h2 className="mb-3 font-serif text-lg font-bold text-[#4B0A14]">Recent stock movements</h2>
        <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">
          <table className="w-full min-w-[760px]">
            <thead className="bg-[#faf7f0]"><tr><th className={thCls}>When</th><th className={thCls}>Variant</th><th className={thCls}>Change</th><th className={thCls}>Before → After</th><th className={thCls}>Reason</th><th className={thCls}>Note</th></tr></thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id} className="border-t border-[#f0eadc]">
                  <td className={tdCls}>{m.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</td>
                  <td className={tdCls}>{m.variant.product.title} — {m.variant.color} / {m.variant.size}</td>
                  <td className={tdCls}><span className={m.quantityDelta > 0 ? "font-bold text-emerald-700" : m.quantityDelta < 0 ? "font-bold text-red-600" : "text-neutral-500"}>{m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}</span></td>
                  <td className={tdCls}>{m.beforeQty} → {m.afterQty}</td>
                  <td className={tdCls}><span className="rounded-full bg-[#f3eee3] px-2.5 py-1 text-[11px] font-bold">{m.reason.replace(/_/g, " ")}</span></td>
                  <td className={tdCls}>{m.note ?? "—"}</td>
                </tr>
              ))}
              {movements.length === 0 && <tr><td className={tdCls} colSpan={6}>No movements recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
