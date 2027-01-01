// import type { Metadata } from "next";
// import "@/styles/globals.css";
// import { CartProvider } from "@/lib/cart/CartContext";
// import StorefrontChrome from "@/components/layout/StorefrontChrome";

// export const metadata: Metadata = {
//   title: { default: "KHOJ Clothing — Find Your Own", template: "%s | KHOJ Clothing" },
//   description: "Explore KHOJ Clothing for premium, trend-driven fashion. Shop online in Bangladesh. Prices in BDT, Cash on Delivery available.",
// };

// export default function RootLayout({ children }: { children: React.ReactNode }) {
//   return (
//     <html lang="en-BD">
//       <body className="bg-white font-sans text-neutral-900 antialiased">
//         <CartProvider>
//           <StorefrontChrome />
// <main className="relative">{children}</main>
//         </CartProvider>
//       </body>
//     </html>
//   );
// }

import type { Metadata } from "next";
import "@/styles/globals.css";
import { CartProvider } from "@/lib/cart/CartContext";
import StorefrontChrome from "@/components/layout/StorefrontChrome";

export const metadata: Metadata = {
  title: {
    default: "KHOJ Clothing — Find Your Own",
    template: "%s | KHOJ Clothing",
  },
  description:
    "Explore KHOJ Clothing for premium, trend-driven fashion. Shop online in Bangladesh. Prices in BDT, Cash on Delivery available.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-BD">
      <body className="bg-white font-sans text-neutral-900 antialiased">
        <CartProvider>
          <StorefrontChrome>{children}</StorefrontChrome>
        </CartProvider>
      </body>
    </html>
  );
}