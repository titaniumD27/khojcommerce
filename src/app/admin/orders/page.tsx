import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { formatBDT } from "@/lib/utils/format";
import { PageHeader, EmptyState, StatusPill, thCls, tdCls } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED", "EXCHANGE_REQUESTED", "EXCHANGED"];

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q = "", status = "" } = await searchParams;

  const orders = await prisma.order.findMany({
    where: {
      ...(status ? { status: status as never } : {}),
      ...(q ? { OR: [{ orderNumber: { contains: q, mode: "insensitive" as const } }, { custName: { contains: q, mode: "insensitive" as const } }, { custPhone: { contains: q.replace(/\D/g, "") } }] } : {}),
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <PageHeader title="Orders" subtitle="Cash on Delivery orders. Fulfilment status and payment collection are tracked separately." />

      <form method="get" className="mb-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search order #, name or phone…" className="min-w-[220px] flex-1 rounded-full border border-[#d8d1c4] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7f1d2d]" />
        <select name="status" defaultValue={status} className="rounded-full border border-[#d8d1c4] bg-white px-4 py-2.5 text-sm">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
        <button className="rounded-full bg-[#4B0A14] px-5 py-2.5 text-sm font-bold text-white">Search</button>
      </form>

      {orders.length === 0 ? (
        <EmptyState title="No orders found" message="Orders placed through the storefront checkout will appear here instantly, with stock already deducted." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">
          <table className="w-full min-w-[820px]">
            <thead className="bg-[#faf7f0]"><tr><th className={thCls}>Order</th><th className={thCls}>Customer</th><th className={thCls}>Zone</th><th className={thCls}>Total</th><th className={thCls}>Fulfilment</th><th className={thCls}>COD payment</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-[#f0eadc]">
                  <td className={tdCls}><Link href={`/admin/orders/${o.id}`} className="font-semibold text-[#800020] underline-offset-4 hover:underline">{o.orderNumber}</Link><div className="text-xs text-neutral-400">{o.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</div></td>
                  <td className={tdCls}>{o.custName}<div className="text-xs text-neutral-500">{o.custPhone}</div></td>
                  <td className={tdCls}>{o.deliveryZone === "inside-dhaka" ? "Inside Dhaka" : "Outside Dhaka"}</td>
                  <td className={tdCls}>{formatBDT(Number(o.totalBDT))}</td>
                  <td className={tdCls}><StatusPill status={o.status} /></td>
                  <td className={tdCls}><StatusPill status={o.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
