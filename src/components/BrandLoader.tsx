import React from "react";

interface BrandLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export default function BrandLoader({
  label = "Loading live footwear catalog...",
  fullScreen = false,
}: BrandLoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 px-4 ${
        fullScreen ? "min-h-[70vh]" : "py-16"
      }`}
      role="status"
      aria-live="polite"
    >
      {/* Animated RK Shoes Sneaker Emblem */}
      <div className="relative w-20 h-20 flex items-center justify-center">
        {/* Outer rotating red ring */}
        <span
          className="absolute inset-0 rounded-full border-4 border-brand-red/15 border-t-brand-red animate-spin"
          aria-hidden="true"
        />
        {/* Soft pulsing halo */}
        <span
          className="absolute inset-2 rounded-full bg-brand-red-light animate-pulse"
          aria-hidden="true"
        />
        {/* Official Logo */}
        <div className="relative z-10 w-14 h-14 rounded-full bg-white shadow-sm border border-zinc-100 flex items-center justify-center overflow-hidden p-1.5">
          <img
            src="/images/rk-shoes-logo.png"
            alt="RK Shoes"
            className="w-full h-full object-contain animate-bounce"
            style={{ animationDuration: "1.6s" }}
          />
        </div>
      </div>

      {/* Brand Wordmark + Progress Dots */}
      <div className="text-center space-y-1.5">
        <p className="text-sm font-extrabold tracking-widest uppercase text-brand-ink">
          RK <span className="text-brand-red">SHOES</span>
        </p>
        <p className="text-xs font-medium text-zinc-500">{label}</p>
        <div className="flex items-center justify-center gap-1.5 pt-1" aria-hidden="true">
          <span
            className="w-1.5 h-1.5 rounded-full bg-brand-red animate-bounce"
            style={{ animationDelay: "0ms" }}
          />
          <span
            className="w-1.5 h-1.5 rounded-full bg-brand-red/70 animate-bounce"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="w-1.5 h-1.5 rounded-full bg-brand-red/40 animate-bounce"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      </div>
    </div>
  );
}
