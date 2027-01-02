"use client";

import React, { useState } from "react";
import { buildPlanWhatsAppUrl, calculatePlanPrice } from "@/lib/pricing";
import { BrandConfig, LicenseDuration, LicenseTier } from "@/lib/types";
import { Check, MessageCircle, Monitor, ShieldCheck, Sparkles, Store, Users } from "lucide-react";

interface PricingCardsPanelProps {
  brand: BrandConfig;
  deviceId: string;
  defaultTier?: LicenseTier;
  compact?: boolean;
}

const PRO_HIGHLIGHTS = [
  "All Stickers, Alphabet & Real-Photo Sheets",
  "92 Certificates + SL Number Plates",
  "60 CV Templates + 32 Trilingual Letters",
  "24 Notice Posters + Passport Photo Sheets",
  "Past Papers, Batch CSV & Order Tracker",
];

const PERSONAL_HIGHLIGHTS = [
  "Name Stickers, Illustrated & Notebook Covers",
  "Subject-Only, Subject Cards & Blank Fillable",
  "Alphabet Picture Cards (Sinhala/EN/Tamil)",
  "65 Real-Photo පරිසරය Sheets & Custom Builder",
  "Kids Worksheets, Sinhala Hodiya & A4 Print",
];

export function PricingCardsPanel({
  brand,
  deviceId,
  defaultTier = "pro",
  compact = false,
}: PricingCardsPanelProps) {
  const [tier, setTier] = useState<LicenseTier>(defaultTier);
  const [maxDevices, setMaxDevices] = useState<1 | 2>(1);

  const plans: { id: LicenseDuration; title: string; badge?: string; subtitle: string; highlight?: boolean }[] = [
    { id: "monthly", title: "Monthly", subtitle: "30 days access · Flexible" },
    { id: "yearly", title: "Yearly", badge: "BEST VALUE", subtitle: "365 days access · Priority WhatsApp", highlight: true },
    { id: "lifetime", title: "Lifetime", subtitle: "One-time · Includes 1 yr updates" },
  ];

  const highlights = tier === "personal" ? PERSONAL_HIGHLIGHTS : PRO_HIGHLIGHTS;

  return (
    <div className="space-y-3.5 text-left">
      {/* Tier + Device Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex p-1 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] text-xs font-bold">
          <button
            type="button"
            onClick={() => setTier("pro")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
              tier === "pro" ? "bg-[var(--primary-blue)] text-white shadow-xs" : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            Bookshop Pro
          </button>
          <button
            type="button"
            onClick={() => setTier("personal")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
              tier === "personal" ? "bg-emerald-600 text-white shadow-xs" : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Personal (50% Off)
          </button>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setMaxDevices(1)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
              maxDevices === 1 ? "bg-[var(--surface)] text-[var(--ink)] shadow-xs" : "text-[var(--muted)]"
            }`}
          >
            <Monitor className="w-3 h-3" /> 1 Device
          </button>
          <button
            type="button"
            onClick={() => setMaxDevices(2)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
              maxDevices === 2 ? "bg-amber-500 text-slate-950 shadow-xs" : "text-[var(--muted)]"
            }`}
          >
            <Monitor className="w-3 h-3" /> 2 Devices (+{brand.extraDevicePct}%)
          </button>
        </div>
      </div>

      {/* 3 Pricing Cards */}
      <div className={`grid grid-cols-1 ${compact ? "sm:grid-cols-3" : "md:grid-cols-3"} gap-3`}>
        {plans.map((p) => {
          const calc = calculatePlanPrice(brand, tier, p.id, maxDevices);
          const waUrl = buildPlanWhatsAppUrl(brand, {
            tier,
            duration: p.id,
            maxDevices,
            deviceId,
          });
          return (
            <div
              key={p.id}
              className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-3 relative ${
                p.highlight
                  ? tier === "personal"
                    ? "border-emerald-500 bg-emerald-500/8 ring-1 ring-emerald-500/40"
                    : "border-[var(--primary-blue)] bg-[var(--primary-blue)]/8 ring-1 ring-[var(--primary-blue)]/40"
                  : "border-[var(--line-blue)] bg-[var(--surface-input)]"
              }`}
            >
              {p.badge && (
                <span
                  className={`absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[9.5px] font-extrabold tracking-wide text-white inline-flex items-center gap-1 ${
                    tier === "personal" ? "bg-emerald-600" : "bg-[var(--primary-blue)]"
                  }`}
                >
                  <Sparkles className="w-2.5 h-2.5" /> {p.badge}
                  {calc.savingsPct > 0 ? ` · SAVE ${calc.savingsPct}%` : ""}
                </span>
              )}

              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">{p.title}</p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-[11px] font-bold text-[var(--muted)]">Rs.</span>
                  <span className="text-2xl font-extrabold text-[var(--ink)]">
                    {calc.totalPrice.toLocaleString("en-LK")}
                  </span>
                  {p.id === "monthly" && <span className="text-[11px] text-[var(--muted)]">/mo</span>}
                  {p.id === "yearly" && <span className="text-[11px] text-[var(--muted)]">/yr</span>}
                </div>
                {maxDevices === 2 ? (
                  <p className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold mt-0.5 leading-tight">
                    Rs. {calc.basePrice.toLocaleString("en-LK")} + 2nd Dev Rs. {calc.extraDeviceFee.toLocaleString("en-LK")}
                  </p>
                ) : p.id === "yearly" ? (
                  <p className="text-[10.5px] text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
                    ≈ Rs. {calc.monthlyEquiv.toLocaleString("en-LK")} / month
                  </p>
                ) : (
                  <p className="text-[10.5px] text-[var(--muted)] mt-0.5">{p.subtitle}</p>
                )}
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className={`w-full py-2 rounded-xl text-[11.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  p.highlight
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-[var(--surface)] hover:bg-emerald-600 hover:text-white text-[var(--ink)] border border-[var(--line-blue)]"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Select {p.title}
              </a>
            </div>
          );
        })}
      </div>

      {/* Included Summary */}
      <div className="rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] p-3 text-[11px]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <p className="font-bold text-[var(--ink)] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            {tier === "personal"
              ? "Personal Plan includes (Teachers & Parents):"
              : "Bookshop Pro includes everything:"}
          </p>
          <span className="text-[10px] font-semibold text-[var(--muted)]">
            1 License = {maxDevices} {maxDevices === 1 ? "PC" : "PCs"} · Multi-device sharing auto-blocks
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
          {highlights.map((item) => (
            <p key={item} className="flex items-start gap-1.5 text-[var(--muted)]">
              <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
              <span>{item}</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
