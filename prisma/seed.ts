import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const img = (id: string) => `https://images.unsplash.com/photo-${id}?q=80&w=1200&auto=format&fit=crop`;
const SIZES = ["M", "L", "XL", "XXL"];

async function main() {
  // Admin from env (never hardcoded)
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? "KHOJ Admin";
  if (!email || !password || password.length < 8) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in .env.local before seeding");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash, name },
    create: { email, name, passwordHash },
  });
  console.log(`Admin ready: ${email}`);

  // Settings singleton
  await prisma.storeSetting.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });

  // Categories
  const cats = [
    { title: "Men", handle: "men", description: "Shirts, tees, hoodies and everyday essentials for men.", sortOrder: 1 },
    { title: "Women", handle: "women", description: "Dresses, tops and curated pieces for women.", sortOrder: 2 },
    { title: "Unisex", handle: "unisex", description: "Oversized fits and graphics made for everyone.", sortOrder: 3 },
  ];
  const catMap = new Map<string, string>();
  for (const c of cats) {
    const row = await prisma.category.upsert({ where: { handle: c.handle }, update: c, create: c });
    catMap.set(c.handle, row.id);
  }

  // Products (mirrors the Phase-1 mock catalogue so the storefront looks identical)
  type SeedProduct = {
    title: string; handle: string; subtitle: string; description: string;
    category: string; colors: string[]; price: number; compareAt?: number; cost: number;
    images: { url: string; alt: string }[]; isNew?: boolean; isBestseller?: boolean; sku: string;
  };
  const seedProducts: SeedProduct[] = [
    { title: "KHOJ Signature Oversized Hoodie", handle: "khoj-signature-oversized-hoodie", subtitle: "Heavyweight fleece · Drop shoulder", description: "Our signature oversized hoodie in heavyweight brushed fleece. Kangaroo pocket, ribbed cuffs and the KHOJ chest mark. Built for Dhaka winters and late-night rides.", category: "unisex", colors: ["Black", "Beige"], price: 1890, compareAt: 2490, cost: 950, sku: "KH-HOOD", isNew: true, isBestseller: true, images: [{ url: img("1556821840-3a63f95609a7"), alt: "Oversized hoodie front" }, { url: img("1509942774463-acf339cf87d5"), alt: "Oversized hoodie detail" }, { url: img("1578681994506-b8f463449011"), alt: "Oversized hoodie worn" }] },
    { title: "Everyday Graphic Tee — Identity", handle: "everyday-graphic-tee-identity", subtitle: "220 GSM cotton · Oversized fit", description: "220 GSM combed cotton tee with the Identity chest graphic. Pre-shrunk, bio-washed and made to hold its shape wash after wash.", category: "unisex", colors: ["White", "Black"], price: 990, compareAt: 1290, cost: 420, sku: "KH-TEE-ID", isBestseller: true, images: [{ url: img("1521572163474-6864f9cf17ab"), alt: "Graphic tee front" }, { url: img("1503341504253-dff4815485f1"), alt: "Graphic tee worn" }, { url: img("1583743814966-8936f5b7be1a"), alt: "Graphic tee detail" }] },
    { title: "Linen Resort Shirt", handle: "linen-resort-shirt", subtitle: "Breathable linen blend · Camp collar", description: "Airy linen-blend resort shirt with a relaxed camp collar. Made for humid afternoons — light, breathable and effortlessly sharp.", category: "men", colors: ["Beige", "Olive"], price: 1690, compareAt: 2190, cost: 780, sku: "KH-LINEN", isNew: true, images: [{ url: img("1596755094514-f87e34085b2c"), alt: "Linen shirt front" }, { url: img("1602810318383-e386cc2a3ccf"), alt: "Linen shirt worn" }] },
    { title: "Winter Drop Puffer Jacket", handle: "winter-drop-puffer-jacket", subtitle: "Water-resistant shell · Thermal fill", description: "The Winter Drop puffer — water-resistant shell, warm thermal fill and matte hardware. Our hero piece for the season.", category: "men", colors: ["Black", "Burgundy"], price: 3490, compareAt: 4490, cost: 1750, sku: "KH-PUFF", isNew: true, isBestseller: true, images: [{ url: img("1544923246-77307dd654cb"), alt: "Puffer jacket front" }, { url: img("1591047139829-d91aecb6caea"), alt: "Puffer jacket worn" }] },
    { title: "Floral Summer Dress", handle: "floral-summer-dress", subtitle: "Flowy viscose · Smocked bodice", description: "Flowy viscose midi dress with a smocked bodice and tiered skirt. Light as air, made for bright days.", category: "women", colors: ["Red", "Beige"], price: 1990, compareAt: 2590, cost: 890, sku: "KH-DRESS", images: [{ url: img("1572804013309-59a88b7e92f1"), alt: "Summer dress front" }, { url: img("1595777457583-95e059d581b8"), alt: "Summer dress worn" }] },
    { title: "Classic Oxford Shirt", handle: "classic-oxford-shirt", subtitle: "Cotton oxford · Button-down collar", description: "The classic oxford, cut relaxed with a button-down collar. Tucks in clean, layers well, works everywhere.", category: "men", colors: ["White", "Sky Blue"], price: 1490, compareAt: 1890, cost: 680, sku: "KH-OXF", images: [{ url: img("1598033129183-c4f50c736f10"), alt: "Oxford shirt front" }, { url: img("1564859228273-274232fdb516"), alt: "Oxford shirt worn" }] },
    { title: "Knit Ribbed Top", handle: "knit-ribbed-top", subtitle: "Soft rib knit · Cropped fit", description: "Soft ribbed knit top with a clean cropped fit. Pairs with everything, complains about nothing.", category: "women", colors: ["Black", "Cream"], price: 1190, compareAt: 1590, cost: 520, sku: "KH-KNIT", isNew: true, images: [{ url: img("1434389677669-e08b4cac3105"), alt: "Ribbed knit top" }, { url: img("1489987707025-afc232f7ea0f"), alt: "Knit top worn" }] },
    { title: "Cargo Utility Pants", handle: "cargo-utility-pants", subtitle: "Six pockets · Relaxed taper", description: "Six-pocket cargo in sturdy cotton twill with an adjustable hem. Utility first, style always.", category: "unisex", colors: ["Olive", "Black"], price: 1790, compareAt: 2290, cost: 810, sku: "KH-CARGO", isBestseller: true, images: [{ url: img("1517438476312-10d79c077509"), alt: "Cargo pants front" }, { url: img("1473966968600-fa801b869a1a"), alt: "Cargo pants worn" }] },
    { title: "Essential Crewneck Sweatshirt", handle: "essential-crewneck-sweatshirt", subtitle: "Brushed fleece · Regular fit", description: "The everyday crewneck in brushed fleece. No logos screaming, just clean lines and a perfect regular fit.", category: "unisex", colors: ["Grey", "Black"], price: 1390, compareAt: 1790, cost: 620, sku: "KH-CREW", images: [{ url: img("1578681994506-b8f463449011"), alt: "Crewneck sweatshirt" }, { url: img("1614495039153-e9cd13210b1c"), alt: "Crewneck worn" }] },
    { title: "Denim Trucker Jacket", handle: "denim-trucker-jacket", subtitle: "Rigid denim · Classic trucker cut", description: "Classic trucker in rigid denim that breaks in beautifully. Metal shank buttons, four pockets, zero fuss.", category: "men", colors: ["Indigo", "Black"], price: 2290, compareAt: 2890, cost: 1050, sku: "KH-DENIM", images: [{ url: img("1576995853123-5a10305d93c0"), alt: "Denim jacket front" }, { url: img("1495121605193-b116b5b9c5fe"), alt: "Denim jacket worn" }] },
  ];

  for (const sp of seedProducts) {
    const product = await prisma.product.upsert({
      where: { handle: sp.handle },
      update: {
        title: sp.title, subtitle: sp.subtitle, description: sp.description,
        categoryId: catMap.get(sp.category), isNew: sp.isNew ?? false,
        isBestseller: sp.isBestseller ?? false, costPriceBDT: sp.cost,
      },
      create: {
        title: sp.title, handle: sp.handle, subtitle: sp.subtitle, description: sp.description,
        categoryId: catMap.get(sp.category), isNew: sp.isNew ?? false,
        isBestseller: sp.isBestseller ?? false, costPriceBDT: sp.cost,
      },
    });
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.createMany({
      data: sp.images.map((im, i) => ({ productId: product.id, url: im.url, alt: im.alt, sortOrder: i })),
    });
    for (const color of sp.colors) {
      for (const size of SIZES) {
        await prisma.productVariant.upsert({
          where: { productId_size_color: { productId: product.id, size, color } },
          update: { priceBDT: sp.price, compareAtBDT: sp.compareAt ?? null, costBDT: sp.cost, sku: `${sp.sku}-${size}` },
          create: {
            productId: product.id, size, color, sku: `${sp.sku}-${size}`,
            priceBDT: sp.price, compareAtBDT: sp.compareAt ?? null, costBDT: sp.cost, stock: 12,
          },
        });
      }
    }
  }
  console.log(`Seeded ${seedProducts.length} products`);

  // Promo codes (demo)
  await prisma.promoCode.upsert({
    where: { code: "KHOJ10" },
    update: {},
    create: { code: "KHOJ10", type: "PERCENT", value: 10, isActive: true },
  });

  // Expense categories
  const expenseCats: { name: string; kind: "OPERATING" | "INVENTORY" }[] = [
    { name: "Transportation", kind: "OPERATING" }, { name: "Packaging", kind: "OPERATING" },
    { name: "Advertising", kind: "OPERATING" }, { name: "Courier", kind: "OPERATING" },
    { name: "Office rent", kind: "OPERATING" }, { name: "Salary", kind: "OPERATING" },
    { name: "Utilities", kind: "OPERATING" }, { name: "Miscellaneous", kind: "OPERATING" },
    { name: "Product purchasing", kind: "INVENTORY" }, { name: "Manufacturing", kind: "INVENTORY" },
  ];
  for (const c of expenseCats) {
    await prisma.expenseCategory.upsert({ where: { name: c.name }, update: { kind: c.kind }, create: c });
  }
  console.log("Seed complete.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
