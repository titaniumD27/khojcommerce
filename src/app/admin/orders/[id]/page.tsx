import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { formatBDT } from "@/lib/utils/format";
import { PageHeader, StatusPill, inputCls, labelCls } from "@/components/admin/ui";
import { updateOrderStatus, updatePaymentStatus, createReturn, resolveReturn } from "@/lib/admin/actions";
import ConfirmForm from "@/components/admin/ConfirmForm";

export const dynamic = "force-dynamic";

const NEXT_STEPS: Record<string, string[]> = {
  PENDING: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: [],
  RETURNED: [],
  CANCELLED: [],
  EXCHANGE_REQUESTED: [],
  EXCHANGED: [],
};

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, history: { orderBy: { createdAt: "asc" } }, returns: { orderBy: { createdAt: "desc" } }, customer: true },
  });
  if (!order) notFound();

  const replacementVariants = await prisma.productVariant.findMany({
    where: { stock: { gt: 0 }, isAvailable: true, product: { archived: false } },
    include: { product: { select: { title: true } } },
    orderBy: [{ product: { title: "asc" } }, { color: "asc" }, { size: "asc" }],
    take: 300,
  });

  const nextSteps = NEXT_STEPS[order.status] ?? [];
  const activeReturn = order.returns.find((r) => ["REQUESTED", "APPROVED", "RECEIVED"].includes(r.status));

  const btnDanger = "rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50";
  const btnPrimary = "rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white hover:bg-[#4B0A14]";

  return (
    <div>
      <Link href="/admin/orders" className="text-sm font-semibold text-[#800020] underline underline-offset-4">← All orders</Link>
      <PageHeader title={order.orderNumber} subtitle={`Placed ${order.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })} · Cash on Delivery`} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Items</h2>
            <div className="mt-4 space-y-3">
              {order.items.map((i) => (
                <div key={i.id} className="flex items-center gap-3 rounded-xl border border-[#eee8db] px-4 py-3">
                  {i.productImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.productImage} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  ) : <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#f3eee3] text-[9px] font-bold text-neutral-400">NO IMG</span>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{i.productTitle}</p>
                    <p className="text-xs text-neutral-500">{i.color} / {i.size} · qty {i.quantity} · {formatBDT(Number(i.unitPriceBDT))} each</p>
                  </div>
                  <p className="text-sm font-bold">{formatBDT(Number(i.lineTotalBDT))}</p>
                </div>
              ))}
            </div>
            <dl className="mt-4 space-y-1.5 border-t border-[#eee8db] pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-neutral-500">Subtotal</dt><dd>{formatBDT(Number(order.subtotalBDT))}</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-500">Discount{order.promoCodeStr ? ` (${order.promoCodeStr})` : ""}</dt><dd>−{formatBDT(Number(order.discountBDT))}</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-500">Delivery ({order.deliveryZone === "inside-dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</dt><dd>{formatBDT(Number(order.deliveryBDT))}</dd></div>
              <div className="flex justify-between border-t border-[#eee8db] pt-2 text-base font-bold"><dt>Total payable (COD)</dt><dd>{formatBDT(Number(order.totalBDT))}</dd></div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Customer & delivery</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Name</dt><dd className="font-medium">{order.custName}</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Mobile</dt><dd className="font-medium"><a href={`tel:${order.custPhone}`} className="text-[#800020] underline underline-offset-4">{order.custPhone}</a></dd></div>
              <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Address</dt><dd className="font-medium">{order.delivAddress}{order.delivDistrict ? `, ${order.delivDistrict}` : ""}{order.delivArea ? ` (${order.delivArea})` : ""}</dd></div>
              {order.delivNote && <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Order note</dt><dd>{order.delivNote}</dd></div>}
            </dl>
            <p className="mt-3 text-xs text-neutral-400">Returning customer matched by mobile number. <Link href={`/admin/customers/${order.customerId}`} className="font-semibold text-[#800020] underline underline-offset-4">View customer profile →</Link></p>
          </section>

          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Status history</h2>
            <ol className="mt-4 space-y-3">
              {order.history.map((h) => (
                <li key={h.id} className="flex items-start gap-3 text-sm">
                  <StatusPill status={h.status} />
                  <div><p>{h.note ?? ""}</p><p className="text-xs text-neutral-400">{h.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</p></div>
                </li>
              ))}
            </ol>
          </section>

          {order.returns.length > 0 && (
            <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
              <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Returns & exchanges</h2>
              <div className="mt-3 space-y-3">
                {order.returns.map((r) => (
                  <div key={r.id} className="rounded-xl border border-[#eee8db] px-4 py-3 text-sm">
                    <p><span className="rounded-full bg-orange-100 px-2.5 py-1 text-[11px] font-bold text-orange-800">{r.status.replace(/_/g, " ")}</span> <span className="ml-2 text-neutral-600">{r.reason}</span></p>
                    {r.inspectionNote && <p className="mt-1.5 text-xs text-neutral-500">Inspection: {r.inspectionNote}</p>}
                    {r.isSellable != null && <p className="mt-1 text-xs text-neutral-500">Condition: {r.isSellable ? "Sellable — stock restored" : "Damaged — stock NOT restored"}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Fulfilment</h2>
            <div className="mt-3"><StatusPill status={order.status} /></div>
            {nextSteps.length > 0 ? (
              <div className="mt-4 space-y-3">
                {nextSteps.map((next) => (
                  <form key={next} action={updateOrderStatus} className="space-y-2">
                    <input type="hidden" name="orderId" value={order.id} />
                    <input type="hidden" name="status" value={next} />
                    {next === "CANCELLED" && (
                      <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">Cancelling restores deducted stock exactly once{order.stockRestored ? " (already restored)" : ""}.</p>
                    )}
                    <div>
                      <label className={labelCls} htmlFor={`note-${next}`}>Note (optional)</label>
                      <input id={`note-${next}`} name="note" className={inputCls} placeholder={next === "CANCELLED" ? "Reason…" : "e.g. Handed to courier"} />
                    </div>
                    <ConfirmForm action={updateOrderStatus} fields={{ orderId: order.id, status: next }} confirmMessage={next === "CANCELLED" ? `Cancel order ${order.orderNumber}? Stock will be restored.` : `Move order to ${next.replace(/_/g, " ")}?`} submitLabel={next === "CANCELLED" ? "Cancel order" : `Mark ${next.replace(/_/g, " ").toLowerCase()}`} className={next === "CANCELLED" ? `w-full ${btnDanger}` : `w-full ${btnPrimary}`} />
                  </form>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-neutral-500">No further fulfilment steps from this status. Returns are handled below.</p>
            )}
          </section>

          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#4B0A14]">COD payment</h2>
            <div className="mt-3"><StatusPill status={order.paymentStatus} /></div>
            <p className="mt-2 text-xs text-neutral-500">Delivered does not mean paid. Record collection only when cash is actually received.</p>
            <form action={updatePaymentStatus} className="mt-3 space-y-2">
              <input type="hidden" name="orderId" value={order.id} />
              <label className={labelCls} htmlFor="paymentStatus">Payment status</label>
              <select id="paymentStatus" name="paymentStatus" defaultValue={order.paymentStatus} className={inputCls}>
                <option value="UNPAID">Unpaid</option>
                <option value="COLLECTED">Collected</option>
                <option value="PARTIALLY_REFUNDED">Partially refunded</option>
                <option value="REFUNDED">Refunded</option>
              </select>
              <button className={`w-full ${btnPrimary}`}>Save payment status</button>
            </form>
          </section>

          {order.status === "DELIVERED" && (
            <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
              <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Return / exchange</h2>
              <form action={createReturn} className="mt-3 space-y-2">
                <input type="hidden" name="orderId" value={order.id} />
                <label className={labelCls} htmlFor="reason">Reason</label>
                <input id="reason" name="reason" className={inputCls} placeholder="e.g. Wrong size requested" />
                <button className={`w-full ${btnDanger}`}>Mark return requested</button>
              </form>
            </section>
          )}

          {activeReturn && (
            <section className="rounded-2xl border border-orange-200 bg-orange-50/60 p-5">
              <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Resolve return</h2>
              <p className="mt-1 text-xs text-neutral-600">Current: <strong>{activeReturn.status.replace(/_/g, " ")}</strong>{activeReturn.reason ? ` — ${activeReturn.reason}` : ""}</p>
              <div className="mt-4 space-y-4">
                {activeReturn.status === "REQUESTED" && (
                  <>
                    <ConfirmForm action={resolveReturn} fields={{ returnId: activeReturn.id, action: "approve" }} confirmMessage="Approve this return request?" submitLabel="Approve return" className={`w-full ${btnPrimary}`} />
                    <ConfirmForm action={resolveReturn} fields={{ returnId: activeReturn.id, action: "reject" }} confirmMessage="Reject this return? The order goes back to Delivered." submitLabel="Reject return" className={`w-full ${btnDanger}`} />
                  </>
                )}
                {activeReturn.status === "APPROVED" && (
                  <form action={resolveReturn} className="space-y-2">
                    <input type="hidden" name="returnId" value={activeReturn.id} />
                    <label className={labelCls} htmlFor="inspectionNote">Inspection note</label>
                    <input id="inspectionNote" name="inspectionNote" className={inputCls} placeholder="Condition observed…" />
                    <div className="grid gap-2">
                      <button name="action" value="received-sellable" className={btnPrimary}>Received — sellable (restore stock)</button>
                      <button name="action" value="received-damaged" className={btnDanger}>Received — damaged (no stock)</button>
                    </div>
                  </form>
                )}
                {(activeReturn.status === "REQUESTED" || activeReturn.status === "APPROVED") && (
                  <form action={resolveReturn} className="space-y-2 border-t border-orange-200 pt-4">
                    <input type="hidden" name="returnId" value={activeReturn.id} />
                    <input type="hidden" name="action" value="exchange" />
                    <label className={labelCls} htmlFor="replacementVariantId">Exchange — replacement variant</label>
                    <select id="replacementVariantId" name="replacementVariantId" required className={inputCls}>
                      <option value="">Select replacement…</option>
                      {replacementVariants.map((v) => (
                        <option key={v.id} value={v.id}>{v.product.title} — {v.color} / {v.size} (stock {v.stock})</option>
                      ))}
                    </select>
                    <ConfirmForm action={resolveReturn} fields={{ returnId: activeReturn.id, action: "exchange" }} confirmMessage="Complete exchange? Replacement stock is deducted and the original is restocked as sellable." submitLabel="Complete exchange" className={`w-full ${btnPrimary}`} />
                  </form>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
