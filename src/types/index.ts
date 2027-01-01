export interface ProductImage {
  id: string;
  url: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  size: string;
  color: string;
  sku: string;
  priceBDT: number;
  compareAtPriceBDT?: number;
  stock: number;
  purchasable: boolean;
}

export interface Product {
  id: string;
  title: string;
  handle: string;
  subtitle?: string;
  description: string;
  thumbnail: string;
  images: ProductImage[];
  variants: ProductVariant[];
  sizes: string[];
  colors: string[];
  categoryHandle: string;
  categoryTitle: string;
  collectionHandle?: string;
  tags: string[];
  isNew?: boolean;
  isBestseller?: boolean;
}

export interface Category {
  id: string;
  title: string;
  handle: string;
  description?: string;
  thumbnail?: string;
}

export interface CartItem {
  variantId: string;
  productId: string;
  productTitle: string;
  productHandle: string;
  thumbnail: string;
  size: string;
  color: string;
  unitPriceBDT: number;
  compareAtPriceBDT?: number;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  subtotalBDT: number;
  discountBDT: number;
  deliveryChargeBDT: number;
  totalBDT: number;
  itemCount: number;
}

export type DeliveryZone = "inside-dhaka" | "outside-dhaka";

export interface CustomerAddress {
  name: string;
  phone: string;
  address: string;
  district: string;
  area: string;
  zone: DeliveryZone;
  note?: string;
}

export interface OrderItem {
  productTitle: string;
  variantTitle: string;
  quantity: number;
  unitPriceBDT: number;
  totalBDT: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotalBDT: number;
  deliveryChargeBDT: number;
  discountBDT: number;
  totalBDT: number;
  address: CustomerAddress;
  paymentMethod: "cod";
  status: "pending";
  createdAt: string;
}

export interface Discount {
  code: string;
  percent: number;
  label: string;
}
