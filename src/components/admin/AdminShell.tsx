"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Boxes, FolderTree, Home, LayoutDashboard, LogOut, Menu, Package, Settings, ShoppingBag, Users, Wallet, X } from "lucide-react";
import { cn } from "@/lib/utils/format";

const navItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Categories", href: "/admin/categories", icon: FolderTree },
  { name: "Inventory", href: "/admin/inventory", icon: Boxes },
  { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { name: "Customers", href: "/admin/customers", icon: Users },
  { name: "Expenses", href: "/admin/expenses", icon: Wallet },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminShell({ admin, children }: { admin: { name: string; email: string }; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.push("/admin/login");
    router.refresh();
  };

  const isActive = (href: string) => href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const navLinks = (onClick?: () => void) => (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {navItems.map((item) => (
        <Link key={item.href} href={item.href} onClick={onClick} className={cn("flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors", isActive(item.href) ? "bg-[#800020] text-white" : "text-[#4B0A14] hover:bg-[#800020]/10")}>
          <item.icon className="h-4 w-4 shrink-0" /> {item.name}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f8f6f0]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#e6e0d5] bg-white p-5 lg:flex">
        <Link href="/" className="font-serif text-3xl font-black italic tracking-[0.18em] text-[#4B0A14]">KHOJ</Link>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">Admin</p>
        <div className="mt-8 flex-1 overflow-y-auto">{navLinks()}</div>
        <div className="border-t border-[#e6e0d5] pt-4">
          <p className="truncate text-sm font-semibold text-neutral-900">{admin.name}</p>
          <p className="truncate text-xs text-neutral-500">{admin.email}</p>
          <div className="mt-3 flex gap-2">
            <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-[#800020] hover:text-[#800020]"><Home className="h-3.5 w-3.5" /> Store</Link>
            <button type="button" onClick={logout} className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-red-600 hover:text-red-600"><LogOut className="h-3.5 w-3.5" /> Logout</button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#e6e0d5] bg-white px-4 py-3 lg:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" className="rounded-full border border-[#800020]/20 p-2 text-[#800020]"><Menu className="h-5 w-5" /></button>
        <Link href="/admin" className="font-serif text-xl font-black italic tracking-[0.18em] text-[#4B0A14]">KHOJ Admin</Link>
        <button type="button" onClick={logout} aria-label="Logout" className="rounded-full border border-neutral-300 p-2 text-neutral-700"><LogOut className="h-4 w-4" /></button>
      </header>

      {/* Mobile slide-out */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute left-0 top-0 flex h-full w-72 flex-col bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-serif text-2xl font-black italic tracking-[0.18em] text-[#4B0A14]">KHOJ</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full border border-[#800020]/20 p-2 text-[#800020]"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-8 flex-1 overflow-y-auto">{navLinks(() => setOpen(false))}</div>
            <div className="border-t border-[#e6e0d5] pt-4">
              <p className="truncate text-sm font-semibold">{admin.name}</p>
              <p className="truncate text-xs text-neutral-500">{admin.email}</p>
            </div>
          </div>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
