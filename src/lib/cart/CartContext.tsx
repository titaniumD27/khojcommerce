// "use client";

// import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
// import type { CartItem, DeliveryZone, Product, ProductVariant } from "@/types";
// import { shopConfig } from "@/lib/config/shop";

// const STORAGE_KEY = "khoj-cart-v1";
// const DISCOUNT_KEY = "khoj-discount-v1";

// interface ShopSettings {
//   insideDhakaChargeBDT: number;
//   outsideDhakaChargeBDT: number;
//   freeDeliveryThresholdBDT: number;
// }

// const DEFAULT_SETTINGS: ShopSettings = {
//   insideDhakaChargeBDT: shopConfig.delivery["inside-dhaka"].chargeBDT,
//   outsideDhakaChargeBDT: shopConfig.delivery["outside-dhaka"].chargeBDT,
//   freeDeliveryThresholdBDT: shopConfig.freeDeliveryThresholdBDT,
// };

// interface CartContextValue {
//   items: CartItem[];
//   itemCount: number;
//   subtotal: number;
//   discount: number;
//   discountCode: string | null;
//   zone: DeliveryZone;
//   deliveryCharge: number;
//   total: number;
//   settings: ShopSettings;
//   addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
//   removeItem: (variantId: string) => void;
//   setQuantity: (variantId: string, quantity: number) => void;
//   clear: () => void;
//   setZone: (z: DeliveryZone) => void;
//   applyDiscount: (code: string) => Promise<boolean>;
//   removeDiscount: () => void;
// }

// const CartContext = createContext<CartContextValue | null>(null);

// export function CartProvider({ children }: { children: React.ReactNode }) {
//   const [items, setItems] = useState<CartItem[]>(() => {
//     if (typeof window === "undefined") return [];
//     try {
//       const raw = localStorage.getItem(STORAGE_KEY);
//       return raw ? (JSON.parse(raw) as CartItem[]) : [];
//     } catch { return []; }
//   });
//   const [zone, setZone] = useState<DeliveryZone>("inside-dhaka");
//   const [discountCode, setDiscountCode] = useState<string | null>(() => {
//     if (typeof window === "undefined") return null;
//     try {
//       return localStorage.getItem(DISCOUNT_KEY);
//     } catch { return null; }
//   });
//   const [discountAmount, setDiscountAmount] = useState<number | null>(null);
//   const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SETTINGS);
//   const [hydrated] = useState(() => typeof window !== "undefined");
//   const validatedForRef = useRef<string>("");

//   // Load live delivery settings from the database-backed API
//   useEffect(() => {
//     let cancelled = false;
//     fetch("/api/settings")
//       .then((r) => r.json())
//       .then((data) => {
//         if (cancelled) return;
//         setSettings({
//           insideDhakaChargeBDT: Number(data.insideDhakaChargeBDT ?? DEFAULT_SETTINGS.insideDhakaChargeBDT),
//           outsideDhakaChargeBDT: Number(data.outsideDhakaChargeBDT ?? DEFAULT_SETTINGS.outsideDhakaChargeBDT),
//           freeDeliveryThresholdBDT: Number(data.freeDeliveryThresholdBDT ?? DEFAULT_SETTINGS.freeDeliveryThresholdBDT),
//         });
//       })
//       .catch(() => { /* keep defaults — server still recalculates at checkout */ });
//     return () => { cancelled = true; };
//   }, []);

//   useEffect(() => {
//     if (!hydrated) return;
//     try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* ignore */ }
//   }, [items, hydrated]);

//   useEffect(() => {
//     if (!hydrated) return;
//     try {
//       if (discountCode) localStorage.setItem(DISCOUNT_KEY, discountCode);
//       else localStorage.removeItem(DISCOUNT_KEY);
//     } catch { /* ignore */ }
//   }, [discountCode, hydrated]);

//   const subtotal = items.reduce((s, i) => s + i.unitPriceBDT * i.quantity, 0);

//   // Re-validate a restored promo code against the server whenever subtotal changes
//   useEffect(() => {
//     if (!discountCode) { queueMicrotask(() => setDiscountAmount(null)); return; }
//     const key = `${discountCode}:${subtotal}`;
//     if (validatedForRef.current === key) return;
//     let cancelled = false;
//     fetch("/api/promo/validate", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ code: discountCode, subtotalBDT: subtotal }),
//     })
//       .then((r) => r.json())
//       .then((data: { valid?: boolean; discountBDT?: number }) => {
//         if (cancelled) return;
//         validatedForRef.current = key;
//         if (data.valid) setDiscountAmount(Number(data.discountBDT ?? 0));
//         else { setDiscountAmount(0); }
//       })
//       .catch(() => { if (!cancelled) setDiscountAmount(0); });
//     return () => { cancelled = true; };
//   }, [discountCode, subtotal]);

//   const addItem = useCallback((product: Product, variant: ProductVariant, quantity = 1) => {
//     setItems((prev) => {
//       const existing = prev.find((i) => i.variantId === variant.id);
//       if (existing) {
//         return prev.map((i) => i.variantId === variant.id ? { ...i, quantity: i.quantity + quantity } : i);
//       }
//       return [...prev, {
//         variantId: variant.id,
//         productId: product.id,
//         productTitle: product.title,
//         productHandle: product.handle,
//         thumbnail: product.thumbnail,
//         size: variant.size,
//         color: variant.color,
//         unitPriceBDT: variant.priceBDT,
//         compareAtPriceBDT: variant.compareAtPriceBDT,
//         quantity,
//       }];
//     });
//   }, []);

//   const removeItem = useCallback((variantId: string) => {
//     setItems((prev) => prev.filter((i) => i.variantId !== variantId));
//   }, []);

//   const setQuantity = useCallback((variantId: string, quantity: number) => {
//     setItems((prev) =>
//       quantity <= 0
//         ? prev.filter((i) => i.variantId !== variantId)
//         : prev.map((i) => (i.variantId === variantId ? { ...i, quantity } : i)),
//     );
//   }, []);

//   const clear = useCallback(() => { setItems([]); setDiscountCode(null); setDiscountAmount(null); validatedForRef.current = ""; }, []);

//   const applyDiscount = useCallback(async (code: string) => {
//     const normalized = code.trim().toUpperCase();
//     if (!normalized || subtotal <= 0) return false;
//     try {
//       const res = await fetch("/api/promo/validate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ code: normalized, subtotalBDT: subtotal }),
//       });
//       const data = (await res.json()) as { valid?: boolean; discountBDT?: number };
//       if (!data.valid) return false;
//       validatedForRef.current = `${normalized}:${subtotal}`;
//       setDiscountCode(normalized);
//       setDiscountAmount(Number(data.discountBDT ?? 0));
//       return true;
//     } catch { return false; }
//   }, [subtotal]);

//   const removeDiscount = useCallback(() => { setDiscountCode(null); setDiscountAmount(null); validatedForRef.current = ""; }, []);

//   const value = useMemo<CartContextValue>(() => {
//     const discount = discountCode ? (discountAmount ?? 0) : 0;
//     const baseCharge = zone === "inside-dhaka" ? settings.insideDhakaChargeBDT : settings.outsideDhakaChargeBDT;
//     const freeThreshold = settings.freeDeliveryThresholdBDT;
//     const deliveryCharge = items.length === 0 || (freeThreshold > 0 && subtotal - discount >= freeThreshold) ? 0 : baseCharge;
//     return {
//       items,
//       itemCount: items.reduce((s, i) => s + i.quantity, 0),
//       subtotal,
//       discount,
//       discountCode,
//       zone,
//       deliveryCharge,
//       total: subtotal - discount + deliveryCharge,
//       settings,
//       addItem, removeItem, setQuantity, clear, setZone, applyDiscount, removeDiscount,
//     };
//   }, [items, zone, discountCode, discountAmount, settings, subtotal, addItem, removeItem, setQuantity, clear, applyDiscount, removeDiscount]);

//   return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
// }

// export function useCart() {
//   const ctx = useContext(CartContext);
//   if (!ctx) throw new Error("useCart must be used within CartProvider");
//   return ctx;
// }




"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  CartItem,
  DeliveryZone,
  Product,
  ProductVariant,
} from "@/types";

import { shopConfig } from "@/lib/config/shop";

const STORAGE_KEY = "khoj-cart-v1";
const DISCOUNT_KEY = "khoj-discount-v1";

interface ShopSettings {
  insideDhakaChargeBDT: number;
  outsideDhakaChargeBDT: number;
  freeDeliveryThresholdBDT: number;
}

const DEFAULT_SETTINGS: ShopSettings = {
  insideDhakaChargeBDT: shopConfig.delivery["inside-dhaka"].chargeBDT,
  outsideDhakaChargeBDT: shopConfig.delivery["outside-dhaka"].chargeBDT,
  freeDeliveryThresholdBDT: shopConfig.freeDeliveryThresholdBDT,
};

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  discountCode: string | null;
  zone: DeliveryZone;
  deliveryCharge: number;
  total: number;
  settings: ShopSettings;
  addItem: (
    product: Product,
    variant: ProductVariant,
    quantity?: number
  ) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  setZone: (z: DeliveryZone) => void;
  applyDiscount: (code: string) => Promise<boolean>;
  removeDiscount: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Start with identical state on the server and browser.
  const [items, setItems] = useState<CartItem[]>([]);
  const [zone, setZone] = useState<DeliveryZone>("inside-dhaka");
  const [discountCode, setDiscountCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number | null>(null);
  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  const validatedForRef = useRef<string>("");

  // Restore saved cart and discount after the component mounts.
  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(STORAGE_KEY);

      if (rawCart) {
        const parsedCart: unknown = JSON.parse(rawCart);

        if (Array.isArray(parsedCart)) {
          setItems(parsedCart as CartItem[]);
        }
      }

      setDiscountCode(localStorage.getItem(DISCOUNT_KEY));
    } catch {
      // Keep the default state if stored data is invalid.
    } finally {
      setHydrated(true);
    }
  }, []);

  // Load live delivery settings from the database-backed API.
  useEffect(() => {
    let cancelled = false;

    fetch("/api/settings")
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) return;

        setSettings({
          insideDhakaChargeBDT: Number(
            data.insideDhakaChargeBDT ??
              DEFAULT_SETTINGS.insideDhakaChargeBDT
          ),
          outsideDhakaChargeBDT: Number(
            data.outsideDhakaChargeBDT ??
              DEFAULT_SETTINGS.outsideDhakaChargeBDT
          ),
          freeDeliveryThresholdBDT: Number(
            data.freeDeliveryThresholdBDT ??
              DEFAULT_SETTINGS.freeDeliveryThresholdBDT
          ),
        });
      })
      .catch(() => {
        // Keep defaults. The server still recalculates at checkout.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Save cart only after the initial browser restoration is complete.
  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors.
    }
  }, [items, hydrated]);

  // Save or remove the discount code.
  useEffect(() => {
    if (!hydrated) return;

    try {
      if (discountCode) {
        localStorage.setItem(DISCOUNT_KEY, discountCode);
      } else {
        localStorage.removeItem(DISCOUNT_KEY);
      }
    } catch {
      // Ignore storage errors.
    }
  }, [discountCode, hydrated]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPriceBDT * item.quantity,
    0
  );

  // Re-validate a restored promo code whenever the subtotal changes.
  useEffect(() => {
    if (!hydrated) return;

    if (!discountCode) {
      queueMicrotask(() => setDiscountAmount(null));
      return;
    }

    const key = `${discountCode}:${subtotal}`;

    if (validatedForRef.current === key) return;

    let cancelled = false;

    fetch("/api/promo/validate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code: discountCode,
        subtotalBDT: subtotal,
      }),
    })
      .then((response) => response.json())
      .then((data: { valid?: boolean; discountBDT?: number }) => {
        if (cancelled) return;

        validatedForRef.current = key;

        if (data.valid) {
          setDiscountAmount(Number(data.discountBDT ?? 0));
        } else {
          setDiscountAmount(0);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDiscountAmount(0);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, discountCode, subtotal]);

  const addItem = useCallback(
    (
      product: Product,
      variant: ProductVariant,
      quantity = 1
    ) => {
      setItems((previous) => {
        const existing = previous.find(
          (item) => item.variantId === variant.id
        );

        if (existing) {
          return previous.map((item) =>
            item.variantId === variant.id
              ? {
                  ...item,
                  quantity: item.quantity + quantity,
                }
              : item
          );
        }

        return [
          ...previous,
          {
            variantId: variant.id,
            productId: product.id,
            productTitle: product.title,
            productHandle: product.handle,
            thumbnail: product.thumbnail,
            size: variant.size,
            color: variant.color,
            unitPriceBDT: variant.priceBDT,
            compareAtPriceBDT: variant.compareAtPriceBDT,
            quantity,
          },
        ];
      });
    },
    []
  );

  const removeItem = useCallback((variantId: string) => {
    setItems((previous) =>
      previous.filter((item) => item.variantId !== variantId)
    );
  }, []);

  const setQuantity = useCallback(
    (variantId: string, quantity: number) => {
      setItems((previous) =>
        quantity <= 0
          ? previous.filter((item) => item.variantId !== variantId)
          : previous.map((item) =>
              item.variantId === variantId
                ? { ...item, quantity }
                : item
            )
      );
    },
    []
  );

  const clear = useCallback(() => {
    setItems([]);
    setDiscountCode(null);
    setDiscountAmount(null);
    validatedForRef.current = "";
  }, []);

  const applyDiscount = useCallback(
    async (code: string) => {
      const normalized = code.trim().toUpperCase();

      if (!normalized || subtotal <= 0) return false;

      try {
        const response = await fetch("/api/promo/validate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: normalized,
            subtotalBDT: subtotal,
          }),
        });

        const data = (await response.json()) as {
          valid?: boolean;
          discountBDT?: number;
        };

        if (!data.valid) return false;

        validatedForRef.current = `${normalized}:${subtotal}`;

        setDiscountCode(normalized);
        setDiscountAmount(Number(data.discountBDT ?? 0));

        return true;
      } catch {
        return false;
      }
    },
    [subtotal]
  );

  const removeDiscount = useCallback(() => {
    setDiscountCode(null);
    setDiscountAmount(null);
    validatedForRef.current = "";
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const discount = discountCode ? discountAmount ?? 0 : 0;

    const baseCharge =
      zone === "inside-dhaka"
        ? settings.insideDhakaChargeBDT
        : settings.outsideDhakaChargeBDT;

    const freeThreshold = settings.freeDeliveryThresholdBDT;

    const deliveryCharge =
      items.length === 0 ||
      (freeThreshold > 0 && subtotal - discount >= freeThreshold)
        ? 0
        : baseCharge;

    return {
      items,
      itemCount: items.reduce(
        (sum, item) => sum + item.quantity,
        0
      ),
      subtotal,
      discount,
      discountCode,
      zone,
      deliveryCharge,
      total: subtotal - discount + deliveryCharge,
      settings,
      addItem,
      removeItem,
      setQuantity,
      clear,
      setZone,
      applyDiscount,
      removeDiscount,
    };
  }, [
    items,
    zone,
    discountCode,
    discountAmount,
    settings,
    subtotal,
    addItem,
    removeItem,
    setQuantity,
    clear,
    applyDiscount,
    removeDiscount,
  ]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
