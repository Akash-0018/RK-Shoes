"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  PlusCircle,
  Upload,
  FileSpreadsheet,
  Download,
  ImagePlus,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  BrandName,
  CategoryName,
  Product,
  StockStatus,
} from "@/types/catalog";

const BRAND_OPTIONS: BrandName[] = ["Walkaroo", "VKC", "Paragon"];
const CATEGORY_OPTIONS: CategoryName[] = [
  "Men's Sandals",
  "Women's Comfort",
  "EVA Clogs & Slides",
  "Sports & Casual",
  "Daily Hawaii",
];

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function normalizeBrand(val: unknown): BrandName {
  const s = String(val || "").trim().toLowerCase();
  if (s.includes("vkc")) return "VKC";
  if (s.includes("paragon")) return "Paragon";
  return "Walkaroo";
}

function normalizeCategory(val: unknown): CategoryName {
  const s = String(val || "").trim().toLowerCase();
  if (s.includes("women") || s.includes("ladies")) return "Women's Comfort";
  if (s.includes("clog") || s.includes("eva") || s.includes("slide"))
    return "EVA Clogs & Slides";
  if (s.includes("sport") || s.includes("casual") || s.includes("shoe"))
    return "Sports & Casual";
  if (s.includes("hawaii") || s.includes("flip")) return "Daily Hawaii";
  return "Men's Sandals";
}

function normalizeStatus(val: unknown): StockStatus {
  const s = String(val || "").trim().toUpperCase();
  if (s.includes("LOW")) return "LOW_STOCK";
  if (s.includes("OUT")) return "OUT_OF_STOCK";
  return "AVAILABLE";
}

export default function AdminProductUpload() {
  const { addProduct, bulkAddProducts } = useStore();
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Single Product State
  const [brand, setBrand] = useState<BrandName>("Walkaroo");
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CategoryName>("Men's Sandals");
  const [packSize, setPackSize] = useState(12);
  const [sizeRange, setSizeRange] = useState("6 - 10");
  const [colorsInput, setColorsInput] = useState("Black / Red");
  const [status, setStatus] = useState<StockStatus>("AVAILABLE");
  const [description, setDescription] = useState("");
  const [imageUrlsInput, setImageUrlsInput] = useState("");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  // Bulk Upload State
  const [localImageMap, setLocalImageMap] = useState<Record<string, string>>(
    {}
  );
  const [parsedPreview, setParsedPreview] = useState<Omit<Product, "id">[]>(
    []
  );
  const [fileName, setFileName] = useState("");

  const handleSingleImagesUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const dataUrls = await Promise.all(files.map(readFileAsDataURL));
    setUploadedImages((prev) => [...prev, ...dataUrls]);
    e.target.value = "";
  };

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const urlList = imageUrlsInput
      .split(/[\n,|]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const combinedImages = [...uploadedImages, ...urlList];
    if (combinedImages.length === 0) {
      combinedImages.push("/images/prod-sandal.jpg");
    }

    const colors = colorsInput
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const created = addProduct({
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      brand,
      category,
      packSize: Number(packSize) || 12,
      sizeRange: sizeRange.trim() || "6 - 10",
      colors: colors.length > 0 ? colors : ["Standard"],
      status,
      images: combinedImages,
      isNewArrival: true,
      description:
        description.trim() || `${brand} ${name.trim()} wholesale carton.`,
    });

    setSuccessMsg(
      `Added "${created.name}" (${created.sku}) with ${created.images.length} image(s).`
    );
    setSku("");
    setName("");
    setDescription("");
    setImageUrlsInput("");
    setUploadedImages([]);
  };

  const handleBulkLocalImages = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const nextMap: Record<string, string> = { ...localImageMap };
    for (const f of files) {
      nextMap[f.name.toLowerCase()] = await readFileAsDataURL(f);
    }
    setLocalImageMap(nextMap);
    e.target.value = "";
  };

  const handleExcelOrCsvFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setSuccessMsg("");
    setFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      const firstSheet = wb.SheetNames[0];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        wb.Sheets[firstSheet]
      );

      if (rows.length === 0) {
        setErrorMsg("The uploaded sheet has no data rows.");
        setParsedPreview([]);
        return;
      }

      const mapped: Omit<Product, "id">[] = rows
        .filter((r) => r.sku || r.SKU || r.name || r.Name)
        .map((r, idx) => {
          const rawImages = String(r.images || r.Images || r.image || "")
            .split(/[|,]/)
            .map((s) => s.trim())
            .filter(Boolean);

          const resolvedImages = rawImages.map((imgRef) => {
            const key = imgRef.toLowerCase();
            return localImageMap[key] || imgRef;
          });

          if (resolvedImages.length === 0) {
            resolvedImages.push("/images/prod-sandal.jpg");
          }

          const rawColors = String(r.colors || r.Colors || "Standard")
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean);

          return {
            sku: String(r.sku || r.SKU || `SKU-${idx + 1}`).trim().toUpperCase(),
            name: String(r.name || r.Name || "Footwear Item").trim(),
            brand: normalizeBrand(r.brand || r.Brand),
            category: normalizeCategory(r.category || r.Category),
            packSize: Number(r.packSize || r.PackSize || 12) || 12,
            sizeRange: String(r.sizeRange || r.SizeRange || "6 - 10").trim(),
            colors: rawColors.length > 0 ? rawColors : ["Standard"],
            status: normalizeStatus(r.status || r.Status),
            images: resolvedImages,
            isNewArrival: true,
            description: String(
              r.description || r.Description || "Wholesale footwear carton."
            ).trim(),
          };
        });

      setParsedPreview(mapped);
    } catch {
      setErrorMsg(
        "Could not parse file. Please upload a valid .xlsx, .xls, or .csv file."
      );
      setParsedPreview([]);
    }
    e.target.value = "";
  };

  const confirmBulkImport = () => {
    if (parsedPreview.length === 0) return;
    const count = bulkAddProducts(parsedPreview);
    setSuccessMsg(
      `Imported ${count} products from "${fileName}" into the live catalog.`
    );
    setParsedPreview([]);
    setFileName("");
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-6 space-y-5">
      {/* Header & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
        <div>
          <h2 className="text-lg font-extrabold text-brand-ink">
            Add Products to Catalog
          </h2>
          <p className="text-xs text-zinc-500">
            Add a single item with multiple photos or bulk import via Excel /
            CSV.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-xl w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setMode("single");
              setSuccessMsg("");
              setErrorMsg("");
            }}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
              mode === "single"
                ? "bg-brand-red text-white shadow-sm"
                : "text-zinc-600 hover:bg-white"
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Single Product
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("bulk");
              setSuccessMsg("");
              setErrorMsg("");
            }}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
              mode === "bulk"
                ? "bg-brand-red text-white shadow-sm"
                : "text-zinc-600 hover:bg-white"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel / CSV Bulk
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-brand-red-light border border-red-200 text-brand-red text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Mode 1: Single Product Form */}
      {mode === "single" && (
        <form onSubmit={handleSingleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1">
                Brand *
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as BrandName)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:border-brand-red"
              >
                {BRAND_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1">
                SKU Code *
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. WLK-7701"
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1">
                Stock Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StockStatus)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:border-brand-red"
              >
                <option value="AVAILABLE">Available</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Walkaroo Aero-Grip Sport Sandal"
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryName)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:border-brand-red"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1">
                Pack Size (Pairs/Carton) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={packSize}
                onChange={(e) => setPackSize(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1">
                Size Range
              </label>
              <input
                type="text"
                value={sizeRange}
                onChange={(e) => setSizeRange(e.target.value)}
                placeholder="6 - 10"
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1">
                Colors (comma-separated)
              </label>
              <input
                type="text"
                value={colorsInput}
                onChange={(e) => setColorsInput(e.target.value)}
                placeholder="Black / Red, Navy / Grey"
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
              />
            </div>
          </div>

          {/* Multi-Image Upload */}
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-brand-ink">
                Product Images (Multiple Supported)
              </span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-zinc-300 hover:border-brand-red text-xs font-bold text-brand-ink cursor-pointer w-fit">
                <ImagePlus className="w-3.5 h-3.5 text-brand-red" />
                Upload Photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleSingleImagesUpload}
                  className="hidden"
                />
              </label>
            </div>

            {uploadedImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {uploadedImages.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative w-16 h-16 rounded-lg border border-zinc-200 bg-white p-1"
                  >
                    <img
                      src={src}
                      alt={`Upload ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setUploadedImages((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-brand-ink text-white flex items-center justify-center"
                      aria-label="Remove image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input
              type="text"
              value={imageUrlsInput}
              onChange={(e) => setImageUrlsInput(e.target.value)}
              placeholder="Or paste image URLs separated by | or comma (e.g. /images/prod-sandal.jpg|/images/prod-clog.jpg)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 bg-white focus:outline-none focus:border-brand-red"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-ink mb-1">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short details about sole, material, or strap..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-brand-red hover:bg-brand-red-dark text-white text-sm font-bold shadow-sm transition-colors"
          >
            Add Product to Catalog
          </button>
        </form>
      )}

      {/* Mode 2: Bulk Excel / CSV Upload */}
      {mode === "bulk" && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-zinc-600 space-y-1">
              <p className="font-bold text-brand-ink">
                Step 1: Download &amp; Test with Our Sample Excel File
              </p>
              <p>
                Includes 4 multi-image SKUs using{" "}
                <code className="font-semibold">|</code> separated image paths
                in the <code className="font-semibold">images</code> column.
              </p>
            </div>
            <a
              href="/samples/rk-shoes-bulk-sample.xlsx"
              download="rk-shoes-bulk-sample.xlsx"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-zinc-300 hover:border-brand-ink text-brand-ink text-xs font-bold shrink-0"
            >
              <Download className="w-4 h-4 text-brand-red" />
              Download Sample Excel (.xlsx)
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Optional Local Images */}
            <label className="p-4 rounded-xl border border-dashed border-zinc-300 hover:border-brand-red bg-white cursor-pointer flex flex-col items-center justify-center text-center gap-2">
              <ImagePlus className="w-6 h-6 text-zinc-400" />
              <span className="text-xs font-bold text-brand-ink">
                Optional: Attach Local Image Files
              </span>
              <span className="text-[11px] text-zinc-500">
                If your Excel uses filenames (e.g. shoe1.jpg), select them here
                first ({Object.keys(localImageMap).length} attached)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleBulkLocalImages}
                className="hidden"
              />
            </label>

            {/* Upload Sheet */}
            <label className="p-4 rounded-xl border-2 border-dashed border-red-200 hover:border-brand-red bg-brand-red-light/30 cursor-pointer flex flex-col items-center justify-center text-center gap-2">
              <Upload className="w-6 h-6 text-brand-red" />
              <span className="text-xs font-bold text-brand-ink">
                Step 2: Upload Excel (.xlsx / .xls) or CSV
              </span>
              <span className="text-[11px] text-zinc-500">
                {fileName ? `Loaded: ${fileName}` : "Click to choose file"}
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleExcelOrCsvFile}
                className="hidden"
              />
            </label>
          </div>

          {/* Preview & Confirm */}
          {parsedPreview.length > 0 && (
            <div className="p-4 rounded-xl border border-zinc-200 bg-white space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-sm font-bold text-brand-ink">
                  Preview: {parsedPreview.length} products ready to import
                </p>
                <button
                  type="button"
                  onClick={confirmBulkImport}
                  className="px-5 py-2 rounded-xl bg-brand-red hover:bg-brand-red-dark text-white text-xs font-bold shadow-sm"
                >
                  Confirm &amp; Import All ({parsedPreview.length})
                </button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {parsedPreview.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-zinc-50 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        className="w-9 h-9 rounded object-contain bg-white border border-zinc-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-brand-ink truncate">
                          {item.brand} • {item.sku} — {item.name}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {item.images.length} image(s) • {item.packSize}{" "}
                          pairs/ctn • {item.status}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
