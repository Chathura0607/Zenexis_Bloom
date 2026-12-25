"use client";

import React, { useEffect, useState } from "react";
import { authenticateUser } from "@/lib/accounts";
import { UI_COPY } from "@/lib/i18n";
import { AppLanguage, BrandConfig, ThemeMode, UserSession } from "@/lib/types";
import { BookshopLogoIcon } from "../BrandMark";
import { AboutModal } from "../Modals";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Moon,
  ShieldCheck,
  Store,
  Sun,
  User,
  Wifi,
} from "lucide-react";

interface LoginScreenProps {
  brand: BrandConfig;
  language: AppLanguage;
  theme: ThemeMode;
  onChangeLanguage: (lang: AppLanguage) => void;
  onToggleTheme: () => void;
  onLoginSuccess: (session: UserSession) => void;
}

export function LoginScreen({
  brand,
  language,
  theme,
  onChangeLanguage,
  onToggleTheme,
  onLoginSuccess,
}: LoginScreenProps) {
  const t = UI_COPY[language];
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("zenexis-remembered-username");
    if (saved) setUsername(saved);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const session = authenticateUser(username, password);
    if (!session) {
      setError("Invalid username or password. Demo: T123 / 1234 or Pro: ZB100 / zenexis2026");
      return;
    }
    if (remember) {
      localStorage.setItem("zenexis-remembered-username", username.trim());
    } else {
      localStorage.removeItem("zenexis-remembered-username");
    }
    setError("");
    onLoginSuccess(session);
  };

  return (
    <div className="auth-page">
      {/* Decorative subtle circles */}
      <div className="auth-orb w-[460px] h-[460px] -top-32 -left-32" />
      <div className="auth-orb w-[520px] h-[520px] -bottom-40 -right-40" />

      <div className="auth-card">
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-4">
          <BookshopLogoIcon className="w-10 h-10 shrink-0" />
          <div>
            <div className="text-lg font-extrabold tracking-tight text-[var(--ink)]">{brand.brandName}</div>
            <div className="text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--brand)]">
              {brand.tagline}
            </div>
          </div>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--brand-soft)] text-[var(--brand-dark)] text-[10px] font-bold tracking-wider uppercase mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          {t.badge}
        </div>

        <h1 className="text-[24px] leading-snug font-extrabold text-[var(--ink)]">{t.welcomeTitle}</h1>
        <p className="text-xs text-[var(--muted)] mt-1 mb-5">{t.welcomeSubtitle}</p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="login-username" className="block text-xs font-semibold text-[var(--ink)] mb-1">
              {t.username}
            </label>
            <div className="auth-input-wrap">
              <User className="w-4 h-4 text-[var(--muted)] shrink-0" />
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="T123 / ZB100"
                className="w-full bg-transparent text-sm text-[var(--ink)] outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[var(--ink)] mb-1">
              {t.password}
            </label>
            <div className="auth-input-wrap">
              <KeyRound className="w-4 h-4 text-[var(--muted)] shrink-0" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full bg-transparent text-sm text-[var(--ink)] outline-none"
              />
              <button
                type="button"
                aria-label="Show password"
                onClick={() => setShowPassword((s) => !s)}
                className="p-1 text-[var(--muted)] hover:text-[var(--ink)]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded border-[var(--line-blue)] accent-[var(--primary-blue)]"
            />
            {t.rememberUsername}
          </label>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <button type="submit" disabled={!username.trim() || !password} className="auth-submit">
            <span>{t.signIn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Utility row */}
        <div className="mt-4 pt-3.5 border-t border-[var(--line-blue)] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
              <Wifi className="w-3.5 h-3.5" />
              {t.online}
            </span>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="inline-flex items-center gap-1 text-[var(--muted)] hover:text-[var(--ink)] font-medium"
            >
              <Info className="w-3.5 h-3.5" />
              {t.aboutMe}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              title="Toggle theme"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] text-[var(--ink)] hover:border-[var(--primary-blue)]"
            >
              {theme === "dark" ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
              <span>{theme === "dark" ? t.lightMode : t.darkMode}</span>
            </button>
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as AppLanguage)}
              className="px-2 py-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] text-[var(--ink)] outline-none"
            >
              <option value="si">සිංහල</option>
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
            </select>
          </div>
        </div>

        {/* Security Disclaimer */}
        <p className="mt-3 text-[10.5px] leading-relaxed text-[var(--muted)] text-center">{t.securityNote}</p>

        {/* Quick demo hint */}
        <div className="mt-3 p-2 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] text-[10.5px] text-[var(--muted)] text-center">
          Demo Trial: <strong className="text-[var(--ink)]">T123 / 1234</strong> · Full Pro:{" "}
          <strong className="text-[var(--ink)]">ZB100 / zenexis2026</strong>
        </div>
      </div>

      {/* Bottom footer pill */}
      <div className="relative z-10 mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface)]/80 border border-[var(--line-blue)] text-xs text-[var(--muted)] shadow-xs">
        <Store className="w-3.5 h-3.5 text-[var(--brand)]" />
        <span>{t.footerPill}</span>
      </div>

      <AboutModal brand={brand} open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
