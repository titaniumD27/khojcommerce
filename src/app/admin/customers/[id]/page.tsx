import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { formatBDT } from "@/lib/utils/format";
import { PageHeader, StatusPill, thCls, tdCls } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      orders: { orderBy: { createdAt: "desc" } },
      addresses: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!customer) notFound();

  const valid = customer.orders.filter((o) => o.status !== "CANCELLED");
  const spending = valid.reduce((s, o) => s + Number(o.totalBDT), 0);

  return (
    <div>
      <Link href="/admin/customers" className="text-sm font-semibold text-[#800020] underline underline-offset-4">← All customers</Link>
      <PageHeader title={customer.name} subtitle={`${customer.phone} · ${customer.orders.length} order(s) · ${formatBDT(spending)} total spending`} />

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Saved addresses</h2>
          <div className="mt-3 space-y-3">
            {customer.addresses.map((a) => (
              <div key={a.id} className="rounded-xl border border-[#eee8db] px-4 py-3 text-sm">
                <p className="font-medium">{a.address}</p>
                <p className="text-xs text-neutral-500">{a.phone}{a.district ? ` · ${a.district}` : ""}{a.area ? ` · ${a.area}` : ""}</p>
              </div>
            ))}
            {customer.addresses.length === 0 && <p className="text-sm text-neutral-500">No saved addresses.</p>}
          </div>
        </section>

        <section className="lg:col-span-2">
          <h2 className="mb-3 font-serif text-lg font-bold text-[#4B0A14]">Order history</h2>
          {customer.orders.length === 0 ? (
            <p className="rounded-2xl border border-[#e6e0d5] bg-white p-5 text-sm text-neutral-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#e6e0d5] bg-white">
              <table className="w-full min-w-[560px]">
                <thead className="bg-[#faf7f0]"><tr><th className={thCls}>Order</th><th className={thCls}>Date</th><th className={thCls}>Total</th><th className={thCls}>Fulfilment</th><th className={thCls}>Payment</th></tr></thead>
                <tbody>
                  {customer.orders.map((o) => (
                    <tr key={o.id} className="border-t border-[#f0eadc]">
                      <td className={tdCls}><Link href={`/admin/orders/${o.id}`} className="font-semibold text-[#800020] underline-offset-4 hover:underline">{o.orderNumber}</Link></td>
                      <td className={tdCls}>{o.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</td>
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
    </div>
  );
}
