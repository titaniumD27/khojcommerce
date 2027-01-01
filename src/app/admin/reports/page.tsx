import { prisma } from "@/lib/db/prisma";
import { formatBDT } from "@/lib/utils/format";
import { getFinanceSummary, startOfDhakaDay, endOfDhakaDay, startOfDhakaMonth, endOfDhakaMonth } from "@/lib/finance/report";
import { PageHeader, inputCls, labelCls, thCls, tdCls } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string }> }) {
  const { range = "month", from, to } = await searchParams;
  const now = new Date();

  let fromDate: Date; let toDate: Date;
  if (range === "today") { fromDate = startOfDhakaDay(now); toDate = endOfDhakaDay(now); }
  else if (range === "custom" && from && to) { fromDate = new Date(`${from}T00:00:00+06:00`); toDate = new Date(`${to}T23:59:59.999+06:00`); }
  else { fromDate = startOfDhakaMonth(now); toDate = endOfDhakaMonth(now); }

  const [summary, topProducts, categoryExpenses, inventorySummary] = await Promise.all([
    getFinanceSummary(fromDate, toDate),
    prisma.orderItem.groupBy({
      by: ["productTitle"],
      where: { order: { createdAt: { gte: fromDate, lte: toDate }, status: { notIn: ["CANCELLED"] } } },
      _sum: { quantity: true, lineTotalBDT: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 10,
    }),
    prisma.expense.groupBy({ by: ["categoryId"], where: { date: { gte: fromDate, lte: toDate } }, _sum: { amountBDT: true }, orderBy: { _sum: { amountBDT: "desc" } } }),
    prisma.productVariant.aggregate({ _sum: { stock: true }, _count: true, where: { product: { archived: false } } }),
  ]);

  const expenseCategories = categoryExpenses.length
    ? await prisma.expenseCategory.findMany({ where: { id: { in: categoryExpenses.map((c) => c.categoryId) } } })
    : [];
  const catMap = new Map(expenseCategories.map((c) => [c.id, c]));

  const qs = new URLSearchParams({ range, ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString();
  const rows: [string, string][] = [
    ["Order value (eligible orders)", formatBDT(summary.orderValue)],
    ["Net sales (after discounts & returns)", formatBDT(summary.netSales)],
    ["Collected COD payments", formatBDT(summary.collectedCOD)],
    ["Outstanding COD (unpaid)", formatBDT(summary.outstandingCOD)],
    ["Product cost / COGS", formatBDT(summary.cogs)],
    ["Gross profit", formatBDT(summary.grossProfit)],
    ["Operating expenses", formatBDT(summary.operatingExpenses)],
    ["Inventory expenses (informational — already in COGS)", formatBDT(summary.inventoryExpenses)],
    ["Net operating profit", formatBDT(summary.netOperatingProfit)],
  ];

  return (
    <div>
      <PageHeader title="Reports & Profit/Loss" subtitle="All figures use Asia/Dhaka business dates. Cancelled orders are never counted as sales; unfulfilled COD is never counted as collected cash." />

      <form method="get" className="mb-5 flex flex-wrap items-end gap-2">
        <div>
          <label className={labelCls} htmlFor="range">Period</label>
          <select id="range" name="range" defaultValue={range} className={inputCls}>
            <option value="today">Daily (today)</option>
            <option value="month">Monthly (this month)</option>
            <option value="custom">Custom range</option>
          </select>
        </div>
        <div><label className={labelCls} htmlFor="from">From</label><input id="from" type="date" name="from" defaultValue={from ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="to">To</label><input id="to" type="date" name="to" defaultValue={to ?? ""} className={inputCls} /></div>
        <button className="rounded-full bg-[#4B0A14] px-5 py-2.5 text-sm font-bold text-white">Generate</button>
        <div className="flex gap-2">
          <a href={`/api/admin/reports/export?format=csv&${qs}`} className="rounded-full border border-[#800020] px-4 py-2.5 text-sm font-bold text-[#800020]">Download CSV</a>
          <a href={`/api/admin/reports/export?format=xlsx&${qs}`} className="rounded-full bg-[#800020] px-4 py-2.5 text-sm font-bold text-white">Download Excel</a>
        </div>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Profit & loss</h2>
          <dl className="mt-4 space-y-2.5">
            {rows.map(([k, v]) => (
              <div key={k} className={`flex justify-between text-sm ${k.startsWith("Net operating") ? "border-t border-[#eee8db] pt-3 text-base font-bold" : k.startsWith("Gross") ? "border-t border-[#eee8db] pt-3 font-semibold" : ""}`}>
                <dt className="text-neutral-600">{k}</dt><dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-neutral-500">Net Sales = eligible revenue − discounts − returned orders. Gross Profit = Net Sales − COGS. Operating Profit = Gross Profit − Operating Expenses.</p>
        </section>

        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Order statistics</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["Total orders", summary.totalOrders],
              ["Completed (delivered)", summary.completedOrders],
              ["Cancelled", summary.cancelledOrders],
              ["Pending", summary.pendingOrders],
              ["Return requests / returned", summary.returnCount],
              ["Exchanges", summary.exchangeCount],
            ].map(([k, v]) => (
              <div key={k as string} className="rounded-xl bg-[#faf7f0] px-4 py-3"><dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{k}</dt><dd className="mt-1 text-xl font-bold text-[#4B0A14]">{v}</dd></div>
            ))}
          </dl>
          <h3 className="mt-5 text-sm font-bold text-[#4B0A14]">Inventory availability</h3>
          <p className="mt-1 text-sm text-neutral-600">{inventorySummary._count} variants · {inventorySummary._sum.stock ?? 0} units in stock across active products.</p>
        </section>

        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Top products (by quantity sold)</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className={thCls}>Product</th><th className={thCls}>Qty sold</th><th className={thCls}>Line total</th></tr></thead>
              <tbody>
                {topProducts.map((p) => (
                  <tr key={p.productTitle} className="border-t border-[#f0eadc]"><td className={tdCls}>{p.productTitle}</td><td className={tdCls}>{p._sum.quantity ?? 0}</td><td className={tdCls}>{formatBDT(Number(p._sum.lineTotalBDT ?? 0))}</td></tr>
                ))}
                {topProducts.length === 0 && <tr><td className={tdCls} colSpan={3}>No sales in this period yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Expenses by category</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className={thCls}>Category</th><th className={thCls}>Type</th><th className={thCls}>Amount</th></tr></thead>
              <tbody>
                {categoryExpenses.map((c) => (
                  <tr key={c.categoryId} className="border-t border-[#f0eadc]">
                    <td className={tdCls}>{catMap.get(c.categoryId)?.name ?? "Unknown"}</td>
                    <td className={tdCls}>{catMap.get(c.categoryId)?.kind === "INVENTORY" ? "Inventory" : "Operating"}</td>
                    <td className={tdCls}>{formatBDT(Number(c._sum.amountBDT ?? 0))}</td>
                  </tr>
                ))}
                {categoryExpenses.length === 0 && <tr><td className={tdCls} colSpan={3}>No expenses in this period yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
