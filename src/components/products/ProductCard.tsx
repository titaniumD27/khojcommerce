import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types";
import { discountPercent, formatBDT } from "@/lib/utils/format";

export function lowestPrice(product: Product) {
  return Math.min(...product.variants.map((v) => v.priceBDT));
}
export function lowestCompareAt(product: Product) {
  const vals = product.variants.map((v) => v.compareAtPriceBDT).filter((v): v is number => !!v);
  return vals.length ? Math.min(...vals) : undefined;
}

export function PriceDisplay({ product, large = false }: { product: Product; large?: boolean }) {
  const price = lowestPrice(product);
  const compareAt = lowestCompareAt(product);
  const pct = discountPercent(price, compareAt);
  return (
    <span className={large ? "flex flex-wrap items-baseline gap-2" : "flex flex-wrap items-baseline gap-x-2"}>
      <span className={large ? "text-xl font-bold text-[#4B0A14]" : "font-semibold text-black"}>{formatBDT(price)}</span>
      {compareAt && compareAt > price && (
        <>
          <span className={large ? "text-base text-neutral-400 line-through" : "text-xs text-neutral-400 line-through"}>{formatBDT(compareAt)}</span>
          {pct && <span className="rounded-full bg-[#800020] px-2 py-0.5 text-[10px] font-bold text-white">-{pct}%</span>}
        </>
      )}
    </span>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.handle}`} className="khoj-rise group block" aria-label={`View ${product.title}`}>
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f5f4f1]">
        <Image src={product.thumbnail} alt={product.title} fill sizes="(max-width: 768px) 50vw, 25vw" quality={75} className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
        {product.isNew && <span className="absolute left-3 top-3 rounded-full bg-[#F7E7CE] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#4B0A14]">New</span>}
      </div>
      <div className="mt-4">
        <p className="line-clamp-2 text-[10px] font-medium uppercase tracking-wide text-black md:text-xs">{product.title}</p>
        <div className="mt-2 text-xs md:text-sm"><PriceDisplay product={product} /></div>
      </div>
    </Link>
  );
}
