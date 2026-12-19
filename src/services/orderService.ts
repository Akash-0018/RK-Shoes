import { Order, OrderItem } from "@/types/catalog";

export interface SubmitOrderPayload {
  shopName: string;
  email: string;
  phone: string;
  city: string;
  notes?: string;
  items: OrderItem[];
}

export async function submitOrder(payload: SubmitOrderPayload): Promise<Order> {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    order?: Order;
    error?: string;
  };

  if (!res.ok || !data.order) {
    throw new Error(data.error || "Failed to submit order to dispatch.");
  }

  return data.order;
}
