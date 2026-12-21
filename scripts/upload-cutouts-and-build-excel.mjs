import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import XLSX from "xlsx";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const DRY_RUN = process.argv.includes("--dry-run");
const INPUT_XLSX = path.resolve(process.cwd(), "docs", "master-products-review.xlsx");
const CUTOUTS_DIR = path.resolve(process.cwd(), "docs", "cutouts_clean");
const OUTPUT_XLSX = path.resolve(process.cwd(), "docs", "master-products-ready.xlsx");
const CACHE_PATH =
  "C:\\Users\\akash.gunasekar\\.gemini\\antigravity-cli\\brain\\fe0b6141-6b50-410a-bb3a-2156778fd266\\scratch\\cloudinary_upload_cache.json";

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;
const FOLDER = "rk-shoes/products";
const MAX_IMAGES_PER_SKU = 4;
const CONCURRENCY = 5;

if (!DRY_RUN && (!CLOUD_NAME || !API_KEY || !API_SECRET)) {
  console.error(
    "Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET in .env"
  );
  process.exit(1);
}

function sanitizePublicId(str) {
  return String(str)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function chunkSuffix(index) {
  if (index === 0) return "";
  const letters = "BCDEFGHIJKLMNOPQRSTUVWXYZ";
  return index - 1 < letters.length ? `-${letters[index - 1]}` : `-P${index + 1}`;
}

function applyCloudinaryTransform(secureUrl) {
  if (!secureUrl || !secureUrl.includes("/upload/")) return secureUrl;
  if (secureUrl.includes("/upload/w_800,f_auto,q_auto/")) return secureUrl;
  return secureUrl.replace("/upload/", "/upload/w_800,f_auto,q_auto/");
}

function loadCache() {
  try {
    if (fs.existsSync(CACHE_PATH)) {
      return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
    }
  } catch {
    // ignore corrupt cache
  }
  return {};
}

function saveCache(cache) {
  try {
    fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), "utf8");
  } catch {
    // non-fatal
  }
}

async function uploadToCloudinary(localFilePath, publicId, attempt = 1) {
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${FOLDER}&overwrite=true&public_id=${publicId}&timestamp=${timestamp}${API_SECRET}`;
  const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

  const buffer = fs.readFileSync(localFilePath);
  const blob = new Blob([buffer], { type: "image/png" });

  const form = new FormData();
  form.append("file", blob, path.basename(localFilePath));
  form.append("api_key", API_KEY);
  form.append("timestamp", String(timestamp));
  form.append("folder", FOLDER);
  form.append("public_id", publicId);
  form.append("overwrite", "true");
  form.append("signature", signature);

  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const res = await fetch(url, { method: "POST", body: form });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 800 * attempt));
      return uploadToCloudinary(localFilePath, publicId, attempt + 1);
    }
    throw new Error(`Cloudinary upload failed (${res.status}) for ${publicId}: ${errText}`);
  }

  const data = await res.json();
  return applyCloudinaryTransform(data.secure_url);
}

async function main() {
  if (!fs.existsSync(INPUT_XLSX)) {
    console.error("Input Excel not found:", INPUT_XLSX);
    process.exit(1);
  }

  const wb = XLSX.readFile(INPUT_XLSX);
  const grouped = XLSX.utils.sheet_to_json(wb.Sheets["Grouped_Products"], { defval: "" });
  const posters = XLSX.utils.sheet_to_json(wb.Sheets["All_379_Posters"], { defval: "" });

  // Map cutout relative path -> parsed color from OCR sheet
  const cutoutToColor = new Map();
  for (const p of posters) {
    if (p.cutoutFolder && p.cutoutFile) {
      const key = `${p.cutoutFolder}/${p.cutoutFile}`.replace(/\\/g, "/");
      if (p.parsedColor) {
        cutoutToColor.set(key, String(p.parsedColor).trim());
      }
    }
  }

  // Split >4 variant SKUs into unique <=4-image chunks with strict SKU dedup
  const usedSkus = new Set();
  const finalItems = [];
  const uploadTasks = [];

  for (const row of grouped) {
    const baseSku = String(row.sku || "").trim().toUpperCase();
    const allCutouts = String(row.cutoutFiles || "")
      .split("|")
      .map((s) => s.trim().replace(/\\/g, "/"))
      .filter(Boolean);

    // Dedupe cutout paths within the same row just in case
    const uniqueCutouts = [...new Set(allCutouts)];
    const chunks = [];
    for (let i = 0; i < uniqueCutouts.length; i += MAX_IMAGES_PER_SKU) {
      chunks.push(uniqueCutouts.slice(i, i + MAX_IMAGES_PER_SKU));
    }
    if (chunks.length === 0) chunks.push([]);

    const parentColors = String(row.colors || "Standard")
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    chunks.forEach((chunkFiles, chunkIdx) => {
      let candidateSku = `${baseSku}${chunkSuffix(chunkIdx)}`;
      let guard = 2;
      while (usedSkus.has(candidateSku)) {
        candidateSku = `${baseSku}-V${guard++}`;
      }
      usedSkus.add(candidateSku);

      // Build per-chunk colors from OCR poster map
      const chunkColorsSet = new Set();
      for (const rel of chunkFiles) {
        const c = cutoutToColor.get(rel);
        if (c) chunkColorsSet.add(c);
      }
      const colorsList =
        chunkColorsSet.size > 0
          ? [...chunkColorsSet]
          : parentColors.length > 0
          ? parentColors
          : ["Standard"];

      const safeSku = sanitizePublicId(candidateSku);
      const imageEntries = chunkFiles.map((rel, imgIdx) => {
        const localPath = path.join(CUTOUTS_DIR, rel);
        if (!fs.existsSync(localPath)) {
          throw new Error(`Missing cutout file for ${candidateSku}: ${localPath}`);
        }
        const publicId = `${safeSku}-${imgIdx + 1}`;
        return { rel, localPath, publicId };
      });

      const mrpNum = Number(row.mrp || 0);
      const baseName = String(row.name || "").trim();
      const finalName =
        chunks.length > 1 ? `${baseName} (Set ${chunkIdx + 1})` : baseName;

      const item = {
        sku: candidateSku,
        name: finalName,
        brand: String(row.brand || "Walkaroo").trim(),
        category: String(row.category || "Men's Sandals").trim(),
        sizeRange: String(row.sizeRange || "6 - 10").trim(),
        mrp: Number.isFinite(mrpNum) && mrpNum > 0 ? Math.round(mrpNum) : "",
        colors: colorsList.join(", "),
        status: String(row.status || "AVAILABLE").trim(),
        images: "", // filled after upload
        isNewArrival: "TRUE",
        description: String(row.description || "").trim(),
        needsReview: String(row.needsReview || "OK").trim(),
        sourceCutouts: imageEntries.map((e) => e.rel).join("|"),
        _imageEntries: imageEntries,
      };
      finalItems.push(item);
      for (const entry of imageEntries) {
        uploadTasks.push(entry);
      }
    });
  }

  console.log(`Prepared ${finalItems.length} unique SKUs (from ${grouped.length} grouped rows).`);
  console.log(`Total cutout PNGs to upload: ${uploadTasks.length} (max ${MAX_IMAGES_PER_SKU}/SKU).`);

  if (DRY_RUN) {
    console.log("DRY RUN — sample split item(s):");
    console.log(
      JSON.stringify(
        finalItems.slice(0, 3).map(({ _imageEntries, ...rest }) => ({
          ...rest,
          publicIds: _imageEntries.map((e) => `${FOLDER}/${e.publicId}`),
        })),
        null,
        2
      )
    );
    return;
  }

  const cache = loadCache();
  let completed = 0;
  let skippedFromCache = 0;
  let uploadedNew = 0;

  let cursor = 0;
  async function worker() {
    while (cursor < uploadTasks.length) {
      const idx = cursor++;
      const task = uploadTasks[idx];
      const cacheKey = `${task.publicId}::${task.rel}`;

      if (cache[cacheKey]) {
        task.url = cache[cacheKey];
        skippedFromCache++;
      } else {
        const url = await uploadToCloudinary(task.localPath, task.publicId);
        task.url = url;
        cache[cacheKey] = url;
        uploadedNew++;
        if (uploadedNew % 20 === 0) {
          saveCache(cache);
        }
      }

      completed++;
      if (completed % 25 === 0 || completed === uploadTasks.length) {
        console.log(
          `Progress: ${completed}/${uploadTasks.length} (new: ${uploadedNew}, cached: ${skippedFromCache})`
        );
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  saveCache(cache);

  // Build final output rows
  const readyRows = finalItems.map(({ _imageEntries, ...rest }) => ({
    ...rest,
    images: _imageEntries.map((e) => e.url).join("|"),
  }));

  // Brand breakdown summary
  const brandCounts = {};
  for (const r of readyRows) {
    brandCounts[r.brand] = (brandCounts[r.brand] || 0) + 1;
  }

  const outWb = XLSX.utils.book_new();
  const mainSheet = XLSX.utils.json_to_sheet(readyRows);
  XLSX.utils.book_append_sheet(outWb, mainSheet, "Products_Ready");

  const summaryRows = [
    { metric: "Source Grouped Rows", value: grouped.length },
    { metric: "Final Unique SKUs (max 4 images/item)", value: readyRows.length },
    { metric: "Total Cutout PNGs Mapped to Cloudinary", value: uploadTasks.length },
    { metric: "Cloudinary Folder", value: FOLDER },
    { metric: "Transform Applied", value: "w_800,f_auto,q_auto" },
    ...Object.entries(brandCounts).map(([b, c]) => ({
      metric: `Brand: ${b}`,
      value: c,
    })),
  ];
  XLSX.utils.book_append_sheet(outWb, XLSX.utils.json_to_sheet(summaryRows), "Summary");

  XLSX.writeFile(outWb, OUTPUT_XLSX);
  console.log(`\nSaved final Master Excel: ${OUTPUT_XLSX}`);
  console.log("Brand breakdown:", brandCounts);
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
