"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { Order } from "@/types";
import { formatBDT } from "@/lib/utils/format";

export default function OrderConfirmedPage() {
  const [order] = useState<Order | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = sessionStorage.getItem("khoj-last-order");
      return raw ? (JSON.parse(raw) as Order) : null;
    } catch { return null; }
  });

  return (
    <div className="content-container pb-24 pt-32 md:pt-40">
      <div className="mx-auto max-w-2xl text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-700" />
        <h1 className="mt-6 font-serif text-4xl font-bold tracking-tight">Thank you — order received!</h1>
        <p className="mt-4 text-sm leading-relaxed text-neutral-600">
          This is a demo storefront, so no real order was sent. In production your order
          {order ? <> <strong className="text-neutral-900">{order.id}</strong> of <strong className="text-neutral-900">{formatBDT(order.totalBDT)}</strong> (Cash on Delivery)</> : ""} will
          be confirmed by call/WhatsApp on <strong className="text-neutral-900">{order?.address.phone ?? "your mobile number"}</strong>.
        </p>
        {order && (
          <div className="mt-8 rounded-3xl bg-[#f8f6f0] p-6 text-left">
            <h2 className="font-serif text-lg font-bold">Order {order.id}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {order.items.map((i, idx) => (
                <li key={idx} className="flex justify-between gap-4">
                  <span>{i.productTitle} <span className="text-neutral-500">({i.variantTitle}) × {i.quantity}</span></span>
                  <span className="font-semibold">{formatBDT(i.totalBDT)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1.5 border-t border-neutral-300 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-neutral-600">Delivery</dt><dd>{formatBDT(order.deliveryChargeBDT)}</dd></div>
              {order.discountBDT > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>−{formatBDT(order.discountBDT)}</dd></div>}
              <div className="flex justify-between font-bold"><dt>Total to pay on delivery</dt><dd className="text-[#4B0A14]">{formatBDT(order.totalBDT)}</dd></div>
            </dl>
            <p className="mt-4 text-sm text-neutral-600">
              Deliver to: {order.address.name}, {order.address.address}, {order.address.area}, {order.address.district}
            </p>
          </div>
        )}
        <Link href="/store" className="mt-10 inline-flex rounded-full bg-[#800020] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#660019]">Continue shopping</Link>
      </div>
    </div>
  );
}
