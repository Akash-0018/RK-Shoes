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
  packSize: number; // pairs per carton/set
  sizeRange: string;
  colors: string[];
  status: StockStatus;
  images: string[];
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  description: string;
}

export interface CartItem {
  product: Product;
  cartons: number; // number of cartons/sets
  selectedColor: string;
}

export type OrderStatus = "PENDING" | "PACKED" | "DISPATCHED";

export interface OrderItem {
  sku: string;
  name: string;
  brand: BrandName;
  selectedColor: string;
  cartons: number;
  packSize: number;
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
  totalCartons: number;
  totalPairs: number;
  status: OrderStatus;
  createdAt: string;
}
