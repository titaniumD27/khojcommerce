import Link from "next/link";

export default function NotFound() {
  return (
    <div className="content-container pb-24 pt-40 text-center md:pt-48">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#800020]">404</p>
      <h1 className="mt-4 font-serif text-5xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-4 text-sm text-neutral-600">The page you&apos;re looking for has moved or doesn&apos;t exist.</p>
      <Link href="/" className="mt-8 inline-flex rounded-full bg-[#800020] px-8 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#660019]">Back to home</Link>
    </div>
  );
}
