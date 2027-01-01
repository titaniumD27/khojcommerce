import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { formatBDT } from "@/lib/utils/format";
import { PageHeader, EmptyState, thCls, tdCls } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;

  const customers = await prisma.customer.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { phone: { contains: q.replace(/\D/g, "") } }] } : {},
    include: { orders: { select: { totalBDT: true, status: true } }, addresses: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <PageHeader title="Customers" subtitle="Customers are matched by normalized Bangladesh mobile number — repeat orders never create duplicates." />

      <form method="get" className="mb-5 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search by name or phone…" className="min-w-[220px] flex-1 rounded-full border border-[#d8d1c4] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#7f1d2d]" />
        <button className="rounded-full bg-[#4B0A14] px-5 py-2.5 text-sm font-bold text-white">Search</button>
      </form>

      {customers.length === 0 ? (
        <EmptyState title="No customers yet" message="Customers are created automatically when they place their first COD order." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">
          <table className="w-full min-w-[720px]">
            <thead className="bg-[#faf7f0]"><tr><th className={thCls}>Customer</th><th className={thCls}>Last address</th><th className={thCls}>Orders</th><th className={thCls}>Total spending</th></tr></thead>
            <tbody>
              {customers.map((c) => {
                const validOrders = c.orders.filter((o) => o.status !== "CANCELLED");
                const spending = validOrders.reduce((s, o) => s + Number(o.totalBDT), 0);
                return (
                  <tr key={c.id} className="border-t border-[#f0eadc]">
                    <td className={tdCls}><Link href={`/admin/customers/${c.id}`} className="font-semibold text-[#4B0A14] hover:text-[#800020]">{c.name}</Link><div className="text-xs text-neutral-500">{c.phone}</div></td>
                    <td className={tdCls}>{c.addresses[0]?.address ?? "—"}</td>
                    <td className={tdCls}>{c.orders.length}</td>
                    <td className={tdCls}>{formatBDT(spending)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
