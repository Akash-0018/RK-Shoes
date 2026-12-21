"use client";

import React, { useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import BrandLoader from "@/components/BrandLoader";
import { AlertTriangle, Loader2, SearchX } from "lucide-react";

export default function PreviewStatesPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const [showFullLoader, setShowFullLoader] = useState(false);
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error("Test runtime error preview from /preview-states");
  }

  if (showFullLoader) {
    return (
      <div className="relative">
        <BrandLoader label="Preparing RK Shoes catalog..." fullScreen />
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <button
            type="button"
            onClick={() => setShowFullLoader(false)}
            className="px-5 py-2.5 rounded-full bg-brand-ink text-white text-xs font-bold shadow-lg hover:bg-black"
          >
            Exit Full-Screen Loader
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-brand-red">
          Local Dev Preview Only
        </span>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-brand-ink">
          Loader &amp; Error Pages Preview
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          This page only runs in <code>NODE_ENV === &quot;development&quot;</code> and is automatically disabled in production.
        </p>
      </div>

      {/* Live Inline Loader Preview */}
      <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100 flex items-center justify-between bg-zinc-50">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-brand-ink">
            <Loader2 className="w-4 h-4 text-brand-red" />
            Branded Loader Component (Inline)
          </span>
          <button
            type="button"
            onClick={() => setShowFullLoader(true)}
            className="px-3.5 py-1.5 rounded-lg bg-brand-red text-white text-xs font-bold hover:bg-brand-red-dark"
          >
            Preview Full-Screen
          </button>
        </div>
        <BrandLoader label="Loading live footwear stock..." />
      </div>

      {/* Error Page Triggers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-6 rounded-2xl border border-zinc-200 bg-white space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-ink">
            <SearchX className="w-5 h-5 text-brand-red" />
            404 Not Found Page
          </div>
          <p className="text-xs text-zinc-600">
            Preview <code>src/app/not-found.tsx</code> directly in the browser.
          </p>
          <Link
            href="/does-not-exist"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-ink text-white text-xs font-bold hover:bg-black"
          >
            Open 404 Page
          </Link>
        </div>

        <div className="p-6 rounded-2xl border border-red-200 bg-brand-red-light/30 space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-ink">
            <AlertTriangle className="w-5 h-5 text-brand-red" />
            Runtime Error Page
          </div>
          <p className="text-xs text-zinc-600">
            Triggers <code>src/app/error.tsx</code> so you can verify layout &amp; Retry button.
          </p>
          <button
            type="button"
            onClick={() => setShouldThrow(true)}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-brand-red-dark"
          >
            Trigger Error Page
          </button>
        </div>
      </div>
    </div>
  );
}
