"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? "Invalid email or password."); setLoading(false); return; }
      router.push(next.startsWith("/admin") ? next : "/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7E7CE] px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="text-center">
          <p className="font-serif text-4xl font-black italic tracking-[0.18em] text-[#4B0A14]">KHOJ</p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500">Admin dashboard</p>
        </div>
        <form onSubmit={submit} noValidate className="mt-8 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="admin@khoj.example.com" className="w-full rounded-xl border border-[#d8d1c4] bg-[#f8f6f0] px-4 py-3 text-sm outline-none focus:border-[#7f1d2d] focus:ring-2 focus:ring-[#ead9dc]" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">Password</label>
            <div className="relative">
              <input id="password" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="••••••••" className="w-full rounded-xl border border-[#d8d1c4] bg-[#f8f6f0] px-4 py-3 pr-12 text-sm outline-none focus:border-[#7f1d2d] focus:ring-2 focus:ring-[#ead9dc]" />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900">
                {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
          <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#800020] px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#660019] disabled:opacity-50">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : <><Lock className="h-4 w-4" /> Sign in</>}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-neutral-400">Authorized access only. Activity is logged.</p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#F7E7CE]"><Loader2 className="h-8 w-8 animate-spin text-[#800020]" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
