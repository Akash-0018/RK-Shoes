"use client";

import React, { useEffect, useMemo, useState } from "react";
import { X, Plus, Minus, ShoppingBag, Check } from "lucide-react";
import { Product } from "@/types/catalog";
import { useStore } from "@/context/StoreContext";
import { parseSizeList, sumSizeQuantities } from "@/lib/sizes";
import ProductImageCarousel from "./ProductImageCarousel";

const BRAND_GRADIENTS: Record<string, string> = {
  Walkaroo: "bg-gradient-to-br from-sky-100/85 via-white to-rose-50/70",
  Paragon: "bg-gradient-to-br from-amber-100/75 via-white to-orange-100/60",
  VKC: "bg-gradient-to-br from-zinc-100 via-white to-rose-100/75",
};

interface ProductQuickViewProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductQuickView({
  product,
  onClose,
}: ProductQuickViewProps) {
  const { addToCart } = useStore();
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [colorImageKey, setColorImageKey] = useState(0);
  const [sizeQuantities, setSizeQuantities] = useState<Record<string, number>>(
    {}
  );

  const sizes = useMemo(
    () => (product ? parseSizeList(product.sizeRange) : []),
    [product]
  );

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0] || "");
      setSizeQuantities({});
    }
  }, [product]);

  if (!product) return null;

  const activeColor = selectedColor || product.colors[0];
  const isOut = product.status === "OUT_OF_STOCK";
  const totalPairs = sumSizeQuantities(sizeQuantities);

  const setSizeQty = (size: string, qty: number) => {
    const safeQty = Math.max(0, Math.floor(qty));
    setSizeQuantities((prev) => ({ ...prev, [size]: safeQty }));
  };

  const toggleSizeCircle = (size: string) => {
    const current = sizeQuantities[size] || 0;
    setSizeQty(size, current > 0 ? 0 : 1);
  };

  const handleAdd = () => {
    if (isOut || totalPairs <= 0) return;
    addToCart(product, activeColor, sizeQuantities);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-zinc-200 grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/95 border border-zinc-200 text-zinc-600 hover:text-brand-ink"
          aria-label="Close quick view"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image */}
        <div
          className={`p-6 sm:p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-zinc-100 ${
            BRAND_GRADIENTS[product.brand] ||
            "bg-gradient-to-br from-zinc-100 via-white to-zinc-50"
          }`}
        >
          <div className="w-full max-w-[220px] sm:max-w-[260px] aspect-square group">
            <ProductImageCarousel
              images={product.images}
              alt={product.name}
              isMuted={isOut}
              activeIndex={Math.max(0, product.colors.indexOf(activeColor))}
              interactionKey={colorImageKey}
            />
          </div>
        </div>

        {/* Details & Size Circles */}
        <div className="p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-red-light text-brand-red">
                {product.brand}
              </span>
              <span className="text-xs font-semibold text-zinc-500">
                SKU: {product.sku}
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-brand-ink leading-snug">
              {product.name}
            </h3>

            {typeof product.mrp === "number" && product.mrp > 0 && (
              <p className="text-base font-extrabold text-brand-red">
                MRP ₹{product.mrp}
              </p>
            )}

            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              {product.description}
            </p>

            {/* Color Selector */}
            <div className="space-y-1.5 pt-1">
              <span className="block text-xs font-bold text-brand-ink">
                Select Colorway
              </span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const selected = activeColor === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c);
                        setColorImageKey((k) => k + 1);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        selected
                          ? "border-brand-red bg-brand-red-light text-brand-red"
                          : "border-zinc-200 text-zinc-700 hover:border-zinc-300"
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Per-Size Circle & Pair Quantity Picker */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-ink">
                  Select Sizes &amp; Pairs ({product.sizeRange})
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {sizes.map((size) => {
                  const sizeAvail =
                    !isOut &&
                    product.stockMatrix?.[activeColor]?.[size] !== false;
                  const qty = sizeAvail ? sizeQuantities[size] || 0 : 0;
                  const isActive = qty > 0;
                  return (
                    <div
                      key={size}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-colors ${
                        !sizeAvail
                          ? "border-zinc-200 bg-zinc-100/70 opacity-60"
                          : isActive
                          ? "border-brand-red bg-brand-red-light/40"
                          : "border-zinc-200 bg-zinc-50/70"
                      }`}
                    >
                      {/* Size Circle */}
                      <button
                        type="button"
                        disabled={!sizeAvail}
                        onClick={() => toggleSizeCircle(size)}
                        className={`w-10 h-10 rounded-full text-xs font-extrabold flex items-center justify-center border transition-all ${
                          !sizeAvail
                            ? "bg-zinc-200 text-zinc-400 border-zinc-300 line-through cursor-not-allowed"
                            : isActive
                            ? "bg-brand-red text-white border-brand-red shadow-sm"
                            : "bg-white text-brand-ink border-zinc-300 hover:border-brand-red"
                        }`}
                        title={
                          sizeAvail
                            ? `Toggle Size ${size}`
                            : `Size ${size} Out of Stock`
                        }
                      >
                        {size}
                      </button>

                      {/* Pairs Input Stepper */}
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={!sizeAvail || qty === 0}
                          onClick={() => setSizeQty(size, qty - 1)}
                          className="w-5 h-6 rounded flex items-center justify-center text-zinc-600 hover:bg-zinc-200 disabled:opacity-30"
                          aria-label={`Decrease pairs for size ${size}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          disabled={!sizeAvail}
                          value={qty}
                          onChange={(e) =>
                            setSizeQty(size, Number(e.target.value) || 0)
                          }
                          className="w-8 text-center text-xs font-bold bg-white border border-zinc-200 rounded py-0.5 focus:outline-none focus:border-brand-red disabled:text-zinc-400"
                          aria-label={`Pairs for size ${size}`}
                        />
                        <button
                          type="button"
                          disabled={!sizeAvail}
                          onClick={() => setSizeQty(size, qty + 1)}
                          className="w-5 h-6 rounded flex items-center justify-center text-zinc-600 hover:bg-zinc-200 disabled:opacity-30"
                          aria-label={`Increase pairs for size ${size}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Total & Add to Cart */}
          <div className="pt-4 border-t border-zinc-200 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-zinc-600">
                Total Selected
              </span>
              <span className="text-base font-extrabold text-brand-ink">
                {totalPairs} pair{totalPairs === 1 ? "" : "s"}
              </span>
            </div>

            <button
              type="button"
              disabled={isOut || totalPairs <= 0}
              onClick={handleAdd}
              className={`w-full py-3 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                isOut || totalPairs <= 0
                  ? "bg-zinc-200 text-zinc-500 cursor-not-allowed"
                  : "bg-brand-red hover:bg-brand-red-dark text-white shadow-sm"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              {isOut
                ? "Currently Out of Stock"
                : totalPairs <= 0
                ? "Select Sizes & Pairs Above"
                : `Add ${totalPairs} Pair${totalPairs === 1 ? "" : "s"} to Cart`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
