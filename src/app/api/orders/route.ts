import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { sendOrderEmails } from "@/lib/mailer";
import { Order, OrderItem } from "@/types/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (!process.env.JWT_SECRET || secret !== process.env.JWT_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = getSql();
    const orderCode = (req.nextUrl.searchParams.get("orderCode") || "").trim();

    if (orderCode) {
      const orders = (await sql`
        SELECT id, order_code, shop_name, email, phone, city, total_pairs, status, created_at
        FROM orders
        WHERE order_code = ${orderCode}
        LIMIT 1
      `) as Record<string, unknown>[];

      if (orders.length === 0) {
        return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
      }

      const items = await sql`
        SELECT sku, name, brand, selected_color, size_quantities, total_pairs
        FROM order_items
        WHERE order_id = ${Number(orders[0].id)}
        ORDER BY id ASC
      `;

      return NextResponse.json({ ok: true, order: orders[0], items });
    }

    const recentOrders = await sql`
      SELECT id, order_code, shop_name, email, phone, city, total_pairs, status, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 10
    `;

    return NextResponse.json({ ok: true, orders: recentOrders });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

interface CreateOrderBody {
  shopName?: string;
  email?: string;
  phone?: string;
  city?: string;
  notes?: string;
  items?: OrderItem[];
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CreateOrderBody;

    const shopName = (body.shopName || "").trim();
    const email = (body.email || "").trim();
    const phone = (body.phone || "").trim();
    const city = (body.city || "").trim();
    const notes = (body.notes || "").trim() || null;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!shopName || !email || !phone || !city) {
      return NextResponse.json(
        { error: "Shop name, email, mobile number, and city are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    const validItems = rawItems.filter(
      (item) => item && item.sku && item.name && item.totalPairs > 0
    );

    if (validItems.length === 0) {
      return NextResponse.json(
        { error: "At least one item with valid pair quantities is required." },
        { status: 400 }
      );
    }

    const totalPairs = validItems.reduce((sum, i) => sum + i.totalPairs, 0);
    const orderCode = `RK-${Math.floor(100000 + Math.random() * 900000)}`;

    const sql = getSql();

    // Ensure size_quantities column exists even if db-init wasn't re-run
    await sql`
      ALTER TABLE order_items
      ADD COLUMN IF NOT EXISTS size_quantities JSONB NOT NULL DEFAULT '{}'::jsonb
    `;

    const [insertedOrder] = (await sql`
      INSERT INTO orders (
        order_code, shop_name, email, phone, city, notes, total_cartons, total_pairs, status
      )
      VALUES (
        ${orderCode}, ${shopName}, ${email}, ${phone}, ${city}, ${notes}, ${0}, ${totalPairs}, 'PENDING'
      )
      RETURNING id, order_code, shop_name, email, phone, city, notes, total_pairs, status, created_at
    `) as {
      id: number;
      order_code: string;
      shop_name: string;
      email: string;
      phone: string;
      city: string;
      notes: string | null;
      total_pairs: number;
      status: "PENDING" | "PACKED" | "DISPATCHED";
      created_at: string;
    }[];

    for (const item of validItems) {
      await sql`
        INSERT INTO order_items (
          order_id, sku, name, brand, selected_color, size_quantities, cartons, pack_size, total_pairs
        )
        VALUES (
          ${insertedOrder.id},
          ${item.sku},
          ${item.name},
          ${item.brand},
          ${item.selectedColor},
          ${JSON.stringify(item.sizeQuantities)}::jsonb,
          ${0},
          ${1},
          ${item.totalPairs}
        )
      `;
    }

    const order: Order = {
      id: insertedOrder.order_code,
      shopName: insertedOrder.shop_name,
      email: insertedOrder.email,
      phone: insertedOrder.phone,
      city: insertedOrder.city,
      notes: insertedOrder.notes || undefined,
      items: validItems,
      totalPairs: insertedOrder.total_pairs,
      status: insertedOrder.status,
      createdAt: insertedOrder.created_at,
    };

    let emailSent = false;
    try {
      emailSent = await sendOrderEmails(order);
    } catch (mailErr) {
      console.error("Order email delivery failed:", mailErr);
    }

    return NextResponse.json({ ok: true, order, emailSent }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to submit order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
