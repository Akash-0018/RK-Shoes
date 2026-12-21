import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { OrderStatus } from "@/types/catalog";

export const dynamic = "force-dynamic";

const VALID_ORDER_STATUSES: OrderStatus[] = ["PENDING", "PACKED", "DISPATCHED"];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const orderCode = decodeURIComponent(id).trim();
    const body = (await req.json()) as { status?: OrderStatus };

    if (!body.status || !VALID_ORDER_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const sql = getSql();
    const rows = (await sql`
      UPDATE orders
      SET status = ${body.status}
      WHERE order_code = ${orderCode}
      RETURNING order_code, status
    `) as { order_code: string; status: OrderStatus }[];

    if (rows.length === 0) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      orderCode: rows[0].order_code,
      status: rows[0].status,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update order status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
