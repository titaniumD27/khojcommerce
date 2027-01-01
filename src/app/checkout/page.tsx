"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banknote, Loader2, ShieldCheck } from "lucide-react";
import { useCart } from "@/lib/cart/CartContext";
import { formatBDT, cn } from "@/lib/utils/format";
import { isValidBdPhone, normalizeBdPhone } from "@/lib/validations/bd";
import type { DeliveryZone } from "@/types";

const inputCls = "w-full rounded-xl border border-[#d8d1c4] bg-[#f8f6f0] px-4 py-3 text-sm font-medium text-[#171915] shadow-none outline-none transition-all placeholder:text-[#97968d] focus:border-[#7f1d2d] focus:ring-2 focus:ring-[#ead9dc]";

interface PublicSettings { insideDhakaChargeBDT: number; outsideDhakaChargeBDT: number; freeDeliveryThresholdBDT: number }
const FALLBACK_SETTINGS: PublicSettings = { insideDhakaChargeBDT: 60, outsideDhakaChargeBDT: 120, freeDeliveryThresholdBDT: 3000 };

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, discount, discountCode, zone, setZone, clear } = useCart();
  const [settings, setSettings] = useState<PublicSettings>(FALLBACK_SETTINGS);
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(() => (typeof crypto !== "undefined" ? crypto.randomUUID() : `${Date.now()}`));

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => { if (!cancelled && d.insideDhakaChargeBDT != null) setSettings(d as PublicSettings); })
      .catch(() => { /* keep fallback charges */ });
    return () => { cancelled = true; };
  }, []);

  const baseDelivery = zone === "inside-dhaka" ? settings.insideDhakaChargeBDT : settings.outsideDhakaChargeBDT;
  const deliveryCharge = items.length === 0 || (settings.freeDeliveryThresholdBDT > 0 && subtotal - discount >= settings.freeDeliveryThresholdBDT) ? 0 : baseDelivery;
  const total = subtotal - discount + deliveryCharge;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  if (items.length === 0 && !submitting) {
    return (
      <div className="content-container pb-24 pt-36 text-center md:pt-44">
        <h1 className="font-serif text-4xl font-bold">Your cart is empty</h1>
        <p className="mt-4 text-sm text-neutral-600">Add products before checking out.</p>
        <Link href="/store" className="mt-8 inline-flex rounded-full bg-[#800020] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#660019]">Go to store</Link>
      </div>
    );
  }

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = "Please enter your full name.";
    if (!isValidBdPhone(form.phone)) next.phone = "Enter a valid Bangladeshi mobile number (01XXXXXXXXX).";
    if (form.address.trim().length < 8) next.address = "Please enter your full delivery address.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: normalizeBdPhone(form.phone),
          address: form.address.trim(),
          zone,
          note: form.note.trim() || undefined,
          promoCode: discountCode ?? undefined,
          idempotencyKey,
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors({ form: data.error ?? "Could not place your order. Please try again." });
        setSubmitting(false);
        return;
      }
      sessionStorage.setItem("khoj-last-order", JSON.stringify({
        id: data.orderNumber,
        items: (data.items ?? []).map((i: { title: string; variant: string; quantity: number; lineTotalBDT: number }) => ({ productTitle: i.title, variantTitle: i.variant, quantity: i.quantity, totalBDT: i.lineTotalBDT })),
        subtotalBDT: data.subtotalBDT, discountBDT: data.discountBDT, deliveryChargeBDT: data.deliveryBDT, totalBDT: data.totalBDT,
        address: { name: form.name.trim(), phone: data.phone ?? normalizeBdPhone(form.phone), address: form.address.trim(), district: "", area: "", zone },
        paymentMethod: "cod", status: "pending", createdAt: new Date().toISOString(),
      }));
      clear();
      router.push(`/order-confirmed?id=${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setErrors({ form: "Network error — please check your connection and try again. No order was placed." });
      setSubmitting(false);
    }
  };

  const zoneOption = (key: DeliveryZone, label: string, charge: number, days: string) => (
    <button key={key} type="button" onClick={() => setZone(key)} aria-pressed={zone === key} className={cn("rounded-2xl border p-4 text-left transition-all active:scale-[0.99]", zone === key ? "border-[#800020] bg-[#800020]/5" : "border-neutral-300 hover:border-[#800020]")}>
      <span className="font-semibold">{label}</span>
      <span className="mt-1 block text-sm text-neutral-600">{formatBDT(charge)} · {days}</span>
    </button>
  );

  return (
    <div className="content-container pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Checkout</h1>
      <p className="mt-2 text-sm text-neutral-600">Cash on Delivery · Bangladesh only · Prices in BDT (৳)</p>

      <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section aria-labelledby="delivery-heading">
            <h2 id="delivery-heading" className="font-serif text-2xl font-bold">Delivery details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">Full name *</label>
                <input id="name" value={form.name} onChange={set("name")} placeholder="e.g. Rahim Uddin" autoComplete="name" className={inputCls} />
                {errors.name && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">Mobile number *</label>
                <input id="phone" type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" autoComplete="tel-national" className={inputCls} />
                {errors.phone && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.phone}</p>}
                <p className="mt-1.5 text-xs text-neutral-500">We&apos;ll call/WhatsApp this number to confirm your order.</p>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">Delivery address *</label>
                <input id="address" value={form.address} onChange={set("address")} placeholder="House, road, area, district — e.g. House 12, Road 5, Mirpur 10, Dhaka" autoComplete="street-address" className={inputCls} />
                {errors.address && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.address}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="note" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">Order note (optional)</label>
                <textarea id="note" value={form.note} onChange={set("note")} rows={3} placeholder="Anything the delivery rider should know…" className={cn(inputCls, "min-h-24 resize-none")} />
              </div>
            </div>
          </section>

          <section aria-labelledby="zone-heading">
            <h2 id="zone-heading" className="font-serif text-2xl font-bold">Delivery option</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {zoneOption("inside-dhaka", "Inside Dhaka", settings.insideDhakaChargeBDT, "1–2 days")}
              {zoneOption("outside-dhaka", "Outside Dhaka", settings.outsideDhakaChargeBDT, "2–4 days")}
            </div>
            <p className="mt-2 text-xs text-neutral-500">Free delivery on orders over {formatBDT(settings.freeDeliveryThresholdBDT)}.</p>
          </section>

          <section aria-labelledby="pay-heading">
            <h2 id="pay-heading" className="font-serif text-2xl font-bold">Payment</h2>
            <div className="mt-5 flex items-start gap-4 rounded-2xl border-2 border-[#800020] bg-[#800020]/5 p-5">
              <Banknote className="mt-0.5 h-6 w-6 shrink-0 text-[#800020]" />
              <div>
                <p className="font-semibold">Cash on Delivery (COD)</p>
                <p className="mt-1 text-sm text-neutral-600">Pay in cash when your order arrives. Please keep {formatBDT(total)} ready.</p>
              </div>
              <ShieldCheck className="ml-auto h-5 w-5 shrink-0 text-emerald-700" aria-label="Secure" />
            </div>
          </section>

          {errors.form && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{errors.form}</p>}

          <button type="submit" disabled={submitting || items.length === 0} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#800020] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white transition-all hover:bg-[#660019] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Placing order…</> : <>Place order — {formatBDT(total)}</>}
          </button>
        </div>

        <aside className="h-fit rounded-3xl bg-[#f8f6f0] p-6 lg:sticky lg:top-28" aria-label="Order summary">
          <h2 className="font-serif text-xl font-bold">Order summary</h2>
          <ul className="mt-5 space-y-4">
            {items.map((i) => (
              <li key={i.variantId} className="flex items-center gap-3">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white">
                  <Image src={i.thumbnail} alt="" fill sizes="56px" className="object-cover" />
                  <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#4B0A14] px-1 text-[10px] font-bold text-white">{i.quantity}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{i.productTitle}</span>
                  <span className="block text-xs uppercase tracking-wider text-neutral-500">{i.color} / {i.size}</span>
                </span>
                <span className="text-sm font-semibold">{formatBDT(i.unitPriceBDT * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-3 border-t border-neutral-300 pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-neutral-600">Subtotal</dt><dd className="font-semibold">{formatBDT(subtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount ({discountCode})</dt><dd className="font-semibold">−{formatBDT(discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-neutral-600">Delivery ({zone === "inside-dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</dt><dd className="font-semibold">{deliveryCharge === 0 ? "Free" : formatBDT(deliveryCharge)}</dd></div>
            <div className="flex justify-between border-t border-neutral-300 pt-3 text-base"><dt className="font-semibold">Total (COD)</dt><dd className="font-bold text-[#4B0A14]">{formatBDT(total)}</dd></div>
          </dl>
        </aside>
      </form>
    </div>
  );
}
