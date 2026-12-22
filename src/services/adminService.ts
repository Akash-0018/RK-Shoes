import {
  MonthlyOrderReport,
  Order,
  OrderStatus,
  Product,
  StockStatus,
} from "@/types/catalog";

export interface CreateProductInput {
  sku: string;
  name: string;
  brand: Product["brand"];
  category: Product["category"];
  mrp?: number;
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

export type UpdateProductInput = Partial<CreateProductInput>;

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const res = await fetch("/api/admin/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    product?: Product;
    error?: string;
  };

  if (!res.ok || !data.product) {
    throw new Error(data.error || "Failed to create product.");
  }

  return data.product;
}

export async function updateProduct(
  id: string,
  input: UpdateProductInput
): Promise<Product> {
  const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    product?: Product;
    error?: string;
  };

  if (!res.ok || !data.product) {
    throw new Error(data.error || "Failed to update product.");
  }

  return data.product;
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
  };

  if (!res.ok) {
    throw new Error(data.error || "Failed to delete product.");
  }
}

export async function bulkUpsertProducts(
  products: CreateProductInput[]
): Promise<{ upsertedCount: number; skipped: string[] }> {
  const BATCH_SIZE = 100;
  let totalUpserted = 0;
  const allSkipped: string[] = [];

  for (let i = 0; i < products.length; i += BATCH_SIZE) {
    const chunk = products.slice(i, i + BATCH_SIZE);
    const res = await fetch("/api/admin/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ products: chunk }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      upsertedCount?: number;
      skipped?: string[];
      error?: string;
    };

    if (!res.ok) {
      throw new Error(data.error || "Bulk product import failed.");
    }

    totalUpserted += data.upsertedCount || 0;
    if (Array.isArray(data.skipped)) {
      allSkipped.push(...data.skipped);
    }
  }

  return { upsertedCount: totalUpserted, skipped: allSkipped };
}

export async function fetchAdminOrders(): Promise<{
  orders: Order[];
  latestReport: MonthlyOrderReport | null;
}> {
  const res = await fetch("/api/admin/orders", { cache: "no-store" });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    orders?: Order[];
    latestReport?: MonthlyOrderReport | null;
    error?: string;
  };

  if (!res.ok || !Array.isArray(data.orders)) {
    throw new Error(data.error || "Failed to load orders.");
  }

  return {
    orders: data.orders,
    latestReport: data.latestReport || null,
  };
}

export async function updateAdminOrderStatus(
  orderCode: string,
  status: OrderStatus
): Promise<void> {
  const res = await fetch(
    `/api/admin/orders/${encodeURIComponent(orderCode)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }
  );

  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Failed to update order status.");
  }
}
