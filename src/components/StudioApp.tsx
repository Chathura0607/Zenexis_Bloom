"use client";

import React, { useEffect, useState } from "react";
import { getBrandConfig } from "@/lib/accounts";
import { getOrCreateDeviceId } from "@/lib/device";
import { UI_COPY } from "@/lib/i18n";
import { isProOnlyNav } from "@/lib/pricing";
import { getSettings, idbDelete, idbGetAll, idbPut, saveSettings } from "@/lib/storage";
import { FEATURED_TEMPLATES, createDesignFromTemplate } from "@/lib/templates";
import {
  AppLanguage,
  AppSettings,
  ArtAsset,
  BookshopOrder,
  BrandConfig,
  CVData,
  CustomPrintDesign,
  NavSectionId,
  NoticeDesign,
  SavedDesign,
  SavedDocument,
  SavedWorksheet,
  StickerDesign,
  StickerTemplate,
  UserSession,
} from "@/lib/types";
import { BookshopLogoIcon, StudioMarkIcon, ZenexisLogo } from "./BrandMark";
import { AboutModal, FullAccessModal, SupportFabModal, TrialWelcomeModal } from "./Modals";
import { A4PrintStudioScreen } from "./screens/A4PrintStudioScreen";
import { AlphabetPictureCardsScreen } from "./screens/AlphabetPictureCardsScreen";
import { BatchCsvStickersScreen } from "./screens/BatchCsvStickersScreen";
import { BlankFillableScreen } from "./screens/BlankFillableScreen";
import { CertificatesScreen } from "./screens/CertificatesScreen";
import { ColouringLibraryScreen } from "./screens/ColouringLibraryScreen";
import { CreateStickerScreen } from "./screens/CreateStickerScreen";
import { CustomPrintStudioScreen } from "./screens/CustomPrintStudioScreen";
import { CvBuilderScreen } from "./screens/CvBuilderScreen";
import { DesignsLibraryScreen } from "./screens/DesignsLibraryScreen";
import { DocumentsFormsScreen } from "./screens/DocumentsFormsScreen";
import { ActivationScreen } from "./screens/ActivationScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { IllustratedStickersScreen } from "./screens/IllustratedStickersScreen";
import { NotebookCoversScreen } from "./screens/NotebookCoversScreen";
import { NoticeTemplatesScreen } from "./screens/NoticeTemplatesScreen";
import { NumberPlatesScreen } from "./screens/NumberPlatesScreen";
import { OrderTrackerScreen } from "./screens/OrderTrackerScreen";
import { PassportPhotoScreen } from "./screens/PassportPhotoScreen";
import { PastPapersScreen } from "./screens/PastPapersScreen";
import { PhotoLabelsScreen } from "./screens/PhotoLabelsScreen";
import { PngAssetsScreen } from "./screens/PngAssetsScreen";
import { SchoolLogoLabelsScreen } from "./screens/SchoolLogoLabelsScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { SinhalaHodiyaScreen } from "./screens/SinhalaHodiyaScreen";
import { SubjectCardDesignerScreen } from "./screens/SubjectCardDesignerScreen";
import { SubjectOnlyScreen } from "./screens/SubjectOnlyScreen";
import { TemplatesScreen } from "./screens/TemplatesScreen";
import { WorksheetMakerScreen } from "./screens/WorksheetMakerScreen";
import {
  ArrowLeft,
  Award,
  Blocks,
  BookOpen,
  Briefcase,
  Camera,
  Car,
  ClipboardList,
  Clock,
  FileBadge2,
  FileSpreadsheet,
  FileText,
  FolderHeart,
  GraduationCap,
  Home,
  Image as ImageIcon,
  ImagePlus,
  Languages,
  LayoutGrid,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Palette,
  PenTool,
  Plus,
  Printer,
  Settings,
  Sparkles,
  Sticker,
  Sun,
  Tag,
  Wand2,
  X,
} from "lucide-react";

export function StudioApp() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [brand, setBrand] = useState<BrandConfig>(() => getBrandConfig());
  const [settings, setSettings] = useState<AppSettings>(() => getSettings("global"));
  const [activeNav, setActiveNav] = useState<NavSectionId>("home");
  const [history, setHistory] = useState<NavSectionId[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active Sticker Design + Undo Stack
  const [activeDesign, setActiveDesign] = useState<StickerDesign>(() =>
    createDesignFromTemplate(FEATURED_TEMPLATES[0], "sticker")
  );
  const [undoStack, setUndoStack] = useState<StickerDesign[]>([]);

  // IndexedDB Collections
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [customTemplates, setCustomTemplates] = useState<StickerTemplate[]>([]);
  const [customAssets, setCustomAssets] = useState<ArtAsset[]>([]);
  const [savedCvs, setSavedCvs] = useState<CVData[]>([]);
  const [savedWorksheets, setSavedWorksheets] = useState<SavedWorksheet[]>([]);
  const [savedDocs, setSavedDocs] = useState<SavedDocument[]>([]);
  const [savedNotices, setSavedNotices] = useState<NoticeDesign[]>([]);
  const [savedCustomPrints, setSavedCustomPrints] = useState<CustomPrintDesign[]>([]);
  const [orders, setOrders] = useState<BookshopOrder[]>([]);

  // Modals
  const [trialWelcomeOpen, setTrialWelcomeOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [upgradeModal, setUpgradeModal] = useState<{ open: boolean; reason?: string; defaultTier?: "pro" | "personal" }>({ open: false });
  const [authChecking, setAuthChecking] = useState(true);
  const [activationNotice, setActivationNotice] = useState("");

  // Apply theme & register offline Service Worker
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  // Fetch public brand settings from backend & verify device license session
  useEffect(() => {
    let cancelled = false;

    const syncBrandAndVerify = async (initial = false) => {
      try {
        const brandRes = await fetch("/api/config/public");
        if (brandRes.ok) {
          const data = (await brandRes.json()) as { brand?: BrandConfig };
          if (!cancelled && data.brand) setBrand(data.brand);
        }
      } catch {
        // Fallback to cached default brand
      }

      try {
        const deviceId = await getOrCreateDeviceId();
        const verifyRes = await fetch("/api/license/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deviceId }),
        });
        const vData = (await verifyRes.json()) as {
          active?: boolean;
          session?: UserSession;
          reason?: string;
          transient?: boolean;
        };
        if (cancelled) return;
        if (vData.active && vData.session) {
          setSession(vData.session);
          setActivationNotice("");
        } else if (!vData.transient) {
          setSession(null);
          if (vData.reason) setActivationNotice(vData.reason);
        }
      } catch {
        // Keep current session on transient offline state
      } finally {
        if (!cancelled && initial) setAuthChecking(false);
      }
    };

    syncBrandAndVerify(true);

    const interval = window.setInterval(() => syncBrandAndVerify(false), 5 * 60 * 1000);
    const onFocus = () => syncBrandAndVerify(false);
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  useEffect(() => {
    setSettings(getSettings(session?.storageSuffix || "global"));
    Promise.all([
      idbGetAll<SavedDesign>("designs"),
      idbGetAll<StickerTemplate>("templates"),
      idbGetAll<ArtAsset>("assets"),
      idbGetAll<CVData>("cvs"),
      idbGetAll<SavedWorksheet>("worksheets"),
      idbGetAll<SavedDocument>("documents"),
      idbGetAll<NoticeDesign>("notices"),
      idbGetAll<CustomPrintDesign>("customPrints"),
      idbGetAll<BookshopOrder>("orders"),
    ]).then(([d, t, a, cv, ws, doc, not, cp, ord]) => {
      setSavedDesigns(d.sort((x, y) => y.updatedAt - x.updatedAt));
      setCustomTemplates(t);
      setCustomAssets(a);
      setSavedCvs(cv.sort((x, y) => y.updatedAt - x.updatedAt));
      setSavedWorksheets(ws.sort((x, y) => y.updatedAt - x.updatedAt));
      setSavedDocs(doc.sort((x, y) => y.updatedAt - x.updatedAt));
      setSavedNotices(not.sort((x, y) => y.updatedAt - x.updatedAt));
      setSavedCustomPrints(cp.sort((x, y) => y.updatedAt - x.updatedAt));
      setOrders(ord.sort((x, y) => y.updatedAt - x.updatedAt));
    });
  }, [session?.storageSuffix]);

  const updateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(session?.storageSuffix || "global", next);
  };

  const navigate = (next: NavSectionId) => {
    if (next === activeNav) {
      setMobileMenuOpen(false);
      return;
    }
    setHistory((h) => [...h, activeNav]);
    setActiveNav(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setActiveNav(prev);
  };

  const changeActiveDesign = (next: StickerDesign, pushUndo = true) => {
    if (pushUndo) {
      setUndoStack((u) => [...u.slice(-14), activeDesign]);
    }
    setActiveDesign(next);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setActiveDesign(prev);
  };

  const handleSaveDesign = async (d: StickerDesign) => {
    const entry: SavedDesign = {
      id: d.id,
      title: d.title || d.studentName || "Untitled Sticker",
      design: { ...d, updatedAt: Date.now() },
      isFavourite: d.isFavourite,
      updatedAt: Date.now(),
    };
    await idbPut("designs", entry);
    setSavedDesigns((prev) => [entry, ...prev.filter((x) => x.id !== entry.id)]);
  };

  const handleSaveTemplate = async (d: StickerDesign) => {
    const tpl: StickerTemplate = {
      id: `custom-tpl-${Date.now()}`,
      name: `${d.title || "Custom"} Style`,
      category: "Existing templates",
      widthMm: d.widthMm,
      heightMm: d.heightMm,
      bgFillStyle: d.bgFillStyle,
      bgColor: d.bgColor,
      bgColor2: d.bgColor2,
      borderColor: d.borderColor,
      borderThicknessMm: d.borderThicknessMm,
      borderStyle: d.borderStyle,
      borderRadiusPx: d.borderRadiusPx,
      accentColor: d.accentColor,
      textColor: d.fields.name.color,
      pattern: d.pattern,
      assetIds: d.decorations.map((dec) => dec.assetId).filter((id): id is string => Boolean(id)),
      isCustom: true,
    };
    await idbPut("templates", tpl);
    setCustomTemplates((prev) => [tpl, ...prev]);
  };

  if (authChecking) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#0f1d32] text-slate-200 text-sm font-medium">
        Verifying device license...
      </div>
    );
  }

  if (!session) {
    return (
      <ActivationScreen
        brand={brand}
        language={settings.language}
        theme={settings.theme}
        initialError={activationNotice}
        onChangeLanguage={(lang) => updateSettings({ ...settings, language: lang })}
        onToggleTheme={() => updateSettings({ ...settings, theme: settings.theme === "light" ? "dark" : "light" })}
        onActivated={(s) => {
          setSession(s);
          setActivationNotice("");
          setActiveNav("home");
          setHistory([]);
          if (s.role === "trial") setTrialWelcomeOpen(true);
        }}
      />
    );
  }

  const t = UI_COPY[settings.language];
  const isTrial = session.role === "trial";
  const isPersonal = session.role === "full" && session.tier === "personal";

  const navigateWithTierCheck = (next: NavSectionId) => {
    if (isPersonal && isProOnlyNav(next)) {
      setUpgradeModal({
        open: true,
        defaultTier: "pro",
        reason: "Bookshop Pro required for Certificates, CVs, Letters, Notices, Passport Photos & Shop Tools",
      });
      setMobileMenuOpen(false);
      return;
    }
    navigate(next);
  };

  const NAV_GROUPS: {
    label: string;
    items: { id: NavSectionId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string; locked?: boolean }[];
  }[] = [
    {
      label: t.groups.workspace,
      items: [
        { id: "home", label: t.nav.home, icon: Home },
        { id: "create-sticker", label: t.nav.createSticker, icon: Sticker },
        { id: "templates", label: t.nav.templates, icon: LayoutGrid },
        { id: "illustrated-stickers", label: t.nav.illustratedStickers, icon: ImagePlus },
        { id: "notebook-covers", label: t.nav.notebookCovers, icon: BookOpen },
        { id: "subject-only", label: t.nav.subjectOnly, icon: Tag },
        { id: "subject-cards", label: t.nav.subjectCards, icon: Sparkles },
        { id: "photo-labels", label: t.nav.photoLabels, icon: Camera },
        { id: "school-logo-labels", label: t.nav.schoolLogoLabels, icon: Award },
        { id: "blank-fillable", label: t.nav.blankFillable, icon: PenTool },
        { id: "certificates", label: t.nav.certificates, icon: FileBadge2, locked: isPersonal },
        { id: "number-plates", label: t.nav.numberPlates, icon: Car, locked: isPersonal },
      ],
    },
    {
      label: t.groups.learning,
      items: [
        { id: "alphabet-cards", label: t.nav.alphabetCards, icon: Blocks },
        { id: "worksheet-maker", label: t.nav.worksheetMaker, icon: BookOpen },
      ],
    },
    {
      label: t.groups.library,
      items: [
        { id: "recent-designs", label: t.nav.recentDesigns, icon: Clock, badge: savedDesigns.length ? String(Math.min(10, savedDesigns.length)) : undefined },
        { id: "saved-designs", label: t.nav.savedDesigns, icon: FolderHeart },
        { id: "png-assets", label: t.nav.pngAssets, icon: ImageIcon },
        { id: "colouring-library", label: t.nav.colouringLibrary, icon: Palette },
        { id: "past-papers", label: t.nav.pastPapers, icon: FileSpreadsheet, locked: isTrial || isPersonal },
        { id: "grade-6-9-papers", label: t.nav.grade69Papers, icon: GraduationCap, locked: isTrial || isPersonal },
        { id: "cv-builder", label: t.nav.cvBuilder, icon: Briefcase, locked: isPersonal },
        { id: "documents-forms", label: t.nav.documentsForms, icon: FileText, locked: isPersonal },
      ],
    },
    {
      label: t.groups.production,
      items: [
        { id: "a4-print-studio", label: t.nav.a4PrintStudio, icon: Printer },
        {
          id: "batch-csv-stickers",
          label: settings.language === "si" ? "CSV බැච් ස්ටිකර්" : settings.language === "ta" ? "CSV தொகுதி" : "Batch CSV Stickers",
          icon: FileSpreadsheet,
          locked: isPersonal,
        },
        { id: "notice-templates", label: t.nav.noticeTemplates, icon: Megaphone, locked: isPersonal },
        { id: "passport-photo", label: t.nav.passportPhoto, icon: Camera, locked: isPersonal },
        {
          id: "order-tracker",
          label: t.nav.orderTracker,
          icon: ClipboardList,
          locked: isPersonal,
          badge: orders.filter((o) => o.status !== "delivered").length
            ? String(orders.filter((o) => o.status !== "delivered").length)
            : undefined,
        },
        { id: "sinhala-hodiya", label: t.nav.sinhalaHodiya, icon: Languages },
        { id: "custom-print-studio", label: t.nav.customPrintStudio, icon: Wand2, locked: isPersonal },
      ],
    },
    {
      label: t.groups.preferences,
      items: [{ id: "settings", label: t.nav.settings, icon: Settings }],
    },
  ];

  const currentNavTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeNav)?.label || t.nav.home;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center justify-between gap-2 px-2 pb-4 border-b border-[var(--line-blue)]">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <BookshopLogoIcon className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <ZenexisLogo className="h-5 w-auto max-w-[120px]" />
              <p className="text-[11px] font-extrabold leading-tight mt-0.5 truncate">{brand.brandName}</p>
            </div>
          </div>
          <p className="text-[9.5px] font-bold tracking-[0.16em] uppercase text-[var(--brand)] pl-10">
            CREATIVE STUDIO
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close menu"
          className="lg:hidden p-1 rounded-lg hover:bg-[var(--surface-input)] shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 py-3 space-y-4 overflow-y-auto">
        {NAV_GROUPS.map((grp) => (
          <div key={grp.label}>
            <p className="px-2.5 text-[10px] font-bold tracking-widest uppercase text-[var(--muted)] mb-1">
              {grp.label}
            </p>
            <div className="space-y-0.5">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateWithTierCheck(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--primary-blue)] text-white font-semibold shadow-xs"
                        : "text-[var(--ink)] hover:bg-[var(--surface-input)]"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          active ? "bg-white/20 text-white" : "bg-[var(--brand-soft)] text-[var(--brand-dark)]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.locked && (
                      <span title={t.fullAccessRequired}>
                        <Lock className="w-3.5 h-3.5 opacity-70 shrink-0" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Offline Pill */}
      <div className="pt-3 border-t border-[var(--line-blue)]">
        <div className="px-3 py-2 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-dark)] text-[11px] font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="truncate">{t.worksOffline}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="auth-app-shell">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:block sidebar">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[264px] bg-[var(--surface)] h-full p-4 shadow-2xl overflow-y-auto">{sidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="main-column">
        {/* Account Utility Bar */}
        <div className="no-print bg-[var(--surface)] border-b border-[var(--line-blue)] px-4 sm:px-7 py-1.5 flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-[var(--ink)]">{session.displayName}</span>
            <span className="px-2 py-0.5 rounded-full bg-[var(--surface-input)] border border-[var(--line-blue)] font-mono font-bold">
              {session.username}
            </span>
            {session.role === "full" && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  isPersonal
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                    : "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30"
                }`}
              >
                {isPersonal ? "PERSONAL" : "PRO"} · {session.maxDevices === 2 ? "2 Dev" : "1 Dev"}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {(isTrial || isPersonal) && (
              <button
                type="button"
                onClick={() =>
                  setUpgradeModal({
                    open: true,
                    defaultTier: "pro",
                    reason: isPersonal ? "Upgrade to Bookshop Pro" : "View Plans & Activate Key",
                  })
                }
                className="text-[var(--primary-blue)] font-bold hover:underline cursor-pointer"
              >
                {isPersonal ? "Upgrade to Pro" : "Plans & Activate"}
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/license/logout", { method: "POST" }).catch(() => undefined);
                setSession(null);
              }}
              className="inline-flex items-center gap-1 text-[var(--muted)] hover:text-rose-600 font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.signOut}
            </button>
          </div>
        </div>

        {/* Trial Marquee Banner */}
        {isTrial && (
          <div className="no-print trial-notice">
            <div className="trial-marquee-track">
              {[0, 1].map((dup) => (
                <React.Fragment key={dup}>
                  <span>
                    🎉 {t.trialBannerPrefix} Personal from Rs. {brand.personalMonthlyPrice.toLocaleString()}/mo · Bookshop Pro Rs.{" "}
                    {brand.monthlyPrice.toLocaleString()}/mo or Rs. {brand.yearlyPrice.toLocaleString()}/yr · WhatsApp: {brand.phone}
                  </span>
                  <span>
                    🌸 නොමිලේ අත්හදා බැලීමේ කාලය — Personal (ගුරුවරුන්/දෙමාපියන්) Rs.{" "}
                    {brand.personalYearlyPrice.toLocaleString()}/yr · Bookshop Pro Rs. {brand.yearlyPrice.toLocaleString()}/yr ({brand.phone})
                  </span>
                  <span>
                    ✨ இலவச சோதனை முறை — Personal Rs. {brand.personalMonthlyPrice.toLocaleString()}/mo · Pro Rs. {brand.yearlyPrice.toLocaleString()}/yr ({brand.phone})
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Topbar */}
        <header className="no-print topbar">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--line-blue)]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={goBack}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[var(--line-blue)] text-xs font-semibold disabled:opacity-40 hover:bg-[var(--surface-input)] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.back}
            </button>
            <div className="text-xs truncate">
              <span className="text-[var(--muted)]">{t.yourBookshop} / </span>
              <span className="font-bold">{currentNavTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                updateSettings({ ...settings, theme: settings.theme === "light" ? "dark" : "light" })
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs font-semibold cursor-pointer"
            >
              {settings.theme === "dark" ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{settings.theme === "dark" ? t.lightMode : t.darkMode}</span>
            </button>

            <select
              id="studio-language"
              name="language"
              aria-label="Language"
              value={settings.language}
              onChange={(e) => updateSettings({ ...settings, language: e.target.value as AppLanguage })}
              className="h-8 px-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs font-semibold outline-none"
            >
              <option value="si">සිංහල</option>
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
            </select>

            <button
              type="button"
              onClick={() => {
                changeActiveDesign(createDesignFromTemplate(FEATURED_TEMPLATES[0], "sticker"));
                navigate("create-sticker");
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.newDesign}</span>
            </button>
          </div>
        </header>

        {/* Active Screen Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 pb-24 max-w-[1600px] w-full mx-auto">
          {activeNav === "home" && (
            <HomeScreen
              brand={brand}
              language={settings.language}
              recentDesigns={savedDesigns}
              onNavigate={navigateWithTierCheck}
              onCreateSticker={(mode, tpl) => {
                const baseTpl =
                  tpl ||
                  (mode === "cover"
                    ? FEATURED_TEMPLATES.find((t) => t.category === "Notebook covers")!
                    : FEATURED_TEMPLATES[0]);
                changeActiveDesign(createDesignFromTemplate(baseTpl, mode));
                navigate("create-sticker");
              }}
              onOpenSavedDesign={(sd) => {
                changeActiveDesign(sd.design, false);
                navigate("create-sticker");
              }}
            />
          )}

          {activeNav === "create-sticker" && (
            <CreateStickerScreen
              design={activeDesign}
              typingMode={settings.typingMode}
              customSubjects={settings.customSubjects}
              customAssets={customAssets}
              isTrial={isTrial}
              onChangeDesign={changeActiveDesign}
              onUndo={handleUndo}
              canUndo={undoStack.length > 0}
              onSaveDesign={handleSaveDesign}
              onSaveTemplate={handleSaveTemplate}
              onNavigate={navigateWithTierCheck}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "templates" && (
            <TemplatesScreen
              customTemplates={customTemplates}
              onChooseTemplate={(tpl) => {
                changeActiveDesign(createDesignFromTemplate(tpl, tpl.category === "Notebook covers" ? "cover" : "sticker"));
                navigate("create-sticker");
              }}
              onApplyToCurrent={(tpl) => {
                const next = createDesignFromTemplate(tpl, activeDesign.mode);
                changeActiveDesign({
                  ...next,
                  id: activeDesign.id,
                  studentName: activeDesign.studentName,
                  schoolName: activeDesign.schoolName,
                  grade: activeDesign.grade,
                  classDivision: activeDesign.classDivision,
                  subjects: activeDesign.subjects,
                });
                navigate("create-sticker");
              }}
              onDuplicateTemplate={async (tpl) => {
                const dup: StickerTemplate = { ...tpl, id: `dup-${Date.now()}`, name: `${tpl.name} Copy`, isCustom: true };
                await idbPut("templates", dup);
                setCustomTemplates((prev) => [dup, ...prev]);
              }}
              onNewBlankBW={() => {
                const bw = FEATURED_TEMPLATES.find((t) => t.id === "plain-black-70x31")!;
                changeActiveDesign(createDesignFromTemplate(bw, "sticker"));
                navigate("create-sticker");
              }}
            />
          )}

          {activeNav === "subject-only" && (
            <SubjectOnlyScreen
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
              onSendToA4Print={(d) => {
                changeActiveDesign(d);
                navigate("a4-print-studio");
              }}
            />
          )}

          {activeNav === "subject-cards" && (
            <SubjectCardDesignerScreen
              onEditCardsInStudio={(d) => {
                changeActiveDesign(d);
                navigate("create-sticker");
              }}
              onPrintCards={(d) => {
                changeActiveDesign(d);
                navigate("a4-print-studio");
              }}
            />
          )}

          {activeNav === "photo-labels" && (
            <PhotoLabelsScreen
              typingMode={settings.typingMode}
              onPreviewA4={(d) => {
                changeActiveDesign(d);
                navigate("a4-print-studio");
              }}
            />
          )}

          {activeNav === "school-logo-labels" && (
            <SchoolLogoLabelsScreen
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
              onPreviewA4={(d) => {
                changeActiveDesign(d);
                navigate("a4-print-studio");
              }}
            />
          )}

          {activeNav === "blank-fillable" && (
            <BlankFillableScreen
              onPreviewA4={(d) => {
                changeActiveDesign(d);
                navigate("a4-print-studio");
              }}
            />
          )}

          {activeNav === "batch-csv-stickers" && !isPersonal && (
            <BatchCsvStickersScreen
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
              onSendToA4Print={(d) => {
                changeActiveDesign(d);
                navigate("a4-print-studio");
              }}
            />
          )}

          {activeNav === "alphabet-cards" && (
            <AlphabetPictureCardsScreen
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "worksheet-maker" && (
            <WorksheetMakerScreen
              savedWorksheets={savedWorksheets}
              isTrial={isTrial}
              onSaveWorksheet={async (ws) => {
                await idbPut("worksheets", ws);
                setSavedWorksheets((prev) => [ws, ...prev.filter((x) => x.id !== ws.id)]);
              }}
              onDeleteWorksheet={async (id) => {
                await idbDelete("worksheets", id);
                setSavedWorksheets((prev) => prev.filter((x) => x.id !== id));
              }}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {(activeNav === "recent-designs" || activeNav === "saved-designs") && (
            <DesignsLibraryScreen
              mode={activeNav === "recent-designs" ? "recent" : "saved"}
              designs={savedDesigns}
              onOpenDesign={(sd) => {
                changeActiveDesign(sd.design, false);
                navigate("create-sticker");
              }}
              onToggleFav={async (id) => {
                const target = savedDesigns.find((x) => x.id === id);
                if (!target) return;
                const updated = { ...target, isFavourite: !target.isFavourite };
                await idbPut("designs", updated);
                setSavedDesigns((prev) => prev.map((x) => (x.id === id ? updated : x)));
              }}
              onRename={async (id, newTitle) => {
                const target = savedDesigns.find((x) => x.id === id);
                if (!target) return;
                const updated = { ...target, title: newTitle, design: { ...target.design, title: newTitle } };
                await idbPut("designs", updated);
                setSavedDesigns((prev) => prev.map((x) => (x.id === id ? updated : x)));
              }}
              onDuplicate={async (sd) => {
                const dup: SavedDesign = {
                  ...sd,
                  id: `dup-${Date.now()}`,
                  title: `${sd.title} Copy`,
                  updatedAt: Date.now(),
                };
                await idbPut("designs", dup);
                setSavedDesigns((prev) => [dup, ...prev]);
              }}
              onDelete={async (id) => {
                await idbDelete("designs", id);
                setSavedDesigns((prev) => prev.filter((x) => x.id !== id));
              }}
              onImportJson={async (sd) => {
                await idbPut("designs", sd);
                setSavedDesigns((prev) => [sd, ...prev]);
              }}
            />
          )}

          {activeNav === "png-assets" && (
            <PngAssetsScreen
              customAssets={customAssets}
              onAddCustomAsset={async (asset) => {
                await idbPut("assets", asset);
                setCustomAssets((prev) => [asset, ...prev]);
              }}
              onDeleteCustomAsset={async (id) => {
                await idbDelete("assets", id);
                setCustomAssets((prev) => prev.filter((x) => x.id !== id));
              }}
              onAddToSticker={(asset, pos) => {
                changeActiveDesign({
                  ...activeDesign,
                  decorations: [
                    ...activeDesign.decorations,
                    {
                      id: `dec-${Date.now()}`,
                      assetId: asset.id,
                      src: asset.src,
                      x: pos.x,
                      y: pos.y,
                      size: 46,
                      rotation: 0,
                      zIndex: activeDesign.decorations.length + 1,
                    },
                  ],
                });
              }}
            />
          )}

          {activeNav === "colouring-library" && (
            <ColouringLibraryScreen
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {(activeNav === "past-papers" || activeNav === "grade-6-9-papers") && !isPersonal && (
            <PastPapersScreen
              mode={activeNav === "grade-6-9-papers" ? "grade-6-9" : "past-papers"}
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "cv-builder" && !isPersonal && (
            <CvBuilderScreen
              savedCvs={savedCvs}
              isTrial={isTrial}
              onSaveCv={async (cv) => {
                await idbPut("cvs", cv);
                setSavedCvs((prev) => [cv, ...prev.filter((x) => x.id !== cv.id)]);
              }}
              onDeleteCv={async (id) => {
                await idbDelete("cvs", id);
                setSavedCvs((prev) => prev.filter((x) => x.id !== id));
              }}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "documents-forms" && !isPersonal && (
            <DocumentsFormsScreen
              savedDocs={savedDocs}
              isTrial={isTrial}
              onSaveDoc={async (doc) => {
                await idbPut("documents", doc);
                setSavedDocs((prev) => [doc, ...prev.filter((x) => x.id !== doc.id)]);
              }}
              onDeleteDoc={async (id) => {
                await idbDelete("documents", id);
                setSavedDocs((prev) => prev.filter((x) => x.id !== id));
              }}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "a4-print-studio" && (
            <A4PrintStudioScreen
              design={activeDesign}
              isTrial={isTrial}
              onChangeDesign={(d) => changeActiveDesign(d)}
              onBackToEditor={() => navigate("create-sticker")}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "notice-templates" && !isPersonal && (
            <NoticeTemplatesScreen
              savedNotices={savedNotices}
              isTrial={isTrial}
              onSaveNotice={async (n) => {
                await idbPut("notices", n);
                setSavedNotices((prev) => [n, ...prev.filter((x) => x.id !== n.id)]);
              }}
              onDeleteNotice={async (id) => {
                await idbDelete("notices", id);
                setSavedNotices((prev) => prev.filter((x) => x.id !== id));
              }}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "passport-photo" && !isPersonal && (
            <PassportPhotoScreen
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "order-tracker" && !isPersonal && (
            <OrderTrackerScreen
              orders={orders}
              brandName={brand.brandName}
              onSaveOrder={async (order) => {
                await idbPut("orders", order);
                setOrders((prev) => [order, ...prev.filter((x) => x.id !== order.id)]);
              }}
              onDeleteOrder={async (id) => {
                await idbDelete("orders", id);
                setOrders((prev) => prev.filter((x) => x.id !== id));
              }}
            />
          )}

          {activeNav === "sinhala-hodiya" && (
            <SinhalaHodiyaScreen
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "custom-print-studio" && !isPersonal && (
            <CustomPrintStudioScreen
              savedCustomPrints={savedCustomPrints}
              isTrial={isTrial}
              onSaveCustomPrint={async (cp) => {
                await idbPut("customPrints", cp);
                setSavedCustomPrints((prev) => [cp, ...prev.filter((x) => x.id !== cp.id)]);
              }}
              onDeleteCustomPrint={async (id) => {
                await idbDelete("customPrints", id);
                setSavedCustomPrints((prev) => prev.filter((x) => x.id !== id));
              }}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "illustrated-stickers" && (
            <IllustratedStickersScreen
              language={settings.language}
              onSelectTemplate={(tpl, presetMode) => {
                const next = createDesignFromTemplate(tpl, "sticker");
                if (presetMode === "subject-only") {
                  next.fields.name.visible = false;
                  next.fields.school.visible = false;
                  next.fields.grade.visible = false;
                  next.fields.subject.visible = true;
                } else if (presetMode === "name-only") {
                  next.fields.subject.visible = false;
                  next.fields.school.visible = false;
                }
                changeActiveDesign(next);
                navigate("create-sticker");
              }}
            />
          )}

          {activeNav === "notebook-covers" && (
            <NotebookCoversScreen
              language={settings.language}
              onSelectCover={(tpl) => {
                changeActiveDesign(createDesignFromTemplate(tpl, "cover"));
                navigate("create-sticker");
              }}
            />
          )}

          {activeNav === "certificates" && !isPersonal && (
            <CertificatesScreen
              language={settings.language}
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "number-plates" && !isPersonal && (
            <NumberPlatesScreen
              language={settings.language}
              isTrial={isTrial}
              onRequestUpgrade={(reason) => setUpgradeModal({ open: true, reason })}
            />
          )}

          {activeNav === "settings" && (
            <SettingsScreen
              session={session}
              settings={settings}
              brand={brand}
              onChangeSettings={updateSettings}
              onChangeBrand={setBrand}
              onOpenActivateModal={() => setUpgradeModal({ open: true, reason: "Activate License Key" })}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="no-print border-t border-[var(--line-blue)] bg-[var(--surface)] px-4 sm:px-6 lg:px-8 py-4 pb-6 pr-24 sm:pr-24 lg:pr-28 text-xs text-[var(--muted)] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <StudioMarkIcon className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-[var(--ink)]">{brand.brandName}</span>
                <span className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-[var(--brand)]">
                  CREATIVE STUDIO
                </span>
              </div>
              <p className="text-[11px] mt-0.5">
                © 2027 {brand.brandName} · Developed by{" "}
                <strong className="text-[var(--ink)]">{brand.developerName || "Chathura Lakmina"}</strong>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
            <a
              href={`tel:${(brand.developerPhone || "0770464448").replace(/\s+/g, "")}`}
              className="hover:text-[var(--primary-blue)] font-semibold"
              title="Developer Contact"
            >
              Dev: {brand.developerPhone || "0770464448"}
            </a>
            <a
              href={`mailto:${brand.developerEmail || "chathuulakmina@gmail.com"}`}
              className="hover:text-[var(--primary-blue)]"
            >
              {brand.developerEmail || "chathuulakmina@gmail.com"}
            </a>
            <span className="hidden sm:inline opacity-40">|</span>
            <a
              href={`https://wa.me/${(brand.whatsapp || "94711120945").replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-emerald-600 font-semibold"
            >
              Support: {brand.phone}
            </a>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="text-[var(--primary-blue)] font-bold hover:underline cursor-pointer"
            >
              About
            </button>
          </div>
        </footer>
      </div>

      {/* Modals & Support FAB */}
      <AboutModal brand={brand} open={aboutOpen} onClose={() => setAboutOpen(false)} />

      <TrialWelcomeModal
        brand={brand}
        username={session.username}
        open={trialWelcomeOpen}
        onClose={() => setTrialWelcomeOpen(false)}
        onOpenActivate={() => setUpgradeModal({ open: true, reason: "Activate Full Access" })}
      />

      <FullAccessModal
        brand={brand}
        deviceId={session.deviceId}
        defaultTier={upgradeModal.defaultTier || "pro"}
        open={upgradeModal.open}
        reason={upgradeModal.reason}
        onClose={() => setUpgradeModal({ open: false })}
        onActivated={(newSession) => {
          setSession(newSession);
        }}
      />

      <SupportFabModal brand={brand} />
    </div>
  );
}
