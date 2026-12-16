import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("ERROR: DATABASE_URL is missing in .env.local or environment.");
  process.exit(1);
}

const sql = neon(databaseUrl);

const SEED_PRODUCTS = [
  {
    sku: "WLK-4102",
    name: "Walkaroo Pro-Grip Velcro Sport Sandal",
    brand: "Walkaroo",
    category: "Men's Sandals",
    pack_size: 12,
    size_range: "6 - 10",
    colors: ["Black / Crimson", "Navy / Slate"],
    status: "AVAILABLE",
    images: ["/images/prod-sandal.jpg", "/images/prod-clog.jpg"],
    is_new_arrival: false,
    is_best_seller: true,
    description:
      "High-traction TPR outsole with cushioned EVA footbed and quick-dry dual Velcro straps. High-velocity retail mover.",
  },
  {
    sku: "VKC-8814",
    name: "VKC Pride Ultra-Light EVA Comfort Clog",
    brand: "VKC",
    category: "EVA Clogs & Slides",
    pack_size: 12,
    size_range: "6 - 10",
    colors: ["Pure White / Red", "Charcoal / Red"],
    status: "AVAILABLE",
    images: [
      "/images/prod-clog.jpg",
      "/images/prod-sandal.jpg",
      "/images/prod-sneaker.jpg",
    ],
    is_new_arrival: true,
    is_best_seller: true,
    description:
      "Waterproof single-mold EVA clog with ventilated upper and pivoting heel strap for all-weather daily wear.",
  },
  {
    sku: "PRG-2205",
    name: "Paragon Max-Walk Breathable Mesh Sneaker",
    brand: "Paragon",
    category: "Sports & Casual",
    pack_size: 8,
    size_range: "6 - 10",
    colors: ["White / Crimson", "Black / White"],
    status: "AVAILABLE",
    images: ["/images/prod-sneaker.jpg", "/images/prod-clog.jpg"],
    is_new_arrival: true,
    is_best_seller: false,
    description:
      "Engineered knit mesh upper with memory-foam insole and shock-absorbing Phylon sole for daily walking and gym use.",
  },
  {
    sku: "VKC-3109",
    name: "VKC Debonair Ladies Comfort Wedge",
    brand: "VKC",
    category: "Women's Comfort",
    pack_size: 12,
    size_range: "4 - 8",
    colors: ["Maroon / Beige", "Black / Tan"],
    status: "AVAILABLE",
    images: ["/images/prod-ladies.jpg", "/images/prod-flipflop.jpg"],
    is_new_arrival: false,
    is_best_seller: true,
    description:
      "Soft PU cushioned arch support with anti-skid sole, tailored for everyday office and festive comfort.",
  },
  {
    sku: "PRG-1018",
    name: "Paragon Classic Solea Daily Hawaii",
    brand: "Paragon",
    category: "Daily Hawaii",
    pack_size: 24,
    size_range: "6 - 10",
    colors: ["Red / Black", "Navy / Sky"],
    status: "AVAILABLE",
    images: ["/images/prod-flipflop.jpg", "/images/prod-sandal.jpg"],
    is_new_arrival: false,
    is_best_seller: true,
    description:
      "Heavy-duty natural rubber compound strap and textured non-slip footbed. Essential year-round wholesale staple.",
  },
  {
    sku: "WLK-5520",
    name: "Walkaroo Aero-Stride Slip-On Runner",
    brand: "Walkaroo",
    category: "Sports & Casual",
    pack_size: 8,
    size_range: "6 - 10",
    colors: ["White / Red", "Grey / Red"],
    status: "LOW_STOCK",
    images: ["/images/prod-sneaker.jpg", "/images/prod-sandal.jpg"],
    is_new_arrival: true,
    is_best_seller: false,
    description:
      "Featherweight slip-on sneaker with elastic collar and high-rebound EVA midsole.",
  },
  {
    sku: "WLK-2090",
    name: "Walkaroo Ortho-Soft Ladies Slide",
    brand: "Walkaroo",
    category: "Women's Comfort",
    pack_size: 12,
    size_range: "4 - 8",
    colors: ["Crimson / Cream", "Wine / Gold"],
    status: "AVAILABLE",
    images: ["/images/prod-ladies.jpg"],
    is_new_arrival: false,
    is_best_seller: false,
    description:
      "Doctor-sole inspired soft footbed designed for heel relief and long standing hours.",
  },
  {
    sku: "PRG-7741",
    name: "Paragon Stimulus Outdoor Trek Sandal",
    brand: "Paragon",
    category: "Men's Sandals",
    pack_size: 12,
    size_range: "6 - 10",
    colors: ["Black / Red", "Olive / Black"],
    status: "LOW_STOCK",
    images: ["/images/prod-sandal.jpg"],
    is_new_arrival: false,
    is_best_seller: false,
    description:
      "Rugged multi-directional lug sole with reinforced heel lock for rough terrain and monsoon durability.",
  },
  {
    sku: "VKC-6402",
    name: "VKC Lite Cloud-Foam Pool Slide",
    brand: "VKC",
    category: "EVA Clogs & Slides",
    pack_size: 18,
    size_range: "6 - 10",
    colors: ["White / Red", "Black / Red"],
    status: "AVAILABLE",
    images: ["/images/prod-clog.jpg", "/images/prod-flipflop.jpg"],
    is_new_arrival: true,
    is_best_seller: false,
    description:
      "Thick-cushion molded EVA slide with contoured toe bar and quick-drainage channels.",
  },
  {
    sku: "WLK-1180",
    name: "Walkaroo Dura-Grip Rubber Flip-Flop",
    brand: "Walkaroo",
    category: "Daily Hawaii",
    pack_size: 24,
    size_range: "6 - 10",
    colors: ["Black / Crimson", "Slate / Red"],
    status: "OUT_OF_STOCK",
    images: ["/images/prod-flipflop.jpg"],
    is_new_arrival: false,
    is_best_seller: false,
    description:
      "Dual-density EVA & rubber blend flip-flop with embossed footbed. Next factory lot arriving Friday.",
  },
  {
    sku: "PRG-4490",
    name: "Paragon Vertigo Ladies Festive Wedge",
    brand: "Paragon",
    category: "Women's Comfort",
    pack_size: 12,
    size_range: "4 - 8",
    colors: ["Maroon / Beige", "Rose / Ivory"],
    status: "OUT_OF_STOCK",
    images: ["/images/prod-ladies.jpg"],
    is_new_arrival: false,
    is_best_seller: false,
    description:
      "Textured synthetic upper with sculpted low wedge heel for retail festive season demand.",
  },
  {
    sku: "VKC-9021",
    name: "VKC Pride Cross-Strap Men's Sandal",
    brand: "VKC",
    category: "Men's Sandals",
    pack_size: 12,
    size_range: "6 - 10",
    colors: ["Black / Red", "Brown / Tan"],
    status: "AVAILABLE",
    images: ["/images/prod-sandal.jpg"],
    is_new_arrival: false,
    is_best_seller: false,
    description:
      "Classic PU upper with stitched welt finish and flexible PVC outsole for everyday retail demand.",
  },
];

async function run() {
  const schemaPath = path.join(process.cwd(), "src", "db", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  // Execute each SQL statement cleanly
  const statements = schemaSql
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  console.log(`Applying ${statements.length} schema statements...`);
  for (const stmt of statements) {
    await sql.query(stmt);
  }
  console.log("Schema tables & indexes verified.");

  // Seed products idempotently
  for (const p of SEED_PRODUCTS) {
    await sql`
      INSERT INTO products (
        sku, name, brand, category, pack_size, size_range,
        colors, status, images, is_new_arrival, is_best_seller, description
      )
      VALUES (
        ${p.sku}, ${p.name}, ${p.brand}, ${p.category}, ${p.pack_size}, ${p.size_range},
        ${p.colors}, ${p.status}, ${p.images}, ${p.is_new_arrival}, ${p.is_best_seller}, ${p.description}
      )
      ON CONFLICT (sku) DO NOTHING
    `;
  }

  const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM products`;
  console.log(`Products table ready. Total SKUs in DB: ${count}`);
}

run().catch((err) => {
  console.error("DB init failed:", err);
  process.exit(1);
});
