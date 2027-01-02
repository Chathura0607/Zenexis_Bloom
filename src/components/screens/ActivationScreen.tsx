"use client";

import React, { useEffect, useState } from "react";
import { getOrCreateDeviceId } from "@/lib/device";
import { AppLanguage, BrandConfig, ThemeMode, UserSession } from "@/lib/types";
import { PricingCardsPanel } from "../PricingCardsPanel";
import { Check, Copy, Languages, Loader2, MessageCircle, Moon, ShieldCheck, Sun, Tag, X } from "lucide-react";

interface ActivationScreenProps {
  brand: BrandConfig;
  language: AppLanguage;
  theme: ThemeMode;
  initialError?: string;
  onChangeLanguage: (lang: AppLanguage) => void;
  onToggleTheme: () => void;
  onActivated: (session: UserSession) => void;
}

const COPY: Record<
  AppLanguage,
  {
    titlePrefix: string;
    subtitle: string;
    deviceIdLabel: string;
    copyBtn: string;
    copiedBtn: string;
    codeLabel: string;
    codePlaceholder: string;
    activateBtn: string;
    activating: string;
    plansBtn: string;
    whatsappBtn: string;
    trialBtn: string;
    footerHint: string;
  }
> = {
  si: {
    titlePrefix: "සක්‍රිය කරන්න",
    subtitle: "කේතයක් ලබාගැනීමට ඔබගේ Device ID එක එවන්න, ඉන්පසු එය පහතින් paste කරන්න.",
    deviceIdLabel: "Device ID",
    copyBtn: "Copy Device ID",
    copiedBtn: "Copied",
    codeLabel: "Activation code",
    codePlaceholder: "ඔබට ලැබුණු Activation code එක මෙහි paste කරන්න...",
    activateBtn: "Activate",
    activating: "පරීක්ෂා කරමින්...",
    plansBtn: "මිල ගණන් බලන්න · View Plans & Prices",
    whatsappBtn: "WhatsApp හරහා Device ID එවන්න",
    trialBtn: "නොමිලේ අත්හදා බලන්න (Free Trial)",
    footerHint: "ඔබගේ නිර්මාණ. ඔබගේ පොත්හල. 1 License = 1 Device.",
  },
  en: {
    titlePrefix: "Activate",
    subtitle: "Send your Device ID to get a code, then paste it below.",
    deviceIdLabel: "Device ID",
    copyBtn: "Copy Device ID",
    copiedBtn: "Copied",
    codeLabel: "Activation code",
    codePlaceholder: "Paste your signed activation code here...",
    activateBtn: "Activate",
    activating: "Verifying...",
    plansBtn: "View Plans & Prices",
    whatsappBtn: "Send Device ID on WhatsApp",
    trialBtn: "Try Free Demo",
    footerHint: "Your designs. Your bookshop. 1 License = 1 Device.",
  },
  ta: {
    titlePrefix: "செயல்படுத்தவும்",
    subtitle: "குறியீட்டைப் பெற உங்கள் Device ID ஐ அனுப்பி, கீழே ஒட்டவும்.",
    deviceIdLabel: "Device ID",
    copyBtn: "Copy Device ID",
    copiedBtn: "Copied",
    codeLabel: "Activation code",
    codePlaceholder: "உங்கள் Activation code ஐ இங்கே ஒட்டவும்...",
    activateBtn: "Activate",
    activating: "சரிபார்க்கிறது...",
    plansBtn: "திட்டங்கள் & விலைகள் · View Plans",
    whatsappBtn: "WhatsApp மூலம் Device ID அனுப்பவும்",
    trialBtn: "இலவசமாக முயற்சிக்கவும்",
    footerHint: "உங்கள் வடிவமைப்புகள். உங்கள் புத்தகக்கடை.",
  },
};

export function ActivationScreen({
  brand,
  language,
  theme,
  initialError,
  onChangeLanguage,
  onToggleTheme,
  onActivated,
}: ActivationScreenProps) {
  const c = COPY[language];
  const [deviceId, setDeviceId] = useState("");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(initialError || "");
  const [submitting, setSubmitting] = useState(false);
  const [trialLoading, setTrialLoading] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);

  useEffect(() => {
    setError(initialError || "");
  }, [initialError]);

  useEffect(() => {
    getOrCreateDeviceId().then(setDeviceId);
  }, []);

  const handleCopy = async () => {
    if (!deviceId) return;
    try {
      await navigator.clipboard.writeText(deviceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = deviceId;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceId || !code.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/license/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId, activationCode: code }),
      });
      const data = (await res.json()) as { ok?: boolean; session?: UserSession; error?: string };
      if (!res.ok || !data.ok || !data.session) {
        setError(data.error || "Invalid license signature.");
        return;
      }
      onActivated(data.session);
    } catch {
      setError("Network error. Please check your internet connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartTrial = async () => {
    if (!deviceId) return;
    setTrialLoading(true);
    setError("");
    try {
      const res = await fetch("/api/license/trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId }),
      });
      const data = (await res.json()) as { ok?: boolean; session?: UserSession; error?: string };
      if (!res.ok || !data.ok || !data.session) {
        setError(data.error || "Trial mode is currently unavailable.");
        return;
      }
      onActivated(data.session);
    } catch {
      setError("Could not start demo mode. Check your connection.");
    } finally {
      setTrialLoading(false);
    }
  };

  const whatsappUrl = brand.whatsapp
    ? `https://wa.me/${brand.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
        `Hi, I need an activation code for ${brand.brandName}.\n\nDevice ID: ${deviceId}`
      )}`
    : "";

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-[#0f1d32] text-[#edf2f9] relative overflow-hidden">
      {/* Subtle radial accents */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-blue-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-[430px] rounded-2xl border border-[#243652] bg-[#14233b]/95 p-6 shadow-2xl backdrop-blur-xs">
        {/* Top controls */}
        <div className="flex items-center justify-between gap-2 mb-5">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#324a6e] bg-[#1b2d49] px-2.5 py-1.5">
            <Languages className="w-3.5 h-3.5 text-slate-300" />
            <select
              id="activation-language"
              name="language"
              aria-label="Language"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as AppLanguage)}
              className="bg-transparent text-xs font-semibold text-slate-100 outline-none cursor-pointer"
            >
              <option value="si" className="bg-[#14233b] text-white">සිංහල</option>
              <option value="en" className="bg-[#14233b] text-white">English</option>
              <option value="ta" className="bg-[#14233b] text-white">தமிழ்</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle studio theme"
            aria-label="Toggle theme"
            className="inline-flex items-center gap-1 rounded-lg border border-[#324a6e] bg-[#1b2d49] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-[#23395b] cursor-pointer"
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Heading */}
        <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-white">
          {language === "si" ? `${brand.brandName} ${c.titlePrefix}` : `${c.titlePrefix} ${brand.brandName}`}
        </h1>
        <p className="text-[13px] text-slate-300/90 mt-1.5 mb-5">{c.subtitle}</p>

        <form onSubmit={handleActivate} className="space-y-3.5">
          <div>
            <label htmlFor="activation-device-id" className="block text-xs font-semibold text-slate-300 mb-1.5">
              {c.deviceIdLabel}
            </label>
            <div
              id="activation-device-id"
              className="w-full rounded-xl border border-[#2c3f5a] bg-[#0e151f] px-3.5 py-3 font-mono text-[12.5px] font-bold text-slate-100 break-all select-all"
            >
              {deviceId || "Generating Device ID..."}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!deviceId}
            className="w-full h-11 rounded-xl border border-[#334457] bg-[#212b36] hover:bg-[#2a3644] text-sm font-bold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? c.copiedBtn : c.copyBtn}</span>
          </button>

          <div>
            <label htmlFor="activation-code-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
              {c.codeLabel}
            </label>
            <textarea
              id="activation-code-input"
              rows={4}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError("");
              }}
              placeholder={c.codePlaceholder}
              spellCheck={false}
              className="w-full rounded-xl border border-[#2c3f5a] bg-[#0e151f] px-3.5 py-2.5 font-mono text-[12px] leading-relaxed text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-y"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !deviceId || !code.trim()}
            className="w-full h-11 rounded-xl bg-[#4368a8] hover:bg-[#4e78c2] disabled:opacity-55 text-sm font-bold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            <span>{submitting ? c.activating : c.activateBtn}</span>
          </button>

          {error && (
            <div className="rounded-xl bg-[#fae8e8] border border-[#f2c4c4] px-3.5 py-2.5 text-[12.5px] font-medium text-[#b43636]">
              {error}
            </div>
          )}
        </form>

        {/* Secondary actions */}
        <div className="mt-4 pt-4 border-t border-[#243652] space-y-2.5">
          <button
            type="button"
            onClick={() => setPlansOpen(true)}
            className="w-full h-10 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/40 text-blue-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Tag className="w-4 h-4" />
            <span>{c.plansBtn}</span>
          </button>

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full h-10 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {c.whatsappBtn} {brand.phone ? `· ${brand.phone}` : ""}
              </span>
            </a>
          )}

          {brand.enableTrialMode && (
            <button
              type="button"
              onClick={handleStartTrial}
              disabled={trialLoading || !deviceId}
              className="w-full h-9 rounded-xl border border-[#324a6e] bg-[#182944] hover:bg-[#203659] text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              {trialLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{c.trialBtn}</span>
            </button>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-400">{c.footerHint}</p>
      </div>

      {/* Pricing Plans Modal */}
      {plansOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-4">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line-blue)] p-5 sm:p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setPlansOpen(false)}
              aria-label="Close pricing"
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-[var(--surface-input)] text-[var(--muted)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
              {brand.brandName.toUpperCase()} · PRICING PLANS
            </p>
            <h2 className="text-xl font-extrabold mt-0.5 mb-1">Choose Your Plan</h2>
            <p className="text-xs text-[var(--muted)] mb-4">
              Click any plan to send your selected tier, duration, device count &amp; Device ID directly on WhatsApp.
            </p>
            <PricingCardsPanel brand={brand} deviceId={deviceId} defaultTier="pro" compact />
          </div>
        </div>
      )}
    </div>
  );
}
