import StorefrontEntry from "@/components/storefront/StorefrontEntry";
import Hero from "@/components/storefront/Hero";
import ProductPoster from "@/components/storefront/ProductPoster";
import { ProductGrid, Bestsellers } from "@/components/storefront/HomeSections";
import { productService } from "@/services";

// export const dynamic = "force-static";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [all, best] = await Promise.all([productService.list(), productService.bestsellers(8)]);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: "KHOJ Clothing", url: "https://khoj.examplee.com" },
      { "@type": "WebSite", name: "KHOJ Clothing", potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: "/search?q={search_term_string}" }, "query-input": "required name=search_term_string" } },
    ],
  };
  return (
    <StorefrontEntry>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <Hero />

      <ProductGrid products={all} />
      <ProductPoster />
      <Bestsellers products={best} />
    </StorefrontEntry>
  );
}
