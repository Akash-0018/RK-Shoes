import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { Order, OrderItem, OrderStatus } from "@/types/catalog";

export const dynamic = "force-dynamic";

interface DbOrderRow {
  id: number;
  order_code: string;
  shop_name: string;
  email: string;
  phone: string;
  city: string;
  notes: string | null;
  total_pairs: number;
  status: OrderStatus;
  created_at: string;
}

interface DbOrderItemRow {
  order_id: number;
  sku: string;
  name: string;
  brand: OrderItem["brand"];
  selected_color: string;
  size_quantities: Record<string, number> | null;
  total_pairs: number;
}

export async function GET() {
  try {
    const sql = getSql();

    const orderRows = (await sql`
      SELECT id, order_code, shop_name, email, phone, city, notes, total_pairs, status, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 200
    `) as DbOrderRow[];

    if (orderRows.length === 0) {
      return NextResponse.json({ ok: true, orders: [] });
    }

    const orderIds = orderRows.map((o) => o.id);
    const itemRows = (await sql`
      SELECT order_id, sku, name, brand, selected_color, size_quantities, total_pairs
      FROM order_items
      WHERE order_id = ANY(${orderIds}::int[])
      ORDER BY id ASC
    `) as DbOrderItemRow[];

    const itemsByOrder = new Map<number, OrderItem[]>();
    for (const item of itemRows) {
      if (!itemsByOrder.has(item.order_id)) {
        itemsByOrder.set(item.order_id, []);
      }
      itemsByOrder.get(item.order_id)!.push({
        sku: item.sku,
        name: item.name,
        brand: item.brand,
        selectedColor: item.selected_color,
        sizeQuantities: item.size_quantities || {},
        totalPairs: item.total_pairs,
      });
    }

    const orders: Order[] = orderRows.map((o) => ({
      id: o.order_code,
      shopName: o.shop_name,
      email: o.email,
      phone: o.phone,
      city: o.city,
      notes: o.notes || undefined,
      items: itemsByOrder.get(o.id) || [],
      totalPairs: o.total_pairs,
      status: o.status,
      createdAt: o.created_at,
    }));

    return NextResponse.json(
      { ok: true, orders },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load orders.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
