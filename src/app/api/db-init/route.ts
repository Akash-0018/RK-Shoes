import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { INITIAL_PRODUCTS } from "@/data/catalog";

export const dynamic = "force-dynamic";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(64) UNIQUE NOT NULL,
    name TEXT NOT NULL,
    brand VARCHAR(32) NOT NULL,
    category VARCHAR(64) NOT NULL,
    pack_size INTEGER NOT NULL DEFAULT 12,
    size_range VARCHAR(32) NOT NULL DEFAULT '6 - 10',
    colors TEXT[] NOT NULL DEFAULT ARRAY['Standard']::TEXT[],
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE'
      CHECK (status IN ('AVAILABLE', 'LOW_STOCK', 'OUT_OF_STOCK')),
    images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
    is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_products_brand ON products (brand)`,
  `CREATE INDEX IF NOT EXISTS idx_products_category ON products (category)`,
  `CREATE INDEX IF NOT EXISTS idx_products_status ON products (status)`,
  `CREATE INDEX IF NOT EXISTS idx_products_created_at ON products (created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_code VARCHAR(32) UNIQUE NOT NULL,
    shop_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone VARCHAR(32) NOT NULL,
    city VARCHAR(100) NOT NULL,
    notes TEXT,
    total_cartons INTEGER NOT NULL,
    total_pairs INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
      CHECK (status IN ('PENDING', 'PACKED', 'DISPATCHED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    sku VARCHAR(64) NOT NULL,
    name TEXT NOT NULL,
    brand VARCHAR(32) NOT NULL,
    selected_color VARCHAR(64) NOT NULL,
    size_quantities JSONB NOT NULL DEFAULT '{}'::jsonb,
    cartons INTEGER NOT NULL DEFAULT 0,
    pack_size INTEGER NOT NULL DEFAULT 1,
    total_pairs INTEGER NOT NULL
  )`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS mrp INTEGER`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_matrix JSONB NOT NULL DEFAULT '{}'::jsonb`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[]`,
  `ALTER TABLE orders ALTER COLUMN total_cartons SET DEFAULT 0`,
  `ALTER TABLE order_items ADD COLUMN IF NOT EXISTS size_quantities JSONB NOT NULL DEFAULT '{}'::jsonb`,
  `ALTER TABLE order_items ALTER COLUMN cartons SET DEFAULT 0`,
  `ALTER TABLE order_items ALTER COLUMN pack_size SET DEFAULT 1`,
  `CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id)`,
  `CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS monthly_order_reports (
    id SERIAL PRIMARY KEY,
    report_month VARCHAR(7) UNIQUE NOT NULL,
    label VARCHAR(40) NOT NULL,
    order_count INTEGER NOT NULL DEFAULT 0,
    total_pairs INTEGER NOT NULL DEFAULT 0,
    pdf_base64 TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_monthly_reports_month ON monthly_order_reports (report_month DESC)`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key VARCHAR(64) PRIMARY KEY,
    value TEXT NOT NULL DEFAULT '',
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS celebration_posters (
    id SERIAL PRIMARY KEY,
    image_url TEXT NOT NULL,
    public_id TEXT NOT NULL,
    title VARCHAR(160) NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
];

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (!process.env.JWT_SECRET || secret !== process.env.JWT_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = getSql();

    for (const stmt of SCHEMA_STATEMENTS) {
      await sql.query(stmt);
    }

    for (const p of INITIAL_PRODUCTS) {
      await sql`
        INSERT INTO products (
          sku, name, brand, category, pack_size, size_range,
          colors, status, images, is_new_arrival, is_best_seller, description
        )
        VALUES (
          ${p.sku}, ${p.name}, ${p.brand}, ${p.category}, ${p.packSize}, ${p.sizeRange},
          ${p.colors}, ${p.status}, ${p.images}, ${Boolean(p.isNewArrival)}, ${Boolean(p.isBestSeller)}, ${p.description}
        )
        ON CONFLICT (sku) DO NOTHING
      `;
    }

    const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM products`;

    const tables = await sql`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;

    const sampleProducts = await sql`
      SELECT id, sku, name, brand, category, pack_size, status, images
      FROM products
      ORDER BY id
      LIMIT 5
    `;

    return NextResponse.json(
      {
        ok: true,
        message: "Neon PostgreSQL schema created and seeded.",
        tables: tables.map((t) => t.table_name),
        totalProducts: count,
        sampleProducts,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown DB error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
