"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("RK Shoes UI error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-zinc-50">
      <div className="max-w-md w-full bg-white rounded-3xl border border-red-200 shadow-sm p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-brand-red-light border border-red-100 flex items-center justify-center mx-auto text-brand-red">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand-red">
            Something Went Wrong
          </p>
          <h1 className="text-2xl font-extrabold text-brand-ink">
            Unable to Load This Page
          </h1>
          <p className="text-sm text-zinc-600">
            Please try again in a moment. If the issue keeps happening, reach
            out to our Nellore dispatch desk at{" "}
            <strong className="text-brand-ink">8247431170</strong>.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-red hover:bg-brand-red-dark text-white text-sm font-bold shadow-sm transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-200 bg-white hover:border-brand-red text-brand-ink text-sm font-bold transition-colors"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
