import Link from "next/link";
import { shopConfig } from "@/lib/config/shop";

export default function Footer() {
  return (
    <footer className="bg-[#4B0A14] text-[#F7E7CE]">
      <div className="content-container flex flex-col items-center gap-8 py-14 text-center">
        <div className="flex items-center justify-center space-x-6">
          <a href={shopConfig.facebook} target="_blank" rel="noreferrer" className="p-2 text-[#F7E7CE] transition-opacity hover:opacity-75" aria-label="Facebook">
            <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z"/></svg>
          </a>
          <a href={shopConfig.instagram} target="_blank" rel="noreferrer" className="p-2 text-[#F7E7CE] transition-opacity hover:opacity-75" aria-label="Instagram">
            <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.691-4.691-4.691-.059-1.28.073-1.689.073-4.948 0-3.259.014-3.668.072-4.948.2-4.358 2.618-6.78 6.98-6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.28.073 1.689.073-4.948 0-3.259-.014-3.668-.072-4.948.2-4.358 2.618-6.78 6.98-6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/></svg>
          </a>
          <a href={shopConfig.whatsapp} target="_blank" rel="noreferrer" className="p-2 text-[#F7E7CE] transition-opacity hover:opacity-75" aria-label="WhatsApp">
            <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.32-1.66a11.84 11.84 0 0 0 5.74 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.8a9.85 9.85 0 0 1-5.02-1.37l-.36-.21-3.75.98 1-3.66-.23-.38a9.85 9.85 0 0 1-1.51-5.22c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.89 6.98c0 5.45-4.43 9.88-9.88 9.88zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.71.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z"/></svg>
          </a>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-semibold uppercase tracking-[0.2em]" aria-label="Footer">
          <Link href="/store" className="hover:opacity-75">Store</Link>
          <Link href="/shipping" className="hover:opacity-75">Shipping</Link>
          <Link href="/returns" className="hover:opacity-75">Returns</Link>
          <Link href="/contact" className="hover:opacity-75">Contact</Link>
          <Link href="/privacy" className="hover:opacity-75">Privacy</Link>
          <Link href="/terms" className="hover:opacity-75">Terms</Link>
        </nav>

        <p className="max-w-xl px-4 text-xs font-light leading-relaxed text-[#C9B69F] md:text-sm">
          KHOJ&apos;s business concept is to offer fashion and quality at the best price in a sustainable way. KHOJ has since it was founded grown into one of the world&apos;s leading contemporary fashion destinations.
        </p>

        <div className="my-0 py-0">
          <Link href="/" className="inline-block transition-transform duration-300 hover:scale-105">
            <span className="block pl-[0.18em] font-serif text-5xl font-black italic leading-none tracking-[0.18em] text-[#F7E7CE] md:text-6xl">KHOJ</span>
          </Link>
        </div>

        <div className="flex flex-col items-center space-y-2 pt-1 text-xs text-[#C9B69F]">
          <span className="tracking-wide text-[#C9B69F]/80">© 2026 KHOJ, Inc. All rights reserved. · Bangladesh · ৳ BDT</span>
        </div>
      </div>
    </footer>
  );
}
