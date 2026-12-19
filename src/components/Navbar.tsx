"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Info, Mail, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { href: "/", label: "Home & Catalog", shortLabel: "Home", icon: Home },
  { href: "/about", label: "About Us", shortLabel: "About", icon: Info },
  { href: "/contact", label: "Contact Us", shortLabel: "Contact", icon: Mail },
];

export default function Navbar() {
  const pathname = usePathname();
  const { totalItemsCount, totalPairs, setIsCartOpen } = useStore();
  const isAdminRoute = pathname?.startsWith("/admin");

  return (
    <>
      {/* Top Sticky Red Navbar (Emergere-style on Desktop, Clean Header on Mobile/Tablet) */}
      <header className="sticky top-0 z-40 w-full bg-brand-red text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group min-w-0">
            <div className="bg-white rounded-xl p-1 shadow-sm shrink-0">
              <img
                src="/images/rk-shoes-logo.png"
                alt="RK Shoes Logo"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain"
              />
            </div>
            <div className="leading-tight min-w-0">
              <span className="block font-extrabold text-sm sm:text-lg tracking-tight text-white truncate">
                RK SHOES
              </span>
              <span className="block text-[9px] sm:text-[11px] font-semibold uppercase tracking-wider sm:tracking-widest text-red-100 truncate">
                Walkaroo • VKC • Paragon
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (System View >= 1024px) */}
          <nav className="hidden lg:flex items-center gap-2">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                    active
                      ? "bg-white text-brand-red shadow-sm"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action (Order Cart, hidden on /admin) */}
          <div className="flex items-center gap-2 shrink-0">
            {!isAdminRoute && (
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-white hover:bg-red-50 text-brand-red font-bold text-xs sm:text-sm shadow-sm transition-colors"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Order Cart</span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-red text-white text-xs font-extrabold">
                  {totalItemsCount}
                </span>
                {totalPairs > 0 && (
                  <span className="hidden xl:inline text-xs text-zinc-600 font-semibold">
                    ({totalPairs} pairs)
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Floating Bottom Glass Dock (< 1024px, Boothum-style) */}
      <nav
        aria-label="Mobile and tablet bottom navigation"
        className="fixed bottom-3 left-1/2 z-40 flex w-[calc(100%-1rem)] max-w-md -translate-x-1/2 items-center justify-between gap-0.5 sm:gap-1 rounded-full border border-red-400/40 bg-brand-red/95 px-1.5 sm:px-2.5 py-1.5 sm:py-2 text-white shadow-xl shadow-black/20 backdrop-blur-xl lg:hidden"
      >
        {NAV_LINKS.map((link) => {
          const active = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center justify-center gap-1 rounded-full px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? "bg-white text-brand-red shadow-sm"
                  : "text-white/90 hover:bg-white/15"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{link.shortLabel}</span>
            </Link>
          );
        })}

        {!isAdminRoute && (
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center justify-center gap-1 rounded-full px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-white/95 hover:bg-white/15 whitespace-nowrap"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span>
              Cart{totalItemsCount > 0 ? ` (${totalItemsCount})` : ""}
            </span>
          </button>
        )}
      </nav>
    </>
  );
}
