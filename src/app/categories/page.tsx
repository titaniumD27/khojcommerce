import Link from "next/link";
import { categoryService } from "@/services";

export const metadata = { title: "Categories", description: "Browse KHOJ Clothing categories." };

export default async function CategoriesPage() {
  const cats = await categoryService.list();
  return (
    <div className="content-container pb-24 pt-28 md:pt-36">
      <h1 className="font-serif text-4xl font-bold tracking-tight">Categories</h1>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {cats.map((c) => (
          <Link key={c.id} href={`/store?category=${c.handle}`} className="group rounded-3xl bg-[#F7E7CE] p-8 transition-colors hover:bg-[#4B0A14]">
            <h2 className="font-serif text-3xl font-bold text-[#4B0A14] group-hover:text-[#F7E7CE]">{c.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4B0A14]/70 group-hover:text-[#F7E7CE]/80">{c.description}</p>
            <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-[#800020] group-hover:text-[#F7E7CE]">Shop now →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
