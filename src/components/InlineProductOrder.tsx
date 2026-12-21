"use client";

import React, { useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Product } from "@/types/catalog";
import { useStore } from "@/context/StoreContext";
import { parseSizeList, sumSizeQuantities } from "@/lib/sizes";

interface InlineProductOrderProps {
  product: Product;
  isOut: boolean;
  onColorSelect?: (colorIndex: number, colorName: string) => void;
}

export default function InlineProductOrder({
  product,
  isOut,
  onColorSelect,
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
  const isSizeAvailable = (color: string, size: string) =>
    !isOut && product.stockMatrix?.[color]?.[size] !== false;
  const isColorAllOut = (color: string) =>
    sizes.every((sz) => product.stockMatrix?.[color]?.[sz] === false);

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
          {product.colors.map((color, colorIdx) => {
            const selected = activeColor === color;
            const colorTotal = sumSizeQuantities(colorSizeMap[color] || {});
            const colorOut = isColorAllOut(color);
            return (
              <button
                key={color}
                type="button"
                disabled={isOut}
                onClick={() => {
                  setActiveColor(color);
                  onColorSelect?.(colorIdx, color);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                  selected
                    ? "border-brand-red bg-brand-red text-white shadow-sm"
                    : colorTotal > 0
                    ? "border-brand-red/60 bg-brand-red-light text-brand-red"
                    : colorOut
                    ? "border-zinc-200 bg-zinc-100 text-zinc-400 line-through"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                } disabled:opacity-50`}
              >
                <span>{color}</span>
                {colorOut && (
                  <span className="text-[9px] font-extrabold uppercase opacity-80">
                    Out
                  </span>
                )}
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

      {/* Option 2: Compact Size Circles + On-Demand Horizontal Qty Rows */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold uppercase tracking-wider text-zinc-500">
            2. Sizes &amp; Pairs ({activeColor})
          </span>
        </div>

        {/* Single Row of Size Circles */}
        <div className="flex flex-wrap items-center gap-2">
          {sizes.map((size) => {
            const sizeAvail = isSizeAvailable(activeColor, size);
            const qty = sizeAvail ? activeSizes[size] || 0 : 0;
            const isActive = qty > 0;
            return (
              <button
                key={size}
                type="button"
                disabled={!sizeAvail}
                onClick={() => toggleSize(size)}
                title={
                  sizeAvail
                    ? isActive
                      ? `Remove Size ${size}`
                      : `Select Size ${size}`
                    : `Size ${size} Out of Stock`
                }
                className={`relative w-9 h-9 rounded-full text-xs font-extrabold flex items-center justify-center border transition-all shrink-0 ${
                  !sizeAvail
                    ? "bg-zinc-100 text-zinc-400 border-zinc-200 line-through cursor-not-allowed"
                    : isActive
                    ? "bg-brand-red text-white border-brand-red shadow-sm"
                    : "bg-white text-brand-ink border-zinc-300 hover:border-brand-red hover:text-brand-red"
                }`}
              >
                {size}
                {isActive && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-ink text-white text-[9px] font-extrabold flex items-center justify-center border border-white shadow-sm">
                    {qty}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Size Horizontal Rows (shown only for chosen sizes) */}
        {sizes.some((sz) => isSizeAvailable(activeColor, sz) && (activeSizes[sz] || 0) > 0) ? (
          <div className="space-y-1.5 pt-0.5">
            {sizes
              .filter(
                (sz) => isSizeAvailable(activeColor, sz) && (activeSizes[sz] || 0) > 0
              )
              .map((size) => {
                const qty = activeSizes[size] || 0;
                return (
                  <div
                    key={size}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border border-brand-red/30 bg-brand-red-light/30"
                  >
                    <span className="text-xs font-extrabold text-brand-ink shrink-0">
                      Sz {size}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {/* Unified Non-Overlapping Stepper */}
                      <div className="inline-flex items-center bg-white border border-zinc-200 rounded-lg overflow-hidden shrink-0">
                        <button
                          type="button"
                          onClick={() => setQty(size, qty - 1)}
                          className="w-6 h-6 flex items-center justify-center text-zinc-600 hover:bg-zinc-100"
                          aria-label={`Decrease pairs for size ${size}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={qty}
                          onChange={(e) =>
                            setQty(size, Number(e.target.value) || 0)
                          }
                          className="w-9 h-6 text-center text-xs font-bold bg-white border-x border-zinc-200 focus:outline-none"
                          aria-label={`Pairs for size ${size}`}
                        />
                        <button
                          type="button"
                          onClick={() => setQty(size, qty + 1)}
                          className="w-6 h-6 flex items-center justify-center text-zinc-600 hover:bg-zinc-100"
                          aria-label={`Increase pairs for size ${size}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Remove size */}
                      <button
                        type="button"
                        onClick={() => setQty(size, 0)}
                        className="p-1 rounded-md text-brand-red hover:bg-brand-red-light shrink-0"
                        aria-label={`Remove size ${size}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        ) : (
          <p className="text-[11px] text-zinc-400">
            {isOut
              ? "Currently out of stock."
              : "Tap size circle(s) above to add pairs."}
          </p>
        )}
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
