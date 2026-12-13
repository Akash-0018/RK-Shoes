"use client";

import React, { useState } from "react";
import { X, Plus, Minus, ShoppingBag, Check } from "lucide-react";
import { Product } from "@/types/catalog";
import { useStore } from "@/context/StoreContext";
import ProductImageCarousel from "./ProductImageCarousel";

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
  const [cartons, setCartons] = useState<number>(1);

  if (!product) return null;

  const activeColor = selectedColor || product.colors[0];
  const isOut = product.status === "OUT_OF_STOCK";
  const totalPairs = cartons * product.packSize;

  const handleAdd = () => {
    if (isOut) return;
    addToCart(product, activeColor, cartons);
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
        <div className="bg-zinc-50 p-6 sm:p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-zinc-100">
          <div className="w-full max-w-[220px] sm:max-w-[260px] aspect-square group">
            <ProductImageCarousel
              images={product.images}
              alt={product.name}
              isMuted={isOut}
            />
          </div>
        </div>

        {/* Details */}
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

            <p className="text-sm text-zinc-600 leading-relaxed">
              {product.description}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
                <span className="block text-[11px] text-zinc-500 font-medium">
                  Size Set
                </span>
                <span className="text-base font-extrabold text-brand-ink">
                  UK {product.sizeRange}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
                <span className="block text-[11px] text-zinc-500 font-medium">
                  Carton Pack
                </span>
                <span className="text-base font-extrabold text-brand-red">
                  {product.packSize} pairs
                </span>
              </div>
            </div>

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
                      onClick={() => setSelectedColor(c)}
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
          </div>

          {/* Quantity & Add */}
          <div className="pt-4 border-t border-zinc-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center border border-zinc-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setCartons(Math.max(1, cartons - 1))}
                  className="p-2.5 text-zinc-600 hover:bg-zinc-100 rounded-l-lg"
                  aria-label="Decrease cartons"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-bold text-brand-ink">
                  {cartons} Carton{cartons > 1 ? "s" : ""}
                </span>
                <button
                  type="button"
                  onClick={() => setCartons(cartons + 1)}
                  className="p-2.5 text-zinc-600 hover:bg-zinc-100 rounded-r-lg"
                  aria-label="Increase cartons"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="text-right">
                <span className="block text-xs text-zinc-500">Total Pairs</span>
                <span className="text-base font-extrabold text-brand-ink">
                  {totalPairs} pairs
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isOut}
              onClick={handleAdd}
              className={`w-full py-3 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                isOut
                  ? "bg-zinc-200 text-zinc-500 cursor-not-allowed"
                  : "bg-brand-red hover:bg-brand-red-dark text-white shadow-sm"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              {isOut ? "Currently Out of Stock" : "Add Cartons to Order"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
