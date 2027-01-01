"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveProduct } from "@/lib/admin/actions";
import { inputCls, labelCls } from "@/components/admin/ui";

export interface VariantRow {
  size: string;
  color: string;
  priceBDT: number;
  compareAtBDT?: number | null;
  costBDT?: number | null;
  stock: number;
  isAvailable: boolean;
}

export interface ImageRow { url: string; alt: string }

interface Props {
  productId?: string;
  categories: { id: string; title: string }[];
  initial: {
    title: string; handle: string; subtitle: string; description: string;
    categoryId: string; isActive: boolean; isNew: boolean; isBestseller: boolean;
    discountType: string; discountValue: string; costPriceBDT: string;
  };
  initialImages: ImageRow[];
  initialVariants: VariantRow[];
}

export default function ProductForm({ productId, categories, initial, initialImages, initialVariants }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [images, setImages] = useState<ImageRow[]>(initialImages.length ? initialImages : [{ url: "", alt: "" }]);
  const [variants, setVariants] = useState<VariantRow[]>(initialVariants.length ? initialVariants : [{ size: "M", color: "Black", priceBDT: 0, compareAtBDT: null, costBDT: null, stock: 0, isAvailable: true }]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  const updateVariant = (idx: number, patch: Partial<VariantRow>) => setVariants((vs) => vs.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  const updateImage = (idx: number, patch: Partial<ImageRow>) => setImages((xs) => xs.map((x, i) => (i === idx ? { ...x, ...patch } : x)));

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true); setUploadMsg("");
    for (const file of Array.from(files)) {
      const fd = new FormData(); fd.append("file", file);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) { setUploadMsg(data.error ?? "Upload failed."); continue; }
        setImages((xs) => {
          const firstEmpty = xs.findIndex((x) => !x.url.trim());
          const row = { url: data.url!, alt: "" };
          if (firstEmpty >= 0) return xs.map((x, i) => (i === firstEmpty ? row : x));
          return [...xs, row];
        });
      } catch { setUploadMsg("Upload failed. Check your connection."); }
    }
    setUploading(false);
  }

  function onSubmit(formData: FormData) {
    setError("");
    formData.set("images", JSON.stringify(images.filter((i) => i.url.trim())));
    formData.set("variants", JSON.stringify(variants));
    startTransition(async () => {
      try {
        const result = await saveProduct(formData);
        router.push(result?.id ? `/admin/products/${result.id}/edit` : "/admin/products");
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not save product.");
      }
    });
  }

  return (
    <form action={onSubmit} className="space-y-6">
      {productId && <input type="hidden" name="id" value={productId} />}
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

      <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
        <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Product details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className={labelCls} htmlFor="title">Product name *</label><input id="title" name="title" required defaultValue={initial.title} className={inputCls} placeholder="e.g. Classic Panjabi" /></div>
          <div><label className={labelCls} htmlFor="handle">URL handle (optional)</label><input id="handle" name="handle" defaultValue={initial.handle} className={inputCls} placeholder="auto from name" /></div>
          <div><label className={labelCls} htmlFor="subtitle">Subtitle</label><input id="subtitle" name="subtitle" defaultValue={initial.subtitle} className={inputCls} /></div>
          <div>
            <label className={labelCls} htmlFor="categoryId">Category</label>
            <select id="categoryId" name="categoryId" defaultValue={initial.categoryId} className={inputCls}>
              <option value="">No category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div><label className={labelCls} htmlFor="costPriceBDT">Default cost price ৳ (for profit)</label><input id="costPriceBDT" name="costPriceBDT" type="number" min="0" step="0.01" defaultValue={initial.costPriceBDT} className={inputCls} /></div>
          <div className="sm:col-span-2"><label className={labelCls} htmlFor="description">Description</label><textarea id="description" name="description" rows={5} defaultValue={initial.description} className={inputCls} /></div>
        </div>
        <div className="mt-4 flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="isActive" defaultChecked={initial.isActive} className="h-4 w-4 accent-[#800020]" /> Active on storefront</label>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="isNew" defaultChecked={initial.isNew} className="h-4 w-4 accent-[#800020]" /> New arrival</label>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="isBestseller" defaultChecked={initial.isBestseller} className="h-4 w-4 accent-[#800020]" /> Bestseller</label>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
        <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Product discount</h2>
        <p className="mt-1 text-xs text-neutral-500">Applied on top of each variant price, calculated on the server. Leave type as “None” for no discount.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="discountType">Discount type</label>
            <select id="discountType" name="discountType" defaultValue={initial.discountType} className={inputCls}>
              <option value="">None</option><option value="PERCENT">Percentage (%)</option><option value="FIXED">Fixed amount (৳)</option>
            </select>
          </div>
          <div><label className={labelCls} htmlFor="discountValue">Discount value</label><input id="discountValue" name="discountValue" type="number" min="0" step="0.01" defaultValue={initial.discountValue} className={inputCls} /></div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Images</h2>
          <label className="cursor-pointer rounded-full border border-[#800020] px-4 py-2 text-xs font-bold text-[#800020] hover:bg-[#800020] hover:text-white">
            {uploading ? "Uploading…" : "Upload images"}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" onChange={(e) => void onFiles(e.target.files)} />
          </label>
        </div>
        <p className="mt-1 text-xs text-neutral-500">Upload to Cloudflare R2 when configured, or paste any public image URL. Order = gallery order (first image is the cover).</p>
        {uploadMsg && <p role="alert" className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">{uploadMsg}</p>}
        <div className="mt-4 space-y-3">
          {images.map((img, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-3">
              {img.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img.url} alt={img.alt || "Product"} className="h-14 w-14 rounded-lg object-cover" />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#f3eee3] text-[10px] font-bold text-neutral-400">No image</span>
              )}
              <input value={img.url} onChange={(e) => updateImage(idx, { url: e.target.value })} placeholder="https://…" className={`${inputCls} flex-1 min-w-[200px]`} aria-label={`Image ${idx + 1} URL`} />
              <input value={img.alt} onChange={(e) => updateImage(idx, { alt: e.target.value })} placeholder="Alt text" className={`${inputCls} w-40`} aria-label={`Image ${idx + 1} alt`} />
              <button type="button" onClick={() => setImages((xs) => xs.filter((_, i) => i !== idx))} className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600">Remove</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setImages((xs) => [...xs, { url: "", alt: "" }])} className="mt-3 text-xs font-bold text-[#800020] underline underline-offset-4">+ Add image URL row</button>
      </section>

      <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg font-bold text-[#4B0A14]">Variants — size × color</h2>
          <button type="button" onClick={() => setVariants((vs) => [...vs, { size: "M", color: "Black", priceBDT: 0, compareAtBDT: null, costBDT: null, stock: 0, isAvailable: true }])} className="rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white hover:bg-[#4B0A14]">+ Add variant</button>
        </div>
        <p className="mt-1 text-xs text-neutral-500">Each size + color has its own price and stock. Duplicates are blocked. Changing stock here is recorded in inventory history.</p>
        <div className="mt-4 space-y-3">
          {variants.map((v, idx) => (
            <div key={idx} className="grid grid-cols-2 gap-3 rounded-xl border border-[#eee8db] bg-[#faf7f0] p-3 lg:grid-cols-8">
              <div><label className={labelCls}>Size</label><input value={v.size} onChange={(e) => updateVariant(idx, { size: e.target.value })} className={inputCls} placeholder="M" /></div>
              <div><label className={labelCls}>Color</label><input value={v.color} onChange={(e) => updateVariant(idx, { color: e.target.value })} className={inputCls} placeholder="Black" /></div>
              <div><label className={labelCls}>Price ৳ *</label><input type="number" min="0" step="0.01" value={v.priceBDT || ""} onChange={(e) => updateVariant(idx, { priceBDT: Number(e.target.value) || 0 })} className={inputCls} /></div>
              <div><label className={labelCls}>Compare ৳</label><input type="number" min="0" step="0.01" value={v.compareAtBDT ?? ""} onChange={(e) => updateVariant(idx, { compareAtBDT: e.target.value ? Number(e.target.value) : null })} className={inputCls} /></div>
              <div><label className={labelCls}>Cost ৳</label><input type="number" min="0" step="0.01" value={v.costBDT ?? ""} onChange={(e) => updateVariant(idx, { costBDT: e.target.value ? Number(e.target.value) : null })} className={inputCls} /></div>
              <div><label className={labelCls}>Stock</label><input type="number" min="0" step="1" value={v.stock} onChange={(e) => updateVariant(idx, { stock: Math.max(0, parseInt(e.target.value || "0", 10) || 0) })} className={inputCls} /></div>
              <label className="flex items-end gap-2 pb-2 text-xs font-semibold"><input type="checkbox" checked={v.isAvailable} onChange={(e) => updateVariant(idx, { isAvailable: e.target.checked })} className="h-4 w-4 accent-[#800020]" /> Available</label>
              <div className="flex items-end pb-1"><button type="button" onClick={() => setVariants((vs) => vs.filter((_, i) => i !== idx))} className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600">Remove</button></div>
            </div>
          ))}
        </div>
      </section>

      <button type="submit" disabled={pending} className="w-full rounded-full bg-[#800020] py-3.5 text-sm font-bold text-white transition hover:bg-[#4B0A14] disabled:opacity-60 sm:w-auto sm:px-10">
        {pending ? "Saving…" : productId ? "Save changes" : "Create product"}
      </button>
    </form>
  );
}
