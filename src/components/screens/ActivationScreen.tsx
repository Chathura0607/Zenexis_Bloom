"use client";

import React, { useEffect, useState } from "react";
import { getOrCreateDeviceId } from "@/lib/device";
import { AppLanguage, BrandConfig, ThemeMode, UserSession } from "@/lib/types";
import { StudioMarkIcon, ZenexisLogo } from "../BrandMark";
import { PricingCardsPanel } from "../PricingCardsPanel";
import { Check, Copy, Languages, Loader2, Mail, MessageCircle, Moon, Phone, ShieldCheck, Sun, Tag, X } from "lucide-react";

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
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-10 bg-[#0b1830] text-[#edf2f9] relative overflow-hidden">
      {/* Subtle radial accents */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-cyan-500/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 w-[560px] h-[560px] rounded-full bg-blue-600/12 blur-3xl" />

      <div className="relative z-10 w-full max-w-[440px] lg:max-w-[960px] grid grid-cols-1 lg:grid-cols-[1.08fr_430px] gap-6 lg:gap-10 items-center">
        {/* Desktop/Laptop Brand Showcase Column */}
        <div className="hidden lg:flex flex-col justify-between gap-6 p-2">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <StudioMarkIcon className="w-16 h-16 shrink-0 shadow-xl" />
              <div>
                <ZenexisLogo variant="light" className="h-9 w-auto mb-1" />
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-cyan-300">
                  {brand.brandName} · CREATIVE STUDIO
                </p>
              </div>
            </div>
            <h2 className="text-3xl font-extrabold leading-tight text-white">
              All-in-One Print &amp; Design Studio for Sri Lankan Bookshops, Teachers &amp; Parents.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Create school name stickers, notebook covers, alphabet picture cards, Grade 1–4 Environment sheets,
              certificates, CVs, official letters, number plates, notices &amp; A4 printouts — offline ready.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1 max-w-md text-xs">
              {[
                "295+ Real-Photo Templates",
                "Sinhala · English · Tamil",
                "Exact mm A4 PDF Printing",
                "100% Offline Ready PWA",
              ].map((feat) => (
                <div
                  key={feat}
                  className="flex items-center gap-2 rounded-xl border border-cyan-500/20 bg-white/5 px-3 py-2 text-slate-200 font-medium"
                >
                  <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#243652] bg-[#12223a]/80 p-4 max-w-md text-xs space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">Developed By</p>
            <p className="text-sm font-extrabold text-white">{brand.developerName || "Chathura Lakmina"}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300 pt-0.5">
              <a
                href={`tel:${(brand.developerPhone || "0770464448").replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1.5 hover:text-cyan-300"
              >
                <Phone className="w-3.5 h-3.5 text-cyan-400" />
                {brand.developerPhone || "0770464448"}
              </a>
              <a
                href={`mailto:${brand.developerEmail || "chathuulakmina@gmail.com"}`}
                className="inline-flex items-center gap-1.5 hover:text-cyan-300"
              >
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                {brand.developerEmail || "chathuulakmina@gmail.com"}
              </a>
            </div>
          </div>
        </div>

        {/* Activation Card */}
        <div className="w-full rounded-2xl border border-[#243652] bg-[#14233b]/95 p-5 sm:p-6 shadow-2xl backdrop-blur-xs">
          {/* Mobile / Tablet Brand Header */}
          <div className="flex lg:hidden items-center gap-3 pb-4 mb-4 border-b border-[#243652]">
            <StudioMarkIcon className="w-11 h-11 shrink-0" />
            <div>
              <ZenexisLogo variant="light" className="h-6 w-auto" />
              <p className="text-[9.5px] font-bold tracking-[0.16em] uppercase text-cyan-300 mt-0.5">
                {brand.brandName} · CREATIVE STUDIO
              </p>
            </div>
          </div>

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
        <div className="lg:hidden mt-3 pt-3 border-t border-[#243652] text-center text-[10.5px] text-slate-400 space-y-0.5">
          <p>
            Developed by <strong className="text-slate-200">{brand.developerName || "Chathura Lakmina"}</strong>
          </p>
          <p>
            {brand.developerPhone || "0770464448"} · {brand.developerEmail || "chathuulakmina@gmail.com"}
          </p>
        </div>
        </div>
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
