import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config();

const BASE_URL =
  process.argv[2] ||
  process.env.TEST_BASE_URL ||
  "https://rk-shoes-git-development-akashs-projects-67a5552d.vercel.app";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("ERROR: JWT_SECRET is missing in .env / .env.local");
  process.exit(1);
}

async function run() {
  console.log(`1) Submitting automated test order to ${BASE_URL}/api/orders ...`);

  const payload = {
    shopName: "Automated QA Footwear",
    email: "qa-test@rkshoes.in",
    phone: "+91 90000 12345",
    city: "Chennai",
    items: [
      {
        sku: "WLK-4102",
        name: "Walkaroo Pro-Grip Velcro Sport Sandal",
        brand: "Walkaroo",
        selectedColor: "Black / Crimson",
        sizeQuantities: { "6": 2, "8": 4 },
        totalPairs: 6,
      },
      {
        sku: "VKC-8814",
        name: "VKC Pride Ultra-Light EVA Comfort Clog",
        brand: "VKC",
        selectedColor: "Pure White / Red",
        sizeQuantities: { "7": 3, "9": 3 },
        totalPairs: 6,
      },
    ],
  };

  const postRes = await fetch(`${BASE_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const postData = await postRes.json();
  if (!postRes.ok || !postData.ok || !postData.order?.id) {
    console.error("FAIL: POST /api/orders failed:", postRes.status, postData);
    process.exit(1);
  }

  const orderCode = postData.order.id;
  console.log(`   Created Order: ${orderCode} (totalPairs=${postData.order.totalPairs})`);

  console.log(`2) Querying Neon via GET /api/orders?orderCode=${orderCode} ...`);
  const getRes = await fetch(
    `${BASE_URL}/api/orders?secret=${encodeURIComponent(JWT_SECRET)}&orderCode=${encodeURIComponent(orderCode)}`
  );
  const getData = await getRes.json();

  if (!getRes.ok || !getData.ok || !getData.order) {
    console.error("FAIL: GET /api/orders verification failed:", getRes.status, getData);
    process.exit(1);
  }

  if (getData.order.total_pairs !== 12 || getData.items.length !== 2) {
    console.error("FAIL: Order data mismatch:", getData);
    process.exit(1);
  }

  console.log("PASS: Order persisted & verified in Neon PostgreSQL!");
  console.log(JSON.stringify(getData, null, 2));
}

run().catch((err) => {
  console.error("Test runner error:", err);
  process.exit(1);
});
