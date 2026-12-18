import { ProductsApiResponse } from "@/lib/products";

export interface FetchProductsParams {
  brand?: string;
  category?: string;
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export async function fetchProducts(
  params: FetchProductsParams = {}
): Promise<ProductsApiResponse> {
  const searchParams = new URLSearchParams();
  if (params.brand && params.brand !== "All") {
    searchParams.set("brand", params.brand);
  }
  if (params.category && params.category !== "All") {
    searchParams.set("category", params.category);
  }
  if (params.status && params.status !== "All") {
    searchParams.set("status", params.status);
  }
  if (params.q && params.q.trim()) {
    searchParams.set("q", params.q.trim());
  }
  if (params.page) {
    searchParams.set("page", String(params.page));
  }
  if (params.limit) {
    searchParams.set("limit", String(params.limit));
  }

  const qs = searchParams.toString();
  const res = await fetch(`/api/products${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to load catalog products");
  }

  return (await res.json()) as ProductsApiResponse;
}
