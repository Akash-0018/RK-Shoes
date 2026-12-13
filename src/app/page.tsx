"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  ShoppingCart,
} from "lucide-react";
import CatalogSection from "@/components/CatalogSection";
import { BrandName } from "@/types/catalog";

const FEATURED_BRANDS: {
  name: BrandName;
  tagline: string;
}[] = [
  {
    name: "Walkaroo",
    tagline: "Comfort & Sports Sandals",
  },
  {
    name: "VKC",
    tagline: "Pride, Lite & Debonair",
  },
  {
    name: "Paragon",
    tagline: "Max-Walk, Stimulus & Hawaii",
  },
];

export default function HomePage() {
  const [selectedBrand, setSelectedBrand] = useState<"All" | BrandName>("All");

  const handleBrandSelect = (brand: BrandName) => {
    setSelectedBrand(brand);
    const el = document.getElementById("catalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div>
      {/* Hero Section — Focused on Existing Partners */}
      <section className="relative bg-gradient-to-b from-brand-red-light/60 via-white to-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-red-200 text-brand-red text-[11px] sm:text-xs font-bold uppercase tracking-wider shadow-sm">
              <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
              Partner Stock &amp; Order Portal
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-brand-ink tracking-tight leading-[1.15]">
              Quick Carton Ordering for{" "}
              <span className="text-brand-red">Our Retail Partners.</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-zinc-600 leading-relaxed max-w-xl">
              Check currently available stock across{" "}
              <strong className="text-brand-ink">Walkaroo</strong>,{" "}
              <strong className="text-brand-ink">VKC</strong>, and{" "}
              <strong className="text-brand-ink">Paragon</strong> in one place—no
              waiting for WhatsApp product photos.
            </p>

            <div className="pt-1">
              <a
                href="#catalog"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-red hover:bg-brand-red-dark text-white font-bold text-sm shadow-sm transition-colors"
              >
                Browse Available Stock
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Visual */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl sm:rounded-3xl bg-white p-2.5 sm:p-3 border border-zinc-200 shadow-xl">
              <div className="rounded-xl sm:rounded-2xl overflow-hidden bg-zinc-50 aspect-[16/10]">
                <img
                  src="/images/hero-footwear.jpg"
                  alt="Walkaroo, VKC, and Paragon wholesale footwear showcase"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-2.5 sm:mt-3 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-brand-ink">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Only In-Stock Items Shown</span>
                </div>
                <span className="text-[11px] font-bold text-brand-red uppercase tracking-wider shrink-0">
                  Live Status
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Selector Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {FEATURED_BRANDS.map((brand) => {
            const isSelected = selectedBrand === brand.name;
            return (
              <button
                key={brand.name}
                type="button"
                onClick={() => handleBrandSelect(brand.name)}
                className={`text-left p-4 sm:p-5 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  isSelected
                    ? "border-brand-red bg-brand-red-light/50 shadow-sm"
                    : "border-zinc-200 bg-white hover:border-brand-red/60 hover:shadow-sm"
                }`}
              >
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-brand-ink">
                    {brand.name}
                  </h3>
                  <p className="text-xs text-zinc-600 mt-0.5">{brand.tagline}</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-brand-red shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Live Catalog */}
      <CatalogSection
        selectedBrand={selectedBrand}
        onBrandChange={setSelectedBrand}
      />

      {/* How to Order */}
      <section className="bg-zinc-50 border-t border-zinc-200 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-red">
              How to Order
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-brand-ink">
              Place Your Carton Order in 2 Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-zinc-200 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-brand-red-light text-brand-red flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-brand-ink">
                1. Filter by Brand &amp; Category
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Select Walkaroo, VKC, or Paragon and narrow down items by SKU
                code, category, and size range.
              </p>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-zinc-200 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-brand-red-light text-brand-red flex items-center justify-center">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-brand-ink">
                2. Add Cartons &amp; Submit
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Add your required cartons to the cart, enter your shop details,
                and submit your order straight to dispatch.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
