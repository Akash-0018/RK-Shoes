"use client";

import React, { useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { Product } from "@/types/catalog";
import { useStore } from "@/context/StoreContext";
import { parseSizeList, sumSizeQuantities } from "@/lib/sizes";

interface InlineProductOrderProps {
  product: Product;
  isOut: boolean;
}

export default function InlineProductOrder({
  product,
  isOut,
}: InlineProductOrderProps) {
  const { addMultiColorToCart } = useStore();
  const sizes = useMemo(() => parseSizeList(product.sizeRange), [product.sizeRange]);

  const [activeColor, setActiveColor] = useState<string>(
    product.colors[0] || "Standard"
  );
  const [colorSizeMap, setColorSizeMap] = useState<
    Record<string, Record<string, number>>
  >({});
  const [justAdded, setJustAdded] = useState(false);

  const activeSizes = colorSizeMap[activeColor] || {};

  const totalPairsAllColors = useMemo(() => {
    return Object.values(colorSizeMap).reduce(
      (sum, sizeMap) => sum + sumSizeQuantities(sizeMap),
      0
    );
  }, [colorSizeMap]);

  const setQty = (size: string, qty: number) => {
    const safeQty = Math.max(0, Math.floor(qty));
    setColorSizeMap((prev) => ({
      ...prev,
      [activeColor]: {
        ...(prev[activeColor] || {}),
        [size]: safeQty,
      },
    }));
  };

  const toggleSize = (size: string) => {
    const cur = activeSizes[size] || 0;
    setQty(size, cur > 0 ? 0 : 1);
  };

  const handleAdd = () => {
    if (isOut || totalPairsAllColors <= 0) return;
    addMultiColorToCart(product, colorSizeMap);
    setColorSizeMap({});
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="space-y-3 pt-2 border-t border-zinc-100">
      {/* Color Selector Pills (with per-color pair count badge) */}
      <div className="space-y-1.5">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500">
          1. Pick Color(s)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {product.colors.map((color) => {
            const selected = activeColor === color;
            const colorTotal = sumSizeQuantities(colorSizeMap[color] || {});
            return (
              <button
                key={color}
                type="button"
                disabled={isOut}
                onClick={() => setActiveColor(color)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                  selected
                    ? "border-brand-red bg-brand-red text-white shadow-sm"
                    : colorTotal > 0
                    ? "border-brand-red/60 bg-brand-red-light text-brand-red"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                } disabled:opacity-50`}
              >
                <span>{color}</span>
                {colorTotal > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      selected
                        ? "bg-white text-brand-red"
                        : "bg-brand-red text-white"
                    }`}
                  >
                    {colorTotal}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Circles + Spacious Non-Overlapping Steppers */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold uppercase tracking-wider text-zinc-500">
            2. Sizes &amp; Pairs ({activeColor})
          </span>
          <span className="text-zinc-400">Skip unused</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {sizes.map((size) => {
            const qty = activeSizes[size] || 0;
            const isActive = qty > 0;
            return (
              <div
                key={size}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-colors ${
                  isActive
                    ? "border-brand-red bg-brand-red-light/40"
                    : "border-zinc-200 bg-zinc-50/70"
                }`}
              >
                {/* Size Circle */}
                <button
                  type="button"
                  disabled={isOut}
                  onClick={() => toggleSize(size)}
                  className={`w-8 h-8 rounded-full text-xs font-extrabold flex items-center justify-center border transition-all ${
                    isActive
                      ? "bg-brand-red text-white border-brand-red shadow-sm"
                      : "bg-white text-brand-ink border-zinc-300 hover:border-brand-red"
                  } disabled:opacity-50`}
                  title={`Toggle UK Size ${size}`}
                >
                  {size}
                </button>

                {/* Unified Non-Overlapping Stepper */}
                <div className="inline-flex items-center bg-white border border-zinc-200 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    disabled={isOut || qty === 0}
                    onClick={() => setQty(size, qty - 1)}
                    className="w-6 h-6 flex items-center justify-center text-zinc-600 hover:bg-zinc-100 disabled:opacity-30"
                    aria-label={`Decrease pairs for size ${size}`}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min={0}
                    disabled={isOut}
                    value={qty}
                    onChange={(e) =>
                      setQty(size, Number(e.target.value) || 0)
                    }
                    className="w-8 h-6 text-center text-xs font-bold bg-white border-x border-zinc-200 focus:outline-none"
                    aria-label={`Pairs for size ${size}`}
                  />
                  <button
                    type="button"
                    disabled={isOut}
                    onClick={() => setQty(size, qty + 1)}
                    className="w-6 h-6 flex items-center justify-center text-zinc-600 hover:bg-zinc-100 disabled:opacity-30"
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

      {/* Add to Cart Action (No pop-up interruption) */}
      <button
        type="button"
        disabled={isOut || (totalPairsAllColors <= 0 && !justAdded)}
        onClick={handleAdd}
        className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
          isOut
            ? "bg-zinc-200 text-zinc-500 cursor-not-allowed"
            : justAdded
            ? "bg-emerald-600 text-white shadow-sm"
            : totalPairsAllColors <= 0
            ? "bg-zinc-100 text-zinc-500 cursor-not-allowed"
            : "bg-brand-red hover:bg-brand-red-dark text-white shadow-sm"
        }`}
      >
        {justAdded ? (
          <>
            <Check className="w-4 h-4" />
            <span>Added to Cart!</span>
          </>
        ) : (
          <>
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>
              {isOut
                ? "Out of Stock"
                : totalPairsAllColors > 0
                ? `Add ${totalPairsAllColors} Pair${totalPairsAllColors === 1 ? "" : "s"} to Cart`
                : "Select Sizes & Pairs"}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
