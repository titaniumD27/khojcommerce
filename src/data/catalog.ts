import type { Category, Product } from "@/types";

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=1200&auto=format&fit=crop`;

export const categories: Category[] = [
  { id: "cat-men", title: "Men", handle: "men", description: "Shirts, tees, hoodies and everyday essentials for men." },
  { id: "cat-women", title: "Women", handle: "women", description: "Dresses, tops and curated pieces for women." },
  { id: "cat-unisex", title: "Unisex", handle: "unisex", description: "Oversized fits and graphics made for everyone." },
];

const SIZES = ["M", "L", "XL", "XXL"];

function variants(base: { sku: string; price: number; compareAt?: number; colors: string[]; stock?: number }) {
  return base.colors.flatMap((color) =>
    SIZES.map((size) => ({
      id: `${base.sku}-${color.toLowerCase().replace(/\s+/g, "-")}-${size.toLowerCase()}`,
      title: `${color} / ${size}`,
      size,
      color,
      sku: `${base.sku}-${size}`,
      priceBDT: base.price,
      compareAtPriceBDT: base.compareAt,
      stock: base.stock ?? 12,
      purchasable: true,
    })),
  );
}

export const products: Product[] = [
  {
    id: "p1", title: "KHOJ Signature Oversized Hoodie", handle: "khoj-signature-oversized-hoodie",
    subtitle: "Heavyweight fleece · Drop shoulder",
    description: "Our signature oversized hoodie in heavyweight brushed fleece. Kangaroo pocket, ribbed cuffs and the KHOJ chest mark. Built for Dhaka winters and late-night rides.",
    thumbnail: img("1556821840-3a63f95609a7"),
    images: [
      { id: "p1-1", url: img("1556821840-3a63f95609a7"), alt: "Oversized hoodie front" },
      { id: "p1-2", url: img("1509942774463-acf339cf87d5"), alt: "Oversized hoodie detail" },
      { id: "p1-3", url: img("1578681994506-b8f463449011"), alt: "Oversized hoodie worn" },
    ],
    variants: variants({ sku: "KH-HOOD", price: 1890, compareAt: 2490, colors: ["Black", "Beige"] }),
    sizes: SIZES, colors: ["Black", "Beige"], categoryHandle: "unisex", categoryTitle: "Unisex",
    tags: ["hoodie", "winter"], isNew: true, isBestseller: true,
  },
  {
    id: "p2", title: "Everyday Graphic Tee — Identity", handle: "everyday-graphic-tee-identity",
    subtitle: "220 GSM cotton · Oversized fit",
    description: "220 GSM combed cotton tee with the Identity chest graphic. Pre-shrunk, bio-washed and made to hold its shape wash after wash.",
    thumbnail: img("1521572163474-6864f9cf17ab"),
    images: [
      { id: "p2-1", url: img("1521572163474-6864f9cf17ab"), alt: "Graphic tee front" },
      { id: "p2-2", url: img("1503341504253-dff4815485f1"), alt: "Graphic tee worn" },
      { id: "p2-3", url: img("1583743814966-8936f5b7be1a"), alt: "Graphic tee detail" },
    ],
    variants: variants({ sku: "KH-TEE-ID", price: 990, compareAt: 1290, colors: ["White", "Black"] }),
    sizes: SIZES, colors: ["White", "Black"], categoryHandle: "unisex", categoryTitle: "Unisex",
    tags: ["tshirt"], isBestseller: true,
  },
  {
    id: "p3", title: "Linen Resort Shirt", handle: "linen-resort-shirt",
    subtitle: "Breathable linen blend · Camp collar",
    description: "Airy linen-blend resort shirt with a relaxed camp collar. Made for humid afternoons — light, breathable and effortlessly sharp.",
    thumbnail: img("1596755094514-f87e34085b2c"),
    images: [
      { id: "p3-1", url: img("1596755094514-f87e34085b2c"), alt: "Linen shirt front" },
      { id: "p3-2", url: img("1602810318383-e386cc2a3ccf"), alt: "Linen shirt worn" },
    ],
    variants: variants({ sku: "KH-LINEN", price: 1690, compareAt: 2190, colors: ["Beige", "Olive"] }),
    sizes: SIZES, colors: ["Beige", "Olive"], categoryHandle: "men", categoryTitle: "Men",
    tags: ["shirt"], isNew: true,
  },
  {
    id: "p4", title: "Winter Drop Puffer Jacket", handle: "winter-drop-puffer-jacket",
    subtitle: "Water-resistant shell · Thermal fill",
    description: "The Winter Drop puffer — water-resistant shell, warm thermal fill and matte hardware. Our hero piece for the season.",
    thumbnail: img("1544923246-77307dd654cb"),
    images: [
      { id: "p4-1", url: img("1544923246-77307dd654cb"), alt: "Puffer jacket front" },
      { id: "p4-2", url: img("1591047139829-d91aecb6caea"), alt: "Puffer jacket worn" },
    ],
    variants: variants({ sku: "KH-PUFF", price: 3490, compareAt: 4490, colors: ["Black", "Burgundy"] }),
    sizes: SIZES, colors: ["Black", "Burgundy"], categoryHandle: "men", categoryTitle: "Men",
    tags: ["jacket", "winter"], isNew: true, isBestseller: true,
  },
  {
    id: "p5", title: "Floral Summer Dress", handle: "floral-summer-dress",
    subtitle: "Flowy viscose · Smocked bodice",
    description: "Flowy viscose midi dress with a smocked bodice and tiered skirt. Light as air, made for bright days.",
    thumbnail: img("1572804013309-59a88b7e92f1"),
    images: [
      { id: "p5-1", url: img("1572804013309-59a88b7e92f1"), alt: "Summer dress front" },
      { id: "p5-2", url: img("1595777457583-95e059d581b8"), alt: "Summer dress worn" },
    ],
    variants: variants({ sku: "KH-DRESS", price: 1990, compareAt: 2590, colors: ["Red", "Beige"] }),
    sizes: SIZES, colors: ["Red", "Beige"], categoryHandle: "women", categoryTitle: "Women",
    tags: ["dress"],
  },
  {
    id: "p6", title: "Classic Oxford Shirt", handle: "classic-oxford-shirt",
    subtitle: "Cotton oxford · Button-down collar",
    description: "The classic oxford, cut relaxed with a button-down collar. Tucks in clean, layers well, works everywhere.",
    thumbnail: img("1598033129183-c4f50c736f10"),
    images: [
      { id: "p6-1", url: img("1598033129183-c4f50c736f10"), alt: "Oxford shirt front" },
      { id: "p6-2", url: img("1564859228273-274232fdb516"), alt: "Oxford shirt worn" },
    ],
    variants: variants({ sku: "KH-OXF", price: 1490, compareAt: 1890, colors: ["White", "Sky Blue"] }),
    sizes: SIZES, colors: ["White", "Sky Blue"], categoryHandle: "men", categoryTitle: "Men",
    tags: ["shirt"],
  },
  {
    id: "p7", title: "Knit Ribbed Top", handle: "knit-ribbed-top",
    subtitle: "Soft rib knit · Cropped fit",
    description: "Soft ribbed knit top with a clean cropped fit. Pairs with everything, complains about nothing.",
    thumbnail: img("1434389677669-e08b4cac3105"),
    images: [
      { id: "p7-1", url: img("1434389677669-e08b4cac3105"), alt: "Ribbed knit top" },
      { id: "p7-2", url: img("1489987707025-afc232f7ea0f"), alt: "Knit top worn" },
    ],
    variants: variants({ sku: "KH-KNIT", price: 1190, compareAt: 1590, colors: ["Black", "Cream"] }),
    sizes: SIZES, colors: ["Black", "Cream"], categoryHandle: "women", categoryTitle: "Women",
    tags: ["top"], isNew: true,
  },
  {
    id: "p8", title: "Cargo Utility Pants", handle: "cargo-utility-pants",
    subtitle: "Six pockets · Relaxed taper",
    description: "Six-pocket cargo in sturdy cotton twill with an adjustable hem. Utility first, style always.",
    thumbnail: img("1517438476312-10d79c077509"),
    images: [
      { id: "p8-1", url: img("1517438476312-10d79c077509"), alt: "Cargo pants front" },
      { id: "p8-2", url: img("1473966968600-fa801b869a1a"), alt: "Cargo pants worn" },
    ],
    variants: variants({ sku: "KH-CARGO", price: 1790, compareAt: 2290, colors: ["Olive", "Black"] }),
    sizes: SIZES, colors: ["Olive", "Black"], categoryHandle: "unisex", categoryTitle: "Unisex",
    tags: ["pants"], isBestseller: true,
  },
  {
    id: "p9", title: "Essential Crewneck Sweatshirt", handle: "essential-crewneck-sweatshirt",
    subtitle: "Brushed fleece · Regular fit",
    description: "The everyday crewneck in brushed fleece. No logos screaming, just clean lines and a perfect regular fit.",
    thumbnail: img("1578681994506-b8f463449011"),
    images: [
      { id: "p9-1", url: img("1578681994506-b8f463449011"), alt: "Crewneck sweatshirt" },
      { id: "p9-2", url: img("1614495039153-e9cd13210b1c"), alt: "Crewneck worn" },
    ],
    variants: variants({ sku: "KH-CREW", price: 1390, compareAt: 1790, colors: ["Grey", "Black"] }),
    sizes: SIZES, colors: ["Grey", "Black"], categoryHandle: "unisex", categoryTitle: "Unisex",
    tags: ["sweatshirt"],
  },
  {
    id: "p10", title: "Denim Trucker Jacket", handle: "denim-trucker-jacket",
    subtitle: "Rigid denim · Classic trucker cut",
    description: "Classic trucker in rigid denim that breaks in beautifully. Metal shank buttons, four pockets, zero fuss.",
    thumbnail: img("1576995853123-5a10305d93c0"),
    images: [
      { id: "p10-1", url: img("1576995853123-5a10305d93c0"), alt: "Denim jacket front" },
      { id: "p10-2", url: img("1495121605193-b116b5b9c5fe"), alt: "Denim jacket worn" },
    ],
    variants: variants({ sku: "KH-DENIM", price: 2290, compareAt: 2890, colors: ["Indigo", "Black"] }),
    sizes: SIZES, colors: ["Indigo", "Black"], categoryHandle: "men", categoryTitle: "Men",
    tags: ["jacket"],
  },
];

export function getProductByHandle(handle: string) {
  return products.find((p) => p.handle === handle);
}

export function getCategoryByHandle(handle: string) {
  return categories.find((c) => c.handle === handle);
}
