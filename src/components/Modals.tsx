"use client";

import React, { useState } from "react";
import { BrandConfig } from "@/lib/types";
import { activateLicenseForUser } from "@/lib/accounts";
import { StudioMarkIcon } from "./BrandMark";
import { KeyRound, Lock, Mail, MessageCircle, Phone, Sparkles, X, CheckCircle2 } from "lucide-react";

export function AboutModal({
  brand,
  open,
  onClose,
}: {
  brand: BrandConfig;
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-6 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)]"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <StudioMarkIcon className="w-11 h-11" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              {brand.studioCredit}
            </p>
            <h3 className="text-lg font-bold">{brand.brandName}</h3>
          </div>
        </div>
        <p className="text-sm text-[var(--muted)] leading-relaxed mb-4">
          {brand.brandName} is an offline-ready Sri Lankan bookshop & creative print studio built for name stickers,
          notebook covers, A4 print sheets, kids worksheets, CVs, official letters, and notices.
        </p>
        <div className="space-y-2 text-sm border-t border-[var(--line-blue)] pt-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--brand)]" />
            <span className="font-medium">{brand.developerName}</span>
          </div>
          <a href={`tel:${brand.phone.replace(/\s+/g, "")}`} className="flex items-center gap-2 text-[var(--primary-blue)] hover:underline">
            <Phone className="w-4 h-4" />
            <span>{brand.phone}</span>
          </a>
          <a href={`mailto:${brand.email}`} className="flex items-center gap-2 text-[var(--primary-blue)] hover:underline">
            <Mail className="w-4 h-4" />
            <span>{brand.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function TrialWelcomeModal({
  brand,
  username,
  open,
  onClose,
  onOpenActivate,
}: {
  brand: BrandConfig;
  username: string;
  open: boolean;
  onClose: () => void;
  onOpenActivate: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-6 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)]"
        >
          <X className="w-4 h-4" />
        </button>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
          {brand.brandName.toUpperCase()} · {brand.tagline}
        </p>
        <h2 className="text-xl font-bold mt-1">නොමිලේ අත්හදා බැලීමේ අවස්ථාවක්! 🎉</h2>
        <p className="text-sm text-[var(--muted)] mt-0.5">ආයුබෝවන්, {username}. Welcome to your demo session.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs">
          <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
            <p className="font-bold mb-1">🇱🇰 සිංහලෙන්</p>
            <p className="text-[var(--muted)] leading-relaxed">
              ඔබට ස්ටිකර්, කවර, වැඩපත්‍රිකා සහ CV නිර්මාණය කර පරීක්ෂා කළ හැකිය. සම්පූර්ණ මුද්‍රණ සහ PDF පහසුකම් සඳහා Full Access ලබාගන්න.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
            <p className="font-bold mb-1">🇬🇧 In English</p>
            <p className="text-[var(--muted)] leading-relaxed">
              Create, customize, and preview stickers freely in this demo. Activate a license key or sign in with a Pro account for full PDF & A4 printing.
            </p>
          </div>
        </div>

        <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[var(--muted)] line-through">Regular Price: Rs. {brand.regularPrice.toLocaleString()}</p>
            <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
              Special Price: Rs. {brand.promoPrice.toLocaleString()}
            </p>
          </div>
          <a
            href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Hi, I would like to get ${brand.brandName} Full Access.`)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp · {brand.phone}
          </a>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenActivate();
            }}
            className="px-4 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold hover:bg-[var(--surface-input)]"
          >
            Activate License Key
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-semibold"
          >
            ස්ටිකර් සකස් කිරීම අරඹන්න · Start creating
          </button>
        </div>
      </div>
    </div>
  );
}

export function FullAccessModal({
  brand,
  username,
  open,
  reason,
  onClose,
  onActivated,
}: {
  brand: BrandConfig;
  username: string;
  open: boolean;
  reason?: string;
  onClose: () => void;
  onActivated: (key: string) => void;
}) {
  const [keyInput, setKeyInput] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (activateLicenseForUser(username, keyInput)) {
      setError("");
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onActivated(keyInput.trim().toUpperCase());
        onClose();
      }, 650);
    } else {
      setError("Invalid license key. Check the key or contact support.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-6 shadow-2xl relative text-center">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto mb-3">
          <Lock className="w-6 h-6" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
          {brand.brandName.toUpperCase()} · FULL ACCESS
        </p>
        <h3 className="text-lg font-bold mt-1">{reason || "Full access required for this feature"}</h3>
        <p className="text-xs text-[var(--muted)] mt-1.5">
          You can create, edit, and preview designs in the demo. Activate your license key to unlock A4 PDF export,
          printing, and Past Papers right in the browser.
        </p>

        <div className="my-4 p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
          <p className="text-2xl font-extrabold text-[var(--ink)]">රු. {brand.promoPrice.toLocaleString()}</p>
          <a
            href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Hi, I want a license key for ${brand.brandName} (User: ${username})`)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp හරහා විමසන්න · {brand.phone}
          </a>
        </div>

        <form onSubmit={handleActivate} className="text-left space-y-2 border-t border-[var(--line-blue)] pt-4">
          <label className="text-xs font-semibold flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-[var(--primary-blue)]" />
            Already have a license key?
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="e.g. ZB-PRO-2026"
              className="flex-1 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs font-mono uppercase outline-none focus:border-[var(--primary-blue)]"
            />
            <button
              type="submit"
              className="px-4 h-9 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-semibold"
            >
              Activate
            </button>
          </div>
          {error && <p className="text-xs text-rose-600">{error}</p>}
          {success && (
            <p className="text-xs text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Activated! Full access unlocked.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export function SupportFabModal({ brand }: { brand: BrandConfig }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="no-print">
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Support / WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3.5 top-3.5 p-1 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)]"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">BOOKSHOP SUPPORT</p>
            <h3 className="text-lg font-bold mt-1">Need Help? 💬</h3>
            <p className="text-xs text-[var(--muted)] mt-1">
              Hi there! Have a question about our bookshop services, stationery designs, or printing? We&apos;re happy to help!
            </p>
            <a
              href={`tel:${brand.phone.replace(/\s+/g, "")}`}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)] hover:text-[var(--primary-blue)]"
            >
              <Phone className="w-4 h-4 text-[var(--brand)]" />
              {brand.phone}
            </a>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={`https://wa.me/${brand.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full py-2 rounded-xl border border-[var(--line-blue)] text-xs font-medium hover:bg-[var(--surface-input)]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
