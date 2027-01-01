"use client";

import { useState } from "react";
import { isValidBdPhone, normalizeBdPhone } from "@/lib/validations/bd";

export default function AccountPage() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) { setError("Please enter your full name."); return; }
    if (!isValidBdPhone(phone)) { setError("Enter a valid Bangladeshi mobile number (01XXXXXXXXX)."); return; }
    setError("");
    setSaved(true);
    try { localStorage.setItem("khoj-customer", JSON.stringify({ name: name.trim(), phone: normalizeBdPhone(phone) })); } catch { /* ignore */ }
  };

  return (
    <div className="content-container pb-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-lg">
        <h1 className="font-serif text-4xl font-bold tracking-tight">My account</h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">
          Demo account — your details stay in this browser only. Real login and order history arrive with the backend in Phase 2.
        </p>
        {saved ? (
          <div className="mt-8 rounded-3xl bg-[#f8f6f0] p-6">
            <p className="font-serif text-xl font-bold text-[#4B0A14]">Welcome, {name}!</p>
            <p className="mt-2 text-sm text-neutral-600">Mobile: {normalizeBdPhone(phone)}</p>
            <p className="mt-4 text-sm text-neutral-600">Your orders will appear here once the backend is connected.</p>
            <button type="button" onClick={() => setSaved(false)} className="mt-5 text-sm font-semibold text-[#800020] underline-offset-4 hover:underline">Edit details</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-8 space-y-4">
            <div>
              <label htmlFor="acc-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">Full name</label>
              <input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" className="w-full rounded-xl border border-[#d8d1c4] bg-[#f8f6f0] px-4 py-3 text-sm outline-none focus:border-[#7f1d2d] focus:ring-2 focus:ring-[#ead9dc]" />
            </div>
            <div>
              <label htmlFor="acc-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">Mobile number</label>
              <input id="acc-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="tel-national" className="w-full rounded-xl border border-[#d8d1c4] bg-[#f8f6f0] px-4 py-3 text-sm outline-none focus:border-[#7f1d2d] focus:ring-2 focus:ring-[#ead9dc]" />
            </div>
            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <button type="submit" className="w-full rounded-full bg-[#800020] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#660019]">Save details</button>
          </form>
        )}
      </div>
    </div>
  );
}
