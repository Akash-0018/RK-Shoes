"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, PackageCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { href: "/", label: "Home & Catalog" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { totalCartons, totalPairs, setIsCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdminRoute = pathname?.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-zinc-200">
      {/* Top Partner Utility Strip */}
      <div className="bg-brand-ink text-white text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 sm:h-9 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <PackageCheck className="w-3.5 h-3.5 text-brand-red shrink-0" />
            <span className="truncate font-medium tracking-wide">
              Authorized Partner Portal:{" "}
              <strong className="text-white">Walkaroo</strong> •{" "}
              <strong className="text-white">VKC</strong> •{" "}
              <strong className="text-white">Paragon</strong>
            </span>
          </div>
          <span className="hidden sm:inline text-zinc-300 font-medium shrink-0">
            Live Stock Availability
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
          <img
            src="/images/rk-shoes-logo.png"
            alt="RK Shoes Logo"
            className="w-11 h-11 sm:w-12 sm:h-12 object-contain shrink-0"
          />
          <div className="leading-tight truncate">
            <span className="block font-extrabold text-sm sm:text-lg tracking-tight text-brand-ink truncate">
              RK SHOES
            </span>
            <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-brand-red">
              Partner Order Desk
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "text-brand-red"
                    : "text-zinc-700 hover:text-brand-ink"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-brand-red rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {!isAdminRoute && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-brand-red hover:bg-brand-red-dark text-white font-semibold text-xs sm:text-sm shadow-sm transition-colors"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Order Cart</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-white text-brand-red text-xs font-bold">
                {totalCartons}
              </span>
              {totalPairs > 0 && (
                <span className="hidden lg:inline text-xs text-red-100 font-medium">
                  ({totalPairs} pairs)
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-3 space-y-1 shadow-lg">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-3 rounded-lg text-sm font-semibold ${
                  active
                    ? "bg-brand-red-light text-brand-red"
                    : "text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
