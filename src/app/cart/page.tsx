"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart/CartContext";
import { shopConfig } from "@/lib/config/shop";
import { formatBDT } from "@/lib/utils/format";
import type { DeliveryZone } from "@/types";
import { cn } from "@/lib/utils/format";

export default function CartPage() {
  const { items, subtotal, discount, discountCode, deliveryCharge, total, zone, setZone, setQuantity, removeItem, applyDiscount, removeDiscount, settings } = useCart();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [applying, setApplying] = useState(false);

  const handleApply = async () => {
    if (!code.trim() || applying) return;
    setApplying(true);
    const ok = await applyDiscount(code);
    setApplying(false);
    if (ok) setCodeError("");
    else setCodeError("That code isn't valid. Try KHOJ10.");
  };

  if (items.length === 0) {
    return (
      <div className="content-container pb-24 pt-32 text-center md:pt-40">
        <h1 className="font-serif text-4xl font-bold">Your cart is empty</h1>
        <p className="mt-4 text-sm text-neutral-600">Add something you love from the store.</p>
        <Link href="/store" className="mt-8 inline-flex rounded-full bg-[#800020] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#660019]">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="content-container pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Cart</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <ul className="divide-y divide-neutral-200">
            {items.map((item) => (
              <li key={item.variantId} className="flex gap-4 py-6">
                <Link href={`/products/${item.productHandle}`} className="relative h-28 w-22 shrink-0 overflow-hidden bg-[#f5f4f1]">
                  <Image src={item.thumbnail} alt={item.productTitle} fill sizes="96px" className="object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/products/${item.productHandle}`} className="font-semibold hover:text-[#800020]">{item.productTitle}</Link>
                      <p className="mt-1 text-xs uppercase tracking-wider text-neutral-500">{item.color} / {item.size}</p>
                    </div>
                    <button type="button" onClick={() => removeItem(item.variantId)} aria-label={`Remove ${item.productTitle}`} className="text-neutral-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex items-center rounded-full border border-neutral-300">
                      <button type="button" onClick={() => setQuantity(item.variantId, item.quantity - 1)} aria-label="Decrease quantity" className="px-3 py-1.5 hover:text-[#800020]"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="min-w-7 text-center text-sm font-semibold">{item.quantity}</span>
                      <button type="button" onClick={() => setQuantity(item.variantId, item.quantity + 1)} aria-label="Increase quantity" className="px-3 py-1.5 hover:text-[#800020]"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatBDT(item.unitPriceBDT * item.quantity)}</p>
                      {item.compareAtPriceBDT && item.compareAtPriceBDT > item.unitPriceBDT && (
                        <p className="text-xs text-neutral-400 line-through">{formatBDT(item.compareAtPriceBDT * item.quantity)}</p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Delivery zone</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {(Object.entries(shopConfig.delivery) as [DeliveryZone, (typeof shopConfig.delivery)[DeliveryZone]][]).map(([key, d]) => {
                const charge = key === "inside-dhaka" ? settings.insideDhakaChargeBDT : settings.outsideDhakaChargeBDT;
                return (
                <button key={key} type="button" onClick={() => setZone(key)} aria-pressed={zone === key} className={cn("rounded-2xl border p-4 text-left transition-colors", zone === key ? "border-[#800020] bg-[#800020]/5" : "border-neutral-300 hover:border-[#800020]")}>
                  <span className="font-semibold">{d.label}</span>
                  <span className="mt-1 block text-sm text-neutral-600">{formatBDT(charge)} · {d.days}</span>
                </button>
                );
              })}
            </div>
            {settings.freeDeliveryThresholdBDT > 0 && <p className="mt-2 text-xs text-neutral-500">Free delivery on orders over {formatBDT(settings.freeDeliveryThresholdBDT)}.</p>}
          </div>
        </div>

        <aside className="h-fit rounded-3xl bg-[#f8f6f0] p-6 lg:sticky lg:top-28" aria-label="Order summary">
          <h2 className="font-serif text-xl font-bold">Summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-neutral-600">Subtotal</dt><dd className="font-semibold">{formatBDT(subtotal)}</dd></div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700"><dt>Discount ({discountCode})</dt><dd className="font-semibold">−{formatBDT(discount)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-neutral-600">Delivery</dt><dd className="font-semibold">{deliveryCharge === 0 ? "Free" : formatBDT(deliveryCharge)}</dd></div>
            <div className="flex justify-between border-t border-neutral-300 pt-3 text-base"><dt className="font-semibold">Total</dt><dd className="font-bold text-[#4B0A14]">{formatBDT(total)}</dd></div>
          </dl>

          {discountCode ? (
            <div className="mt-5 flex items-center justify-between rounded-full bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
              <span className="font-semibold">{discountCode} applied</span>
              <button type="button" onClick={removeDiscount} className="text-xs underline">Remove</button>
            </div>
          ) : (
            <div className="mt-5">
              <form onSubmit={(e) => { e.preventDefault(); void handleApply(); }} className="flex gap-2">
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code (try KHOJ10)" aria-label="Discount code" className="min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#800020]" />
                <button type="submit" disabled={applying} className="shrink-0 rounded-full border border-[#4B0A14] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#4B0A14] hover:bg-[#4B0A14] hover:text-[#F7E7CE] disabled:opacity-50">{applying ? "…" : "Apply"}</button>
              </form>
              {codeError && <p className="mt-2 text-xs text-red-600" role="alert">{codeError}</p>}
            </div>
          )}

          <Link href="/checkout" className="mt-6 flex items-center justify-center rounded-full bg-[#800020] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#660019]">Proceed to checkout</Link>
          <Link href="/store" className="mt-3 flex justify-center text-sm font-semibold text-[#4B0A14] underline-offset-4 hover:underline">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
