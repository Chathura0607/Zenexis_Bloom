"use client";

import React, { useState } from "react";
import { BrandConfig, LicenseTier, UserSession } from "@/lib/types";
import { getSavedDeviceId } from "@/lib/device";
import { StudioMarkIcon, ZenexisLogo } from "./BrandMark";
import { PricingCardsPanel } from "./PricingCardsPanel";
import { Check, CheckCircle2, Copy, KeyRound, Loader2, Lock, Mail, MessageCircle, Phone, Sparkles, X } from "lucide-react";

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
          aria-label="Close"
          className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)]"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <StudioMarkIcon className="w-12 h-12 shrink-0" />
          <div>
            <ZenexisLogo className="h-5 w-auto mb-0.5" />
            <h3 className="text-base font-extrabold leading-tight">{brand.brandName}</h3>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand)]">
              CREATIVE STUDIO
            </p>
          </div>
        </div>
        <p className="text-sm text-[var(--muted)] leading-relaxed mb-4">
          {brand.brandName} is an offline-ready Sri Lankan bookshop &amp; creative print studio built for name stickers,
          notebook covers, A4 print sheets, alphabet picture cards, Environment cutout sheets, kids worksheets, CVs,
          official letters, certificates, passport photos, and notices.
        </p>
        <div className="space-y-3 text-xs border-t border-[var(--line-blue)] pt-4">
          <div className="rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] p-3 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--brand)]">Developer</p>
            <div className="flex items-center gap-2 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-[var(--brand)]" />
              <span>{brand.developerName || "Chathura Lakmina"}</span>
            </div>
            <a
              href={`tel:${(brand.developerPhone || "0770464448").replace(/\s+/g, "")}`}
              className="flex items-center gap-2 text-[var(--primary-blue)] hover:underline font-medium"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{brand.developerPhone || "0770464448"}</span>
            </a>
            <a
              href={`mailto:${brand.developerEmail || "chathuulakmina@gmail.com"}`}
              className="flex items-center gap-2 text-[var(--primary-blue)] hover:underline font-medium"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{brand.developerEmail || "chathuulakmina@gmail.com"}</span>
            </a>
          </div>
          <div className="rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] p-3 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Sales &amp; License Support
            </p>
            <a
              href={`tel:${brand.phone.replace(/\s+/g, "")}`}
              className="flex items-center gap-2 text-[var(--ink)] hover:text-[var(--primary-blue)] hover:underline font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp / Call: {brand.phone}</span>
            </a>
            <a href={`mailto:${brand.email}`} className="flex items-center gap-2 text-[var(--muted)] hover:underline">
              <Mail className="w-3.5 h-3.5" />
              <span>{brand.email}</span>
            </a>
          </div>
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
  const deviceId = getSavedDeviceId();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-6 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)]"
        >
          <X className="w-4 h-4" />
        </button>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
          {brand.brandName.toUpperCase()} · {brand.tagline}
        </p>
        <h2 className="text-xl font-bold mt-1">නොමිලේ අත්හදා බැලීමේ අවස්ථාවක්! 🎉</h2>
        <p className="text-sm text-[var(--muted)] mt-0.5">
          ආයුබෝවන්, {username}. Design freely — pick a plan below when you&apos;re ready to unlock PDF &amp; A4 printing.
        </p>

        <div className="mt-4">
          <PricingCardsPanel brand={brand} deviceId={deviceId} defaultTier="pro" compact />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenActivate();
            }}
            className="px-4 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold hover:bg-[var(--surface-input)] cursor-pointer"
          >
            Activate with Code
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-semibold cursor-pointer"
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
  deviceId,
  defaultTier = "pro",
  open,
  reason,
  onClose,
  onActivated,
}: {
  brand: BrandConfig;
  deviceId?: string;
  defaultTier?: LicenseTier;
  open: boolean;
  reason?: string;
  onClose: () => void;
  onActivated: (session: UserSession) => void;
}) {
  const [codeInput, setCodeInput] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const activeDeviceId = deviceId || getSavedDeviceId();

  const handleCopy = async () => {
    if (!activeDeviceId) return;
    await navigator.clipboard.writeText(activeDeviceId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDeviceId || !codeInput.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/license/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId: activeDeviceId, activationCode: codeInput }),
      });
      const data = (await res.json()) as { ok?: boolean; session?: UserSession; error?: string };
      if (!res.ok || !data.ok || !data.session) {
        setError(data.error || "Invalid license signature.");
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setCodeInput("");
        onActivated(data.session!);
        onClose();
      }, 650);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4">
      <div className="w-full max-w-2xl max-h-[94vh] overflow-y-auto rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 sm:p-6 shadow-2xl relative text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-2 shadow-sm">
          <Lock className="w-5 h-5" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
          {brand.brandName.toUpperCase()} · PLANS &amp; ACTIVATION
        </p>
        <h3 className="text-lg font-bold mt-0.5">{reason || "Choose a plan to unlock full access"}</h3>
        <p className="text-xs text-[var(--muted)] mt-1">
          Select your plan below — WhatsApp opens automatically with your <strong>Plan + Device ID</strong> pre-filled.
        </p>

        {activeDeviceId && (
          <div className="mt-3 p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] flex items-center justify-between gap-2 text-left">
            <span className="font-mono text-[11px] font-bold break-all">
              <span className="text-[var(--muted)] font-sans mr-1">Device ID:</span>
              {activeDeviceId}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--line-blue)] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}

        <div className="mt-4">
          <PricingCardsPanel brand={brand} deviceId={activeDeviceId} defaultTier={defaultTier} compact />
        </div>

        <form onSubmit={handleActivate} className="text-left space-y-2 border-t border-[var(--line-blue)] pt-4 mt-4">
          <label htmlFor="modal-activation-code" className="text-xs font-semibold flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-[var(--primary-blue)]" />
            Already have a code? Paste it below
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <textarea
              id="modal-activation-code"
              rows={2}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Paste signed activation code..."
              spellCheck={false}
              className="flex-1 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 py-2 text-[11.5px] font-mono outline-none focus:border-[var(--primary-blue)] resize-none"
            />
            <button
              type="submit"
              disabled={submitting || !codeInput.trim()}
              className="sm:w-32 h-11 sm:h-auto rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Activate
            </button>
          </div>
          {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
          {success && (
            <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Activated! Access unlocked.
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
        aria-label="WhatsApp Support"
        className="fixed bottom-3 right-3 z-40 w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="w-5 h-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-3.5 top-3.5 p-1 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)]"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">BOOKSHOP SUPPORT</p>
            <h3 className="text-lg font-bold mt-1">Need Help? 💬</h3>
            <p className="text-xs text-[var(--muted)] mt-1">
              Hi there! Have a question about pricing, licenses, stationery designs, or printing? We&apos;re happy to help!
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
                className="w-full py-2 rounded-xl border border-[var(--line-blue)] text-xs font-medium hover:bg-[var(--surface-input)] cursor-pointer"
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
