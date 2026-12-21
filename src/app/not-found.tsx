import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-zinc-50">
      <div className="max-w-md w-full bg-white rounded-3xl border border-zinc-200 shadow-sm p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-brand-red-light border border-red-100 flex items-center justify-center mx-auto overflow-hidden p-2">
          <img
            src="/images/rk-shoes-logo.png"
            alt="RK Shoes"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-red-light text-brand-red text-xs font-extrabold uppercase tracking-wider">
            <SearchX className="w-3.5 h-3.5" />
            404 — Page Not Found
          </div>
          <h1 className="text-2xl font-extrabold text-brand-ink">
            Wrong Step — We Couldn&apos;t Find That Page
          </h1>
          <p className="text-sm text-zinc-600">
            The link you opened may have moved or no longer exists. Head back to
            our live wholesale footwear catalog.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-red hover:bg-brand-red-dark text-white text-sm font-bold shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Catalog
          </Link>
          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-zinc-200 bg-white hover:border-brand-red text-brand-ink text-sm font-bold transition-colors"
          >
            Contact Wholesale Desk
          </Link>
        </div>
      </div>
    </div>
  );
}
