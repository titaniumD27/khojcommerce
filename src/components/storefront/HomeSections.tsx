// "use client";

// import Image from "next/image";
// import Link from "next/link";
// import { useRef, useState } from "react";
// import type { Product } from "@/types";
// import { PriceDisplay } from "@/components/products/ProductCard";

// /** READY TO WEAR mosaic — faithful to original grid (hero tile + small tiles). */
// export function ProductGrid({ products }: { products: Product[] }) {
//   const sectionRef = useRef<HTMLElement | null>(null);
//   const [isVisible, setIsVisible] = useState(false);

//   const onObserve = (node: HTMLElement | null) => {
//     sectionRef.current = node;
//     if (!node) return;
//     const obs = new IntersectionObserver(
//       ([entry]) => { if (entry.isIntersecting) { setIsVisible(true); obs.disconnect(); } },
//       { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
//     );
//     obs.observe(node);
//   };

//   if (!products.length) {
//     return <div role="status" className="px-4 py-8 text-center text-sm text-[#77766f]">No products are available in this collection yet.</div>;
//   }

//   const mosaicStyle: React.CSSProperties = {
//     display: "grid",
//     gap: "clamp(4px, 0.8vw, 12px)",
//     gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
//     gridTemplateAreas: `"hero hero" "small-1 small-2" "small-3 small-4"`,
//     width: "100%",
//   };

//   return (
//     <section ref={onObserve} aria-labelledby="khoj-collection-title" className="w-full overflow-hidden bg-white px-0 pb-10 pt-3 text-[#171715] md:pb-16">
//       <div className="w-full">
//         <header className="flex items-end justify-between px-4 pb-4 md:px-8">
//           <h2 id="khoj-collection-title" className="font-serif text-[clamp(22px,3.1vw,50px)] font-bold leading-[0.96] tracking-tight">READY TO WEAR</h2>
//           <Link href="/store" className="shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-[#800020] hover:opacity-70">Shop all →</Link>
//         </header>
//         <div style={mosaicStyle}>
//           {products.slice(0, 5).map((hit, index) => (
//             <MosaicTile key={hit.id} product={hit} index={index} isVisible={isVisible} />
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

// function MosaicTile({ product, index, isVisible }: { product: Product; index: number; isVisible: boolean }) {
//   const [hovered, setHovered] = useState(false);
//   const area = index === 0 ? "hero" : `small-${index}`;
//   const hiddenOnMobile = index > 2;
//   return (
//     <div
//       className={hiddenOnMobile ? "hidden md:block" : "block"}
//       style={{
//         gridArea: area, minWidth: 0, width: "100%",
//         opacity: isVisible ? 1 : 0,
//         transform: isVisible ? "translateY(0)" : "translateY(18px)",
//         transition: `opacity 650ms ease ${index * 55}ms, transform 650ms cubic-bezier(.2,.7,.2,1) ${index * 55}ms`,
//       }}
//     >
//       <Link href={`/products/${product.handle}`} aria-label={`View ${product.title}`} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setHovered(true)} onBlur={() => setHovered(false)} className="block w-full overflow-hidden" style={{ outlineOffset: "-2px" }}>
//         <div className="relative w-full overflow-hidden bg-[#e9eae8]" style={{ aspectRatio: index === 0 ? "16 / 9" : "1 / 1" }}>
//           <Image src={product.thumbnail} alt={product.title} fill sizes={index === 0 ? "(max-width: 768px) 100vw, 100vw" : "(max-width: 768px) 50vw, 50vw"} quality={80} style={{ objectFit: "cover", transform: hovered ? "scale(1.025)" : "scale(1)", transition: "transform 700ms cubic-bezier(.2,.65,.25,1)" }} />
//         </div>
//         <div className="px-1 pt-3 md:px-2">
//           <p className="line-clamp-1 text-[11px] font-medium uppercase tracking-wide md:text-xs">{product.title}</p>
//           <div className="mt-1 text-xs md:text-sm"><PriceDisplay product={product} /></div>
//         </div>
//       </Link>
//     </div>
//   );
// }

// export function Bestsellers({ products }: { products: Product[] }) {
//   const sliderRef = useRef<HTMLUListElement | null>(null);
//   const slide = (dir: 1 | -1) => {
//     const el = sliderRef.current;
//     if (!el) return;
//     el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
//   };

//   return (
//     <section className="w-full bg-white py-10 md:py-14" aria-label="Bestsellers">
//       <div className="content-container">
//         <div className="mb-6 flex items-end justify-between">
//           <h2 className="font-serif text-3xl font-bold tracking-tight text-black md:text-4xl">Bestsellers</h2>
//           <Link href="/store" className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#800020] hover:opacity-70">All Collections <span aria-hidden="true">↗</span></Link>
//         </div>
//         {products.length === 0 ? (
//           <p className="py-12 text-center text-sm text-neutral-500">No products available.</p>
//         ) : (
//           <>
//             <ul ref={sliderRef} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:gap-4">
//               {products.map((hit) => (
//                 <li key={hit.id} className="min-w-0 basis-[calc((100%-12px)/2)] shrink-0 snap-start small:basis-[calc((100%-64px)/5)]">
//                   <Link href={`/products/${hit.handle}`} className="group block">
//                     <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f5f4f1]">
//                       <Image src={hit.thumbnail} alt={hit.title} fill sizes="(max-width: 768px) 50vw, 20vw" quality={75} className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
//                     </div>
//                     <div className="mt-4">
//                       <p className="line-clamp-2 text-[10px] font-medium uppercase tracking-wide text-black md:text-xs">{hit.title}</p>
//                       <div className="mt-2 text-xs font-semibold text-black md:text-sm"><PriceDisplay product={hit} /></div>
//                     </div>
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//             <div className="mt-6 flex items-center justify-center gap-3">
//               <button type="button" onClick={() => slide(-1)} aria-label="Previous product" className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 text-lg text-black transition-all hover:border-black hover:bg-black hover:text-white active:scale-95">←</button>
//               <button type="button" onClick={() => slide(1)} aria-label="Next product" className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 text-lg text-black transition-all hover:border-black hover:bg-black hover:text-white active:scale-95">→</button>
//             </div>
//           </>
//         )}
//       </div>
//     </section>
//   );
// }


"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/types";
import { PriceDisplay } from "@/components/products/ProductCard";

/** READY-TO-WEAR — Edge-to-edge bordered, swipable lookbook strip. */
export function ProductGrid({ products }: { products: Product[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  if (!products.length) {
    return (
      <div
        role="status"
        className="my-12 w-full border-y border-[#171715]/15 bg-[#f5f4f1] px-4 py-12 text-center text-xs uppercase tracking-widest text-[#77766f] md:my-20"
      >
        No products are available in this collection yet.
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="khoj-collection-title"
      className="w-full bg-white py-12 text-[#171715] md:py-20"
    >
      {/* Header — full width, subtle padding for text only */}
      <header className="flex items-end justify-between px-3 pb-4 md:px-6 md:pb-5">
        <h2
          id="khoj-collection-title"
          className="font-serif text-[clamp(24px,3.6vw,46px)] font-bold uppercase leading-[0.96] tracking-tight text-[#171715]"
        >
          READY-TO-WEAR
        </h2>

        <Link
          href="/store"
          className="group inline-flex shrink-0 items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#800020] transition-opacity hover:opacity-75 md:text-xs"
        >
          <span>see more</span>
          <span
            aria-hidden="true"
            className="inline-block w-7 border-b border-[#800020] transition-all duration-300 group-hover:w-10"
          />
          <span aria-hidden="true" className="-ml-4 text-[13px] leading-none">
            ›
          </span>
        </Link>
      </header>

      {/* Edge-to-edge swipable bordered strip — 0 left/right whitespace */}
      <div className="w-full border-y border-[#171715]/20 bg-white">
        <div
          className="no-scrollbar flex w-full snap-x snap-mandatory overflow-x-auto"
          role="region"
          aria-label="Ready to wear products carousel"
        >
          {products.map((hit, index) => (
            <LookbookTile
              key={hit.id}
              product={hit}
              index={index}
              isVisible={isVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function LookbookTile({
  product,
  index,
  isVisible,
}: {
  product: Product;
  index: number;
  isVisible: boolean;
}) {
  return (
    <article
      className="min-w-0 shrink-0 snap-start basis-[78%] border-r border-[#171715]/20 bg-white last:border-r-0 sm:basis-[50%] lg:basis-[25%]"
      style={{
        opacity: isVisible ? 1 : 0,
        transition: `opacity 500ms ease ${Math.min(index, 4) * 60}ms`,
      }}
    >
      <Link
        href={`/products/${product.handle}`}
        aria-label={`View ${product.title}`}
        className="group flex h-full flex-col focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#800020]"
      >
        {/* Studio Image Frame */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f5f4f1]">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            priority={index < 4}
            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 25vw"
            quality={85}
            className="object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.03] md:p-5"
          />
        </div>

        {/* Bottom Divided Info Row */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#171715]/20 bg-white px-2.5 py-2.5 transition-colors duration-300 group-hover:bg-[#f5f4f1] md:px-3 md:py-3">
          <p className="line-clamp-1 text-[11px] font-medium uppercase tracking-[0.04em] text-[#77766f] transition-colors group-hover:text-[#171715] md:text-xs">
            {product.title}
          </p>
          <div className="shrink-0 text-[11px] font-semibold tracking-[0.02em] text-[#171715] md:text-xs">
            <PriceDisplay product={product} />
          </div>
        </div>
      </Link>
    </article>
  );
}

export function Bestsellers({ products }: { products: Product[] }) {
  const sliderRef = useRef<HTMLUListElement | null>(null);
  const slide = (dir: 1 | -1) => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="w-full bg-white py-10 md:py-14" aria-label="Bestsellers">
      <div className="content-container">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-black md:text-4xl">
            Bestsellers
          </h2>
          <Link
            href="/store"
            className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#800020] hover:opacity-70"
          >
            All Collections <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {products.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-500">
            No products available.
          </p>
        ) : (
          <>
            <ul
              ref={sliderRef}
              className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:gap-4"
            >
              {products.map((hit) => (
                <li
                  key={hit.id}
                  className="min-w-0 basis-[calc((100%-12px)/2)] shrink-0 snap-start small:basis-[calc((100%-64px)/5)]"
                >
                  <Link href={`/products/${hit.handle}`} className="group block">
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f5f4f1]">
                      <Image
                        src={hit.thumbnail}
                        alt={hit.title}
                        fill
                        sizes="(max-width: 768px) 50vw, 20vw"
                        quality={75}
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="mt-4">
                      <p className="line-clamp-2 text-[10px] font-medium uppercase tracking-wide text-black md:text-xs">
                        {hit.title}
                      </p>
                      <div className="mt-2 text-xs font-semibold text-black md:text-sm">
                        <PriceDisplay product={hit} />
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => slide(-1)}
                aria-label="Previous product"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 text-lg text-black transition-all hover:border-black hover:bg-black hover:text-white active:scale-95"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => slide(1)}
                aria-label="Next product"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 text-lg text-black transition-all hover:border-black hover:bg-black hover:text-white active:scale-95"
              >
                →
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}