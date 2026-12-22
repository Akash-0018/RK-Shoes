"use client";

import React, { useState } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
} from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    shopName: "",
    ownerName: "",
    phone: "",
    city: "",
    gstin: "",
    brandInterest: "All Brands (Walkaroo, VKC, Paragon)",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setFormError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const cleanGstin = formData.gstin.trim().toUpperCase();
    if (
      cleanGstin &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
        cleanGstin
      )
    ) {
      setFormError(
        "Please enter a valid 15-character GSTIN (e.g. 22AAAAA0000A1Z5) or leave it blank."
      );
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-brand-red-light/50 border-b border-zinc-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-red">
            Partner Support &amp; Dispatch Desk
          </span>
          <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold text-brand-ink tracking-tight">
            Contact Our Wholesale Desk
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 max-w-2xl">
            Need help with a carton order, transport dispatch, or specific SKU
            availability? Reach out to our team below.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Form Column */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-2xl border border-zinc-200 bg-white shadow-sm">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="text-2xl font-bold text-brand-ink">
                  Enquiry Submitted Successfully
                </h2>
                <p className="text-sm text-zinc-600 max-w-md mx-auto">
                  Thank you,{" "}
                  <strong className="text-brand-ink">
                    {formData.ownerName || "Partner"}
                  </strong>
                  . Our wholesale territory manager will contact{" "}
                  <strong className="text-brand-ink">{formData.phone}</strong>{" "}
                  shortly with dealer onboarding details.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      shopName: "",
                      ownerName: "",
                      phone: "",
                      city: "",
                      gstin: "",
                      brandInterest: "All Brands (Walkaroo, VKC, Paragon)",
                      message: "",
                    });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-brand-red text-white text-sm font-bold hover:bg-brand-red-dark transition-colors"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-brand-ink">
                    Wholesale / Dealer Enquiry Form
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">
                    Fill in your retail store details for priority wholesale
                    assistance.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-ink mb-1.5">
                      Shop / Firm Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={formData.shopName}
                      onChange={(e) =>
                        setFormData({ ...formData, shopName: e.target.value })
                      }
                      placeholder="e.g. Sri Lakshmi Footwear"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-brand-ink mb-1.5">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={formData.ownerName}
                      onChange={(e) =>
                        setFormData({ ...formData, ownerName: e.target.value })
                      }
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-ink mb-1.5">
                      WhatsApp / Mobile Number *
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={10}
                      pattern="[6-9][0-9]{9}"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        })
                      }
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-brand-ink mb-1.5">
                      City / District *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={formData.city}
                      onChange={(e) =>
                        setFormData({ ...formData, city: e.target.value })
                      }
                      placeholder="e.g. Nellore / Ongole"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-ink mb-1.5">
                      GSTIN (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={15}
                      value={formData.gstin}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          gstin: e.target.value
                            .toUpperCase()
                            .replace(/[^A-Z0-9]/g, "")
                            .slice(0, 15),
                        })
                      }
                      placeholder="22AAAAA0000A1Z5"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-brand-ink mb-1.5">
                      Primary Brand Interest
                    </label>
                    <select
                      value={formData.brandInterest}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          brandInterest: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:border-brand-red"
                    >
                      <option>All Brands (Walkaroo, VKC, Paragon)</option>
                      <option>Walkaroo</option>
                      <option>VKC (Pride / Lite / Debonair)</option>
                      <option>Paragon</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-ink mb-1.5">
                    Message / Requirement
                  </label>
                  <textarea
                    rows={4}
                    maxLength={500}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="Share your monthly carton requirement or specific SKU questions..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-brand-red"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-brand-red bg-brand-red-light border border-red-200 px-3 py-2 rounded-xl">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full sm:w-auto px-7 py-3 rounded-xl bg-brand-red hover:bg-brand-red-dark text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Submit Wholesale Enquiry
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-5">
            <h3 className="text-lg font-bold text-brand-ink">
              Distribution Hub &amp; Dispatch
            </h3>

            <div className="space-y-4 text-sm text-zinc-700">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-brand-red shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-brand-ink">Main Godown</p>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    17/56/1, Shop No 1, Yedlavari Street, Sivapriya Back Side,
                    Nellore, Andhra Pradesh
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-brand-red shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-brand-ink">Order &amp; Billing Desk</p>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    08614056044, 8247431170
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-brand-red shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-brand-ink">Email</p>
                  <p className="text-xs text-zinc-600 mt-0.5 break-all">
                    rkshoecompanynlr.01@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-brand-red shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-brand-ink">Dispatch Hours</p>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    Mon – Sat: 9:30 AM to 7:30 PM
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-200">
              <a
                href="https://wa.me/918247431170?text=Hello%20RK%20Shoe%20Company%2C%20I%20would%20like%20to%20enquire%20about%20wholesale%20footwear%20orders."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-white border border-zinc-300 hover:border-brand-ink text-brand-ink font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                Chat on WhatsApp Wholesale Desk
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
