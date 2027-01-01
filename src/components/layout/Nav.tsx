"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/lib/cart/CartContext";
import { cn, formatBDT } from "@/lib/utils/format";
import type { Product } from "@/types";

const links = [
  { name: "Home", href: "/" },
  { name: "Store", href: "/store" },
];

const sideMenuItems = [
  { name: "Home", href: "/" },
  { name: "Store", href: "/store" },
  { name: "Categories", href: "/categories" },
  { name: "Cart", href: "/cart" },
  { name: "Account", href: "/account" },
  { name: "Contact", href: "/contact" },
];

type SearchHit = Pick<Product, "handle" | "title" | "thumbnail" | "categoryTitle"> & { priceBDT: number };

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const visibleHits = q.trim() && searchOpen ? hits : [];
  const [bump, setBump] = useState(false);
  const first = useRef(true);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [prevPathname, setPrevPathname] = useState(pathname);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setBump(true);
    const t = setTimeout(() => setBump(false), 650);
    return () => clearTimeout(t);
  }, [itemCount]);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
    setSearchOpen(false);
  }

  // Scroll lock while mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (!searchOpen) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSearchOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const query = q.trim();
    if (!searchOpen || !query) return;
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) setLoading(true); });
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = (await res.json()) as { results: SearchHit[] };
        if (!cancelled) { setHits(data.results ?? []); setHighlight(0); }
      } catch { if (!cancelled) setHits([]); }
      if (!cancelled) setLoading(false);
    }, 180);
    return () => { cancelled = true; clearTimeout(t); };
  }, [q, searchOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/store");
    setSearchOpen(false);
  };

  const onSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(h + 1, visibleHits.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(h - 1, 0)); }
    if (e.key === "Enter" && visibleHits[highlight] && document.activeElement === inputRef.current) {
      // Let form submit handle Enter unless a suggestion is highlighted via arrows;
      // arrow-highlighted selection navigates directly:
      if (highlight > 0 || visibleHits.length === 1) {
        e.preventDefault();
        router.push(`/products/${visibleHits[highlight].handle}`);
        setSearchOpen(false);
      }
    }
  };

  return (
    <>
      <style>{`
        @keyframes navScrollAnimation {
          to { background-color: rgba(255,255,255,0.98); backdrop-filter: blur(8px); border-bottom-color:#f0d5db; box-shadow:0 4px 20px -2px rgba(128,0,32,0.06); }
        }
        .nav-scroll-container { animation: navScrollAnimation linear both; animation-timeline: scroll(); animation-range: 0px 80px; }
        @keyframes khoj-menu-enter { from { opacity:0; transform: translateY(14px); } to { opacity:1; transform: translateY(0); } }
        .khoj-menu-enter { opacity:0; animation: khoj-menu-enter .55s cubic-bezier(.22,1,.36,1) forwards; }
        @keyframes khoj-menu-panel-in { from { opacity:0; transform: translateY(-10px) scale(.995); } to { opacity:1; transform: translateY(0) scale(1); } }
        .khoj-menu-panel { animation: khoj-menu-panel-in .45s cubic-bezier(.22,1,.36,1); }
        @keyframes khoj-search-in { from { opacity:0; transform: translateY(-8px); } to { opacity:1; transform: translateY(0); } }
        .khoj-search-panel { animation: khoj-search-in .25s ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .khoj-menu-enter, .khoj-menu-panel, .khoj-search-panel { animation: none !important; opacity:1 !important; }
        }
      `}</style>

      <div className="nav-scroll-container group fixed inset-x-0 top-0 z-50 border-b border-transparent bg-transparent transition-all duration-300">
        <header className="relative mx-auto h-20">
          <nav className="content-container flex h-full w-full items-center justify-between px-6 font-serif text-sm font-semibold tracking-wider text-[#800020] md:px-10" aria-label="Main">
            <div className="flex h-full flex-1 basis-0 items-center gap-x-6">
              <button type="button" className="flex h-full items-center md:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
                <Menu className="h-6 w-6 text-[#800020]" />
              </button>
              <div className="hidden h-full items-center gap-x-6 md:flex">
                {links.map((l) => {
                  const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
                  return (
                    <Link key={l.name} href={l.href} className={cn("inline-flex items-center rounded-full px-3 py-2 font-serif text-xs font-semibold uppercase tracking-wider text-[#800020] transition-all duration-200 hover:opacity-70 active:scale-95", active && "bg-[#800020] text-[#f3f0e7] shadow-sm ring-1 ring-[#800020]")}>
                      {l.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex h-full items-center justify-center">
              <Link href="/" className="flex items-center transition-opacity hover:opacity-85" aria-label="KHOJ home">
                <Image src="/khojnav1.png" alt="KHOJ" width={120} height={38} priority className="h-8 w-auto object-contain" />
              </Link>
            </div>

            <div className="flex h-full flex-1 basis-0 items-center justify-end gap-x-5 text-[#800020] md:gap-x-8">
              <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Search" aria-expanded={searchOpen} className="transition-transform hover:opacity-70 active:scale-90"><Search className="h-5 w-5" /></button>
              <Link href="/account" aria-label="Account" className="hidden transition-transform hover:opacity-70 active:scale-90 sm:block"><User className="h-5 w-5" /></Link>
              <Link href="/cart" aria-label={`Cart, ${itemCount} items`} className={cn("relative transition-transform hover:opacity-70 active:scale-90", bump && "cart-bump")}>
                <ShoppingBag className="h-5 w-5" />
                {itemCount > 0 && <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#800020] px-1 text-[10px] font-bold text-white">{itemCount}</span>}
              </Link>
            </div>
          </nav>
        </header>

        {searchOpen && (
          <div className="khoj-search-panel border-t border-[#f0d5db] bg-white/98 shadow-lg backdrop-blur">
            <form onSubmit={submitSearch} className="content-container relative py-3" role="search">
              <div className="flex items-center gap-3">
                <Search className="h-4 w-4 shrink-0 text-[#800020]" />
                <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onSearchKeyDown} placeholder="Search products…" aria-label="Search products" className="w-full bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400" />
                <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="shrink-0 text-neutral-400 hover:text-neutral-900"><X className="h-4 w-4" /></button>
                <button type="submit" className="shrink-0 rounded-full bg-[#800020] px-4 py-1.5 text-xs font-semibold text-white transition-transform active:scale-95">Search</button>
              </div>
              {q.trim() && (
                <div className="absolute inset-x-6 top-full z-50 mt-1 max-h-[60vh] overflow-y-auto rounded-2xl border border-neutral-200 bg-white shadow-xl md:inset-x-10" role="listbox" aria-label="Search suggestions">
                  {loading ? (
                    <p className="px-4 py-6 text-center text-sm text-neutral-500">Searching…</p>
                  ) : visibleHits.length === 0 ? (
                    <p className="px-4 py-6 text-center text-sm text-neutral-500">No products match “{q.trim()}”. Try “hoodie” or “shirt”.</p>
                  ) : (
                    <ul>
                      {visibleHits.map((hit, i) => (
                        <li key={hit.handle}>
                          <Link href={`/products/${hit.handle}`} onMouseEnter={() => setHighlight(i)} onClick={() => setSearchOpen(false)} role="option" aria-selected={i === highlight} className={cn("flex items-center gap-3 px-4 py-3 transition-colors", i === highlight ? "bg-[#F7E7CE]/60" : "hover:bg-neutral-50")}>
                            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#f5f4f1]">
                              <Image src={hit.thumbnail} alt="" fill sizes="48px" className="object-cover" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-neutral-900">{hit.title}</span>
                              <span className="block text-xs uppercase tracking-wider text-neutral-500">{hit.categoryTitle}</span>
                            </span>
                            <span className="text-sm font-bold text-[#4B0A14]">{formatBDT(hit.priceBDT)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </form>
          </div>
        )}
      </div>

      {/* Original full-screen mobile menu (restored from Medusa storefront side-menu) */}
      {open && (
        <div className="fixed inset-0 z-[70] md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" data-testid="side-menu-backdrop" />
          <div className="khoj-menu-panel absolute inset-0 flex h-[100dvh] w-screen flex-col justify-between overflow-y-auto overscroll-contain bg-[#fffdf9] p-6 text-[#800020] sm:p-8">
            <div className="khoj-menu-enter flex w-full justify-end" style={{ animationDelay: "60ms" }}>
              <button data-testid="close-menu-button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full border border-[#800020]/20 p-2.5 text-[#800020] transition-colors duration-200 hover:bg-[#800020]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]/40">
                <X className="h-6 w-6" />
              </button>
            </div>
            <ul className="my-auto flex flex-col items-start justify-center gap-6 py-8 sm:gap-8">
              {sideMenuItems.map((item, index) => (
                <li key={item.name} className="khoj-menu-enter overflow-hidden" style={{ animationDelay: `${120 + index * 75}ms` }}>
                  <Link href={item.href} onClick={() => setOpen(false)} data-testid={`${item.name.toLowerCase()}-link`} className={cn("block font-serif text-4xl font-bold tracking-tight text-[#800020] transition-colors duration-200 hover:text-black sm:text-5xl", pathname === item.href && "underline decoration-[#800020]/40 underline-offset-8")}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="khoj-menu-enter mx-auto flex w-full max-w-md flex-col gap-y-6 border-t border-[#800020]/15 pt-6" style={{ animationDelay: "420ms" }}>
              <p className="font-serif text-sm tracking-wide">Cash on Delivery · All over Bangladesh · ৳ BDT</p>
              <p className="flex justify-between pt-2 font-serif text-xs font-bold tracking-wider text-neutral-800">
                <span>© {new Date().getFullYear()} KHOJ. All rights reserved.</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
