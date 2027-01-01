"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/lib/cart/CartContext";
import { cn, formatBDT } from "@/lib/utils/format";

export default function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [size, setSize] = useState(product.sizes[1] ?? product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);

  const variant = useMemo(
    () => product.variants.find((v) => v.size === size && v.color === color) ?? product.variants[0],
    [product, size, color],
  );

  const handleAdd = () => {
    if (!variant) return;
    addItem(product, variant, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    handleAdd();
    router.push("/checkout");
  };

  return (
    <section className="content-container pb-16">
      <p className="pb-6 text-xs uppercase tracking-[0.2em] text-neutral-500">
        <a href="/store" className="hover:text-[#800020]">Store</a> / {product.categoryTitle} / <span className="text-neutral-900">{product.title}</span>
      </p>
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f5f4f1]">
            <Image src={product.images[activeImg]?.url ?? product.thumbnail} alt={product.images[activeImg]?.alt ?? product.title} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            {product.isNew && <span className="absolute left-4 top-4 rounded-full bg-[#F7E7CE] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4B0A14]">New</span>}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((im, i) => (
                <button key={im.id} type="button" onClick={() => setActiveImg(i)} aria-label={`View image ${i + 1}`} className={cn("relative h-20 w-20 overflow-hidden bg-[#f5f4f1]", i === activeImg && "ring-2 ring-[#800020]")}>
                  <Image src={im.url} alt={im.alt} fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight md:text-4xl">{product.title}</h1>
          {product.subtitle && <p className="mt-2 text-sm text-neutral-500">{product.subtitle}</p>}
          {variant && (
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-bold text-[#4B0A14]">{formatBDT(variant.priceBDT)}</span>
              {variant.compareAtPriceBDT && variant.compareAtPriceBDT > variant.priceBDT && (
                <span className="text-lg text-neutral-400 line-through">{formatBDT(variant.compareAtPriceBDT)}</span>
              )}
              <span className={cn("text-xs font-semibold uppercase tracking-wider", variant.stock > 0 ? "text-emerald-700" : "text-red-600")}>
                {variant.stock > 0 ? `In stock (${variant.stock} available)` : "Out of stock"}
              </span>
            </div>
          )}
          <p className="mt-5 text-sm leading-relaxed text-neutral-700">{product.description}</p>

          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Color — <span className="text-neutral-900">{color}</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)} aria-pressed={color === c} className={cn("rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors", color === c ? "border-[#800020] bg-[#800020] text-white" : "border-neutral-300 hover:border-[#800020] hover:text-[#800020]")}>{c}</button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Size — <span className="text-neutral-900">{size}</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((s) => {
                const v = product.variants.find((x) => x.size === s && x.color === color);
                const disabled = !v || !v.purchasable || v.stock === 0;
                return (
                  <button key={s} type="button" disabled={disabled} onClick={() => setSize(s)} aria-pressed={size === s} className={cn("min-w-14 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors", size === s ? "border-[#800020] bg-[#800020] text-white" : "border-neutral-300 hover:border-[#800020] hover:text-[#800020]", disabled && "cursor-not-allowed opacity-35 hover:border-neutral-300 hover:text-neutral-500")}>{s}</button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Quantity</p>
            <div className="flex items-center rounded-full border border-neutral-300">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="px-3 py-2 hover:text-[#800020]"><Minus className="h-4 w-4" /></button>
              <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(variant?.stock ?? 99, q + 1))} aria-label="Increase quantity" className="px-3 py-2 hover:text-[#800020]"><Plus className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={handleAdd} disabled={!variant || variant.stock === 0} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#800020] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#660019] disabled:cursor-not-allowed disabled:opacity-40">
              {added ? <><Check className="h-4 w-4" /> Added to cart</> : <><ShoppingBag className="h-4 w-4" /> Add to cart</>}
            </button>
            <button type="button" onClick={handleBuyNow} disabled={!variant || variant.stock === 0} className="inline-flex flex-1 items-center justify-center rounded-full border border-[#4B0A14] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-[#4B0A14] transition-colors hover:bg-[#4B0A14] hover:text-[#F7E7CE] disabled:cursor-not-allowed disabled:opacity-40">
              Buy now
            </button>
          </div>

          <ul className="mt-8 space-y-2 border-t border-neutral-200 pt-6 text-sm text-neutral-600">
            <li>Cash on Delivery available all over Bangladesh</li>
            <li>Inside Dhaka delivery ৳60 · Outside Dhaka ৳120 · Free over ৳3,000</li>
            <li>Easy 7-day return &amp; exchange — see Returns page</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
