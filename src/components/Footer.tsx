import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-zinc-200 mt-16">
      <div className="h-1 w-full bg-brand-red" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/images/rk-shoes-logo.png"
                alt="RK Shoes Logo"
                className="w-11 h-11 object-contain shrink-0"
              />
              <span className="font-extrabold text-lg text-brand-ink">
                RK SHOES
              </span>
            </div>
            <p className="text-sm text-zinc-600 max-w-md leading-relaxed">
              Authorized B2B wholesale distribution partner for{" "}
              <strong className="text-brand-ink">Walkaroo</strong>,{" "}
              <strong className="text-brand-ink">VKC</strong>, and{" "}
              <strong className="text-brand-ink">Paragon</strong>. Live stock
              visibility and instant carton ordering for retail partners.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm font-medium text-zinc-700">
              <li>
                <Link href="/" className="hover:text-brand-red transition-colors">
                  Live Stock Catalog
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-brand-red transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-brand-red transition-colors"
                >
                  Contact &amp; Dealer Enquiry
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Wholesale Desk
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-600">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-red shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-red shrink-0" />
                <span>orders@rkfootwear.in</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-red shrink-0 mt-0.5" />
                <span>Wholesale Footwear Market, Main Hub</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} RK Shoes. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <span>Partner Catalog &amp; Order Portal</span>
            <Link
              href="/admin"
              className="text-zinc-400 hover:text-zinc-600 transition-colors"
              title="Staff Portal"
            >
              • Staff
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
