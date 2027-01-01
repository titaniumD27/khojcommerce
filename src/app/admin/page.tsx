import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { getStoreSettings } from "@/lib/db/services";
import { getFinanceSummary, getDailySalesSeries, startOfDhakaDay, endOfDhakaDay, startOfDhakaMonth, endOfDhakaMonth } from "@/lib/finance/report";
import { formatBDT } from "@/lib/utils/format";
import { PageHeader, StatCard, StatusPill, EmptyState, thCls, tdCls } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const now = new Date();
  const todayStart = startOfDhakaDay(now);
  const todayEnd = endOfDhakaDay(now);
  const monthStart = startOfDhakaMonth(now);
  const monthEnd = endOfDhakaMonth(now);

  const [totalProducts, totalOrders, pendingOrders, completedOrders, totalCustomers, todayFinance, monthFinance, recentOrders, series, statusGroups, settings] = await Promise.all([
    prisma.product.count({ where: { archived: false } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.customer.count(),
    getFinanceSummary(todayStart, todayEnd),
    getFinanceSummary(monthStart, monthEnd),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { items: true } }),
    getDailySalesSeries(14),
    prisma.order.groupBy({ by: ["status"], _count: true }),
    getStoreSettings(),
  ]);

  const lowStockVariants = await prisma.productVariant.findMany({
    where: { stock: { lte: settings.lowStockThreshold, gt: 0 }, product: { archived: false } },
    include: { product: { select: { title: true } } },
    orderBy: { stock: "asc" },
    take: 10,
  });
  const outOfStockCount = await prisma.productVariant.count({ where: { stock: 0, product: { archived: false } } });

  const maxSales = Math.max(1, ...series.map((s) => s.sales));

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Live overview of KHOJ Clothing — all figures calculated from real orders, stock and expenses (Asia/Dhaka)." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total products" value={String(totalProducts)} />
        <StatCard label="Total orders" value={String(totalOrders)} sub={`${pendingOrders} pending`} />
        <StatCard label="Completed orders" value={String(completedOrders)} sub="Delivered" />
        <StatCard label="Total customers" value={String(totalCustomers)} />
        <StatCard label="Pending orders" value={String(pendingOrders)} sub="Awaiting processing" />
        <StatCard label="Today's sales" value={formatBDT(todayFinance.netSales)} sub={`${todayFinance.totalOrders} order(s) today`} />
        <StatCard label="This month's sales" value={formatBDT(monthFinance.netSales)} />
        <StatCard label="Collected COD (month)" value={formatBDT(monthFinance.collectedCOD)} sub={`${formatBDT(monthFinance.outstandingCOD)} outstanding`} />
        <StatCard label="Month expenses" value={formatBDT(monthFinance.operatingExpenses + monthFinance.inventoryExpenses)} sub={`${formatBDT(monthFinance.operatingExpenses)} operating · ${formatBDT(monthFinance.inventoryExpenses)} inventory`} />
        <StatCard label="Month net profit" value={formatBDT(monthFinance.netOperatingProfit)} sub="After COGS & operating expenses" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5 lg:col-span-2">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Sales — last 14 days</h2>
          {series.every((s) => s.sales === 0) ? (
            <p className="mt-6 text-sm text-neutral-500">No sales yet in this period. Sales will appear here as soon as customers place orders.</p>
          ) : (
            <div className="mt-6 flex h-44 items-end gap-1.5" role="img" aria-label="Daily sales chart">
              {series.map((s) => (
                <div key={s.date} className="group relative flex flex-1 flex-col items-center justify-end">
                  <span className="pointer-events-none absolute -top-1 whitespace-nowrap rounded bg-[#4B0A14] px-2 py-1 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100">{formatBDT(s.sales)}</span>
                  <div className="w-full rounded-t-md bg-[#800020] transition-all group-hover:bg-[#4B0A14]" style={{ height: `${Math.max(3, Math.round((s.sales / maxSales) * 140))}px` }} />
                  <span className="mt-1.5 text-[9px] text-neutral-400">{s.date.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Order status</h2>
          <ul className="mt-4 space-y-2.5">
            {statusGroups.length === 0 && <li className="text-sm text-neutral-500">No orders yet.</li>}
            {statusGroups.map((g) => (
              <li key={g.status} className="flex items-center justify-between">
                <StatusPill status={g.status} />
                <span className="text-sm font-bold text-neutral-800">{g._count}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-[#eee8db] pt-4">
            <h3 className="text-sm font-bold text-[#4B0A14]">Stock alerts</h3>
            <p className="mt-1 text-xs text-neutral-500">{outOfStockCount} variant(s) out of stock · low-stock threshold: {settings.lowStockThreshold}</p>
            <ul className="mt-3 space-y-2">
              {lowStockVariants.map((v) => (
                <li key={v.id} className="flex items-center justify-between text-sm">
                  <span className="truncate text-neutral-700">{v.product.title} — {v.color} / {v.size}</span>
                  <span className="ml-2 shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{v.stock} left</span>
                </li>
              ))}
              {lowStockVariants.length === 0 && <li className="text-sm text-neutral-500">No low-stock variants.</li>}
            </ul>
            <Link href="/admin/inventory" className="mt-4 inline-block text-sm font-semibold text-[#800020] underline underline-offset-4">Open inventory →</Link>
          </div>
        </section>
      </div>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-[#800020] underline underline-offset-4">View all orders</Link>
        </div>
        {recentOrders.length === 0 ? (
          <EmptyState title="No orders yet" message="When customers place Cash on Delivery orders, they will appear here immediately with live stock deduction." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">
            <table className="w-full min-w-[640px]">
              <thead className="bg-[#faf7f0]"><tr><th className={thCls}>Order</th><th className={thCls}>Customer</th><th className={thCls}>Items</th><th className={thCls}>Total</th><th className={thCls}>Status</th><th className={thCls}>Payment</th></tr></thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-t border-[#f0eadc]">
                    <td className={tdCls}><Link href={`/admin/orders/${o.id}`} className="font-semibold text-[#800020] underline-offset-4 hover:underline">{o.orderNumber}</Link><div className="text-xs text-neutral-400">{o.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</div></td>
                    <td className={tdCls}>{o.custName}<div className="text-xs text-neutral-500">{o.custPhone}</div></td>
                    <td className={tdCls}>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td className={tdCls}>{formatBDT(Number(o.totalBDT))}</td>
                    <td className={tdCls}><StatusPill status={o.status} /></td>
                    <td className={tdCls}><StatusPill status={o.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
