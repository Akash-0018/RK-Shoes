export type BrandName = "Walkaroo" | "VKC" | "Paragon";

export type StockStatus = "AVAILABLE" | "LOW_STOCK" | "OUT_OF_STOCK";

export type CategoryName =
  | "Men's Sandals"
  | "Women's Comfort"
  | "EVA Clogs & Slides"
  | "Sports & Casual"
  | "Daily Hawaii";

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: BrandName;
  category: CategoryName;
  mrp?: number;
  wholesalePrice?: number;
  packSize?: number;
  sizeRange: string;
  colors: string[];
  stockMatrix?: Record<string, Record<string, boolean>>;
  status: StockStatus;
  images: string[];
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  description: string;
}

export interface CartItem {
  product: Product;
  selectedColor: string;
  sizeQuantities: Record<string, number>;
}

export type OrderStatus = "PENDING" | "PACKED" | "DISPATCHED";

export interface OrderItem {
  sku: string;
  name: string;
  brand: BrandName;
  selectedColor: string;
  sizeQuantities: Record<string, number>;
  totalPairs: number;
}

export interface Order {
  id: string;
  shopName: string;
  email: string;
  phone: string;
  city: string;
  notes?: string;
  items: OrderItem[];
  totalPairs: number;
  status: OrderStatus;
  createdAt: string;
}

export interface MonthlyOrderReport {
  reportMonth: string; // e.g. "2026-01"
  label: string;       // e.g. "January 2026"
  orderCount: number;
  totalPairs: number;
  createdAt: string;
}
