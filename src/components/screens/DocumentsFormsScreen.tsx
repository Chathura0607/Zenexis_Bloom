"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { downloadCanvasPng } from "@/lib/canvasHelpers";
import {
  exportLetterToPdf,
  printLetterPages,
  renderLetterPages,
} from "@/lib/letterRenderer";
import {
  LETTER_ACCENT_SWATCHES,
  LETTER_CATEGORIES,
  LETTER_FONT_OPTIONS,
  LETTER_MARGIN_PRESETS,
  LETTER_PAGE_SIZES,
  LETTER_STYLES,
  LETTER_TEMPLATES_32,
  LetterLang,
  LetterLineItem,
  LetterMarginPresetId,
  LetterPageSizeId,
  LetterRenderConfig,
  LetterStyleId,
  LetterTemplateDef,
} from "@/lib/letterTemplatesData";
import {
  SINHALA_QUICK_KEYS,
  TAMIL_QUICK_KEYS,
  singlishToSinhala,
} from "@/lib/singlish";
import { SavedDocument } from "@/lib/types";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Keyboard,
  LayoutTemplate,
  PenTool,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
} from "lucide-react";

interface DocumentsFormsScreenProps {
  savedDocs: SavedDocument[];
  isTrial: boolean;
  onSaveDoc: (doc: SavedDocument) => void;
  onDeleteDoc?: (id: string) => void;
  onRequestUpgrade: (reason: string) => void;
}

type EditorTab = "templates" | "editor" | "style" | "sign";

function LetterStyleThumb({
  styleId,
  accent,
}: {
  styleId: LetterStyleId;
  accent: string;
}) {
  return (
    <div className="w-full h-16 rounded-md bg-white border border-slate-200 overflow-hidden relative p-1.5 flex flex-col gap-1">
      {styleId === "executive-band" && (
        <div className="absolute inset-x-0 top-0 h-4" style={{ backgroundColor: accent }} />
      )}
      {styleId === "sidebar-accent" && (
        <div className="absolute inset-y-0 left-0 w-1.5" style={{ backgroundColor: accent }} />
      )}
      {styleId === "framed-formal" && (
        <div
          className="absolute inset-1 border rounded-xs pointer-events-none"
          style={{ borderColor: accent }}
        />
      )}
      {styleId === "classic-official" && (
        <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: accent }} />
      )}
      {styleId === "government-lk" && (
        <div className="flex flex-col items-center gap-0.5 mb-0.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accent }} />
          <div className="h-0.5 w-3/4 rounded-full" style={{ backgroundColor: accent }} />
        </div>
      )}

      <div
        className={`space-y-1 ${styleId === "executive-band" ? "mt-4" : ""} ${
          styleId === "sidebar-accent" ? "ml-2" : ""
        } ${styleId === "framed-formal" ? "p-1" : ""}`}
      >
        {styleId !== "government-lk" && styleId !== "executive-band" && (
          <div className="h-1 w-1/2 rounded-full" style={{ backgroundColor: styleId === "minimal-clean" ? "#0f172a" : accent }} />
        )}
        <div className="h-0.5 w-full bg-slate-200 rounded-full" />
        <div className="h-0.5 w-11/12 bg-slate-200 rounded-full" />
        <div className="h-0.5 w-4/5 bg-slate-200 rounded-full" />
        <div className="h-0.5 w-1/3 bg-slate-400 rounded-full mt-1" />
      </div>
    </div>
  );
}

function getTplTitle(tpl: LetterTemplateDef, lang: LetterLang): string {
  if (lang === "si") return tpl.titleSi;
  if (lang === "ta") return tpl.titleTa;
  return tpl.titleEn;
}

function defaultFontForLang(lang: LetterLang): string {
  if (lang === "si") return "Noto Sans Sinhala";
  if (lang === "ta") return "Noto Sans Tamil";
  return "Inter";
}

function interpolateBody(
  tpl: LetterTemplateDef,
  lang: LetterLang,
  fields: Record<string, string>
): string {
  const raw = lang === "si" ? tpl.bodySi : lang === "ta" ? tpl.bodyTa : tpl.bodyEn;
  return raw
    .replaceAll("{{date}}", fields.date)
    .replaceAll("{{sender}}", fields.sender)
    .replaceAll("{{senderTitle}}", fields.senderTitle)
    .replaceAll("{{nic}}", fields.nic)
    .replaceAll("{{phone}}", fields.phone)
    .replaceAll("{{email}}", fields.email)
    .replaceAll("{{address}}", fields.address)
    .replaceAll("{{recipient}}", fields.recipient)
    .replaceAll("{{recipientAddress}}", fields.recipientAddress)
    .replaceAll("{{subject}}", fields.subject)
    .replaceAll("{{details}}", fields.details);
}

const DEFAULT_LOCALE_FIELDS: Record<
  LetterLang,
  { recipient: string; recipientAddress: string; subject: string; details: string }
> = {
  si: {
    recipient: "ප්‍රාදේශීය ලේකම්තුමා",
    recipientAddress: "ගම්පහ",
    subject: "නිල ඉල්ලීම",
    details: "අදාළ ලේඛන හා නිර්දේශය හැකි ඉක්මනින් ලබා ගැනීම",
  },
  en: {
    recipient: "Divisional Secretary",
    recipientAddress: "Gampaha",
    subject: "Official Request",
    details: "issuing the required confirmation and supporting documents at your earliest convenience",
  },
  ta: {
    recipient: "பிரதேச செயலாளர்",
    recipientAddress: "கம்பஹா",
    subject: "அதிகாரப்பூர்வ கோரிக்கை",
    details: "தேவையான சான்றிதழ் மற்றும் ஆவணங்களை விரைவில் வழங்குதல்",
  },
};

export function DocumentsFormsScreen({
  savedDocs,
  isTrial,
  onSaveDoc,
  onDeleteDoc,
  onRequestUpgrade,
}: DocumentsFormsScreenProps) {
  const [lang, setLang] = useState<LetterLang>("si");
  const [tab, setTab] = useState<EditorTab>("editor");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [activeTpl, setActiveTpl] = useState<LetterTemplateDef>(LETTER_TEMPLATES_32[0]);

  // Document layout & typography settings
  const [pageSize, setPageSize] = useState<LetterPageSizeId>("A4");
  const [marginPreset, setMarginPreset] = useState<LetterMarginPresetId>("official");
  const [styleId, setStyleId] = useState<LetterStyleId>("classic-official");
  const [fontFamily, setFontFamily] = useState("Noto Sans Sinhala");
  const [fontSizePt, setFontSizePt] = useState(11);
  const [lineHeight, setLineHeight] = useState(1.52);
  const [bodyAlign, setBodyAlign] = useState<"left" | "justify">("justify");
  const [accentColor, setAccentColor] = useState("#1e3a8a");
  const [showLetterhead, setShowLetterhead] = useState(false);
  const [showEmblem, setShowEmblem] = useState(false);
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgTagline, setOrgTagline] = useState("");
  const [signatureDataUrl, setSignatureDataUrl] = useState("");

  // Fields
  const [fields, setFields] = useState({
    date: new Date().toISOString().slice(0, 10),
    refNo: "",
    yourRefNo: "",
    sender: "A.B.C. Perera",
    senderTitle: "",
    nic: "199512345678",
    phone: "077 123 4567",
    email: "",
    address: "No. 15, Main Street, Gampaha",
    recipient: DEFAULT_LOCALE_FIELDS.si.recipient,
    recipientAddress: DEFAULT_LOCALE_FIELDS.si.recipientAddress,
    subject: DEFAULT_LOCALE_FIELDS.si.subject,
    details: DEFAULT_LOCALE_FIELDS.si.details,
    invoiceNo: "INV-2026-001",
    businessName: "Your Business / Shop Name",
    ccText: "",
    attachmentsText: "",
  });

  const [lineItems, setLineItems] = useState<LetterLineItem[]>([
    { desc: "Name Stickers (A4 Sheet)", qty: 2, unitPrice: 250 },
    { desc: "A4 Colour Printout", qty: 5, unitPrice: 80 },
  ]);

  const [customBody, setCustomBody] = useState<string | null>(null);
  const [singlishDraft, setSinglishDraft] = useState("");
  const [showKeyPad, setShowKeyPad] = useState<"none" | "si" | "ta">("none");

  const [rendering, setRendering] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const renderedPagesRef = useRef<HTMLCanvasElement[]>([]);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const filtered = useMemo(() => {
    return LETTER_TEMPLATES_32.filter((d) => {
      if (cat !== "All" && d.category !== cat) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          d.titleEn.toLowerCase().includes(q) ||
          d.titleSi.includes(query) ||
          d.titleTa.includes(query) ||
          d.desc.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [cat, query]);

  const bodyText = useMemo(() => {
    if (customBody !== null) return customBody;
    return interpolateBody(activeTpl, lang, fields);
  }, [activeTpl, lang, fields, customBody]);

  const invoiceTotal = useMemo(
    () => lineItems.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0),
    [lineItems]
  );

  const pageDef = useMemo(
    () => LETTER_PAGE_SIZES.find((p) => p.id === pageSize) || LETTER_PAGE_SIZES[0],
    [pageSize]
  );

  const renderConfig: LetterRenderConfig = useMemo(
    () => ({
      templateId: activeTpl.id,
      title: getTplTitle(activeTpl, lang),
      language: lang,
      pageSize,
      marginPreset,
      styleId,
      fontFamily,
      fontSizePt,
      lineHeight,
      bodyAlign,
      accentColor,
      showLetterhead,
      showEmblem,
      logoDataUrl,
      orgName: activeTpl.isInvoiceLike ? fields.businessName : orgName,
      orgTagline,
      senderName: fields.sender,
      senderTitle: fields.senderTitle,
      senderAddress: fields.address,
      senderPhone: fields.phone,
      senderEmail: fields.email,
      refNo: fields.refNo,
      yourRefNo: fields.yourRefNo,
      date: fields.date,
      bodyText,
      ccText: fields.ccText,
      attachmentsText: fields.attachmentsText,
      signatureDataUrl,
      isInvoiceLike: Boolean(activeTpl.isInvoiceLike),
      invoiceNo: fields.invoiceNo,
      recipientName: fields.recipient,
      invoiceNotes: fields.details,
      lineItems,
    }),
    [
      activeTpl,
      lang,
      pageSize,
      marginPreset,
      styleId,
      fontFamily,
      fontSizePt,
      lineHeight,
      bodyAlign,
      accentColor,
      showLetterhead,
      showEmblem,
      logoDataUrl,
      orgName,
      orgTagline,
      fields,
      bodyText,
      signatureDataUrl,
      lineItems,
    ]
  );

  // Live canvas preview (debounced)
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setRendering(true);
      try {
        const pages = await renderLetterPages(renderConfig, 827);
        if (cancelled) return;
        renderedPagesRef.current = pages;
        setPageCount(pages.length);
        setPageIdx((prev) => {
          const safeIdx = Math.min(prev, Math.max(0, pages.length - 1));
          const dst = previewCanvasRef.current;
          if (dst && pages[safeIdx]) {
            dst.width = pages[safeIdx].width;
            dst.height = pages[safeIdx].height;
            const ctx = dst.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, dst.width, dst.height);
              ctx.drawImage(pages[safeIdx], 0, 0);
            }
          }
          return safeIdx;
        });
      } finally {
        if (!cancelled) setRendering(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [renderConfig]);

  // Restore signature stroke when reopening Sign & Saved tab
  useEffect(() => {
    if (tab !== "sign" || !signatureDataUrl || !sigCanvasRef.current) return;
    const c = sigCanvasRef.current;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
    };
    img.src = signatureDataUrl;
  }, [tab, signatureDataUrl]);

  const goPage = (nextIdx: number) => {
    const pages = renderedPagesRef.current;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    setPageIdx(nextIdx);
    const dst = previewCanvasRef.current;
    if (dst && pages[nextIdx]) {
      dst.width = pages[nextIdx].width;
      dst.height = pages[nextIdx].height;
      const ctx = dst.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, dst.width, dst.height);
        ctx.drawImage(pages[nextIdx], 0, 0);
      }
    }
  };

  const switchLanguage = (next: LetterLang) => {
    setLang(next);
    setFontFamily(defaultFontForLang(next));
    setCustomBody(null);
    const target = DEFAULT_LOCALE_FIELDS[next];
    const isDefault = (k: "recipient" | "recipientAddress" | "subject" | "details", val: string) =>
      Object.values(DEFAULT_LOCALE_FIELDS).some((d) => d[k] === val);
    setFields((p) => ({
      ...p,
      recipient: isDefault("recipient", p.recipient) ? target.recipient : p.recipient,
      recipientAddress: isDefault("recipientAddress", p.recipientAddress) ? target.recipientAddress : p.recipientAddress,
      subject: isDefault("subject", p.subject) ? target.subject : p.subject,
      details: isDefault("details", p.details) ? target.details : p.details,
    }));
  };

  const selectTemplate = (tpl: LetterTemplateDef) => {
    setActiveTpl(tpl);
    setCustomBody(null);
    if (tpl.defaultStyle) setStyleId(tpl.defaultStyle);
    if (tpl.defaultPageSize) setPageSize(tpl.defaultPageSize);
    setShowLetterhead(Boolean(tpl.isInvoiceLike));
    setShowEmblem(tpl.defaultStyle === "government-lk" && Boolean(tpl.isInvoiceLike));
    setPageIdx(0);
    setTab("editor");
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    onSaveDoc({
      id: `doc-${Date.now()}`,
      templateId: activeTpl.id,
      title: getTplTitle(activeTpl, lang),
      language: lang,
      content: bodyText,
      fields: {
        ...fields,
        pageSize,
        marginPreset,
        styleId,
        fontFamily,
        accentColor,
      },
      updatedAt: Date.now(),
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  const handleCopy = async () => {
    const textToCopy = activeTpl.isInvoiceLike
      ? `${getTplTitle(activeTpl, lang)}\n${fields.businessName}\nRef: ${fields.invoiceNo} | Date: ${fields.date}\nBill To: ${fields.recipient}\n\n${lineItems
          .map((it, i) => `${i + 1}. ${it.desc} (${it.qty} × Rs. ${it.unitPrice}) = Rs. ${(it.qty * it.unitPrice).toFixed(2)}`)
          .join("\n")}\n\nTOTAL: Rs. ${invoiceTotal.toFixed(2)}`
      : bodyText;
    await navigator.clipboard.writeText(textToCopy);
    setCopiedToast(true);
    window.setTimeout(() => setCopiedToast(false), 1500);
  };

  const handleDownloadPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Downloading document PDF requires Full Access");
      return;
    }
    setExporting(true);
    try {
      await exportLetterToPdf(renderConfig);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPng = async () => {
    if (isTrial) {
      onRequestUpgrade("Downloading document PNG requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const widthPx = Math.round(pageDef.widthMm * 7.87);
      const pages = await renderLetterPages(renderConfig, widthPx);
      pages.forEach((c, idx) => {
        downloadCanvasPng(c, pages.length > 1 ? `${activeTpl.id}-${pageSize}-p${idx + 1}` : `${activeTpl.id}-${pageSize}`);
      });
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = async () => {
    if (isTrial) {
      onRequestUpgrade("Printing documents requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const widthPx = Math.round(pageDef.widthMm * 7.87);
      const pages = await renderLetterPages(renderConfig, widthPx);
      printLetterPages(pages, pageSize);
    } finally {
      setExporting(false);
    }
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = sigCanvasRef.current;
    if (!c) return null;
    const rect = c.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (c.width / rect.width),
      y: (e.clientY - rect.top) * (c.height / rect.height),
    };
  };

  const handleSigDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    const ctx = sigCanvasRef.current?.getContext("2d");
    if (!pos || !ctx) return;
    drawingRef.current = true;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handleSigMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pos = getPointerPos(e);
    const ctx = sigCanvasRef.current?.getContext("2d");
    if (!pos || !ctx) return;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handleSigEnd = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (sigCanvasRef.current) {
      setSignatureDataUrl(sigCanvasRef.current.toDataURL("image/png"));
    }
  };

  const insertCharIntoBody = (ch: string) => {
    setCustomBody(`${bodyText}${ch}`);
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            32 TRILINGUAL TEMPLATES · A4 / LETTER / LEGAL / A5
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">Professional Letters & Documents</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Trilingual Switcher */}
          <div className="inline-flex rounded-xl bg-[var(--surface-input)] p-1 border border-[var(--line-blue)] text-xs font-bold">
            {(
              [
                ["si", "සිංහල"],
                ["en", "English"],
                ["ta", "தமிழ்"],
              ] as const
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => switchLanguage(code)}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                  lang === code ? "bg-[var(--primary-blue)] text-white" : "hover:text-[var(--primary-blue)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            {copiedToast ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedToast ? "Copied!" : "Copy"}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--brand)] text-white text-xs font-bold cursor-pointer"
          >
            {savedToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedToast ? "Saved!" : "Save"}
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> PNG
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting..." : "PDF"}
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handlePrint}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Editor Panel */}
        <div className="no-print xl:col-span-6 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["templates", `Templates (${LETTER_TEMPLATES_32.length})`, LayoutTemplate],
                ["editor", "Details & Body", FileText],
                ["style", "Page & Style", SlidersHorizontal],
                ["sign", `Sign & Saved (${savedDocs.length})`, PenTool],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  tab === id
                    ? "bg-[var(--primary-blue)] text-white"
                    : "bg-[var(--surface)] border border-[var(--line-blue)] hover:border-[var(--primary-blue)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>

          {/* Tab 1: Templates */}
          {tab === "templates" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search in සිංහල, English or தமிழ்..."
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-8 pr-3 text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {LETTER_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCat(c)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      cat === c ? "bg-[var(--brand)] text-white" : "bg-[var(--surface-input)] text-[var(--muted)]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[580px] overflow-y-auto pr-1">
                {filtered.map((tpl) => {
                  const sel = activeTpl.id === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => selectTemplate(tpl)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        sel
                          ? "border-[var(--primary-blue)] ring-2 ring-[var(--primary-blue)]/20 bg-[var(--surface-input)]"
                          : "border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold leading-snug">{getTplTitle(tpl, lang)}</p>
                        <span className="shrink-0 px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--line-blue)] text-[9px] font-bold text-[var(--muted)]">
                          {tpl.defaultPageSize || "A4"}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[var(--muted)] mt-1">{tpl.desc}</p>
                      <p className="text-[10px] font-semibold text-[var(--brand)] mt-1">{tpl.category}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 2: Details & Body */}
          {tab === "editor" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--line-blue)]">
                <div>
                  <h2 className="text-sm font-extrabold">{getTplTitle(activeTpl, lang)}</h2>
                  <p className="text-[11px] text-[var(--muted)]">{activeTpl.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("templates")}
                  className="text-[11px] font-bold text-[var(--primary-blue)] cursor-pointer hover:underline"
                >
                  Change template →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    value={fields.date}
                    onChange={(e) => setFields({ ...fields, date: e.target.value })}
                    className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    {activeTpl.isInvoiceLike ? "Invoice / Receipt No." : "My Ref No."}
                  </label>
                  <input
                    type="text"
                    value={activeTpl.isInvoiceLike ? fields.invoiceNo : fields.refNo}
                    onChange={(e) =>
                      setFields(
                        activeTpl.isInvoiceLike
                          ? { ...fields, invoiceNo: e.target.value }
                          : { ...fields, refNo: e.target.value }
                      )
                    }
                    className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                </div>

                {!activeTpl.isInvoiceLike && (
                  <>
                    <div>
                      <label className="block font-semibold mb-1">Your Ref No. (Optional)</label>
                      <input
                        type="text"
                        value={fields.yourRefNo}
                        onChange={(e) => setFields({ ...fields, yourRefNo: e.target.value })}
                        placeholder="e.g., DS/2026/45"
                        className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">NIC / Passport No.</label>
                      <input
                        type="text"
                        value={fields.nic}
                        onChange={(e) => setFields({ ...fields, nic: e.target.value })}
                        className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block font-semibold mb-1">
                    {activeTpl.isInvoiceLike ? "Business / Shop Name" : "Sender Name"}
                  </label>
                  <input
                    type="text"
                    value={activeTpl.isInvoiceLike ? fields.businessName : fields.sender}
                    onChange={(e) =>
                      setFields(
                        activeTpl.isInvoiceLike
                          ? { ...fields, businessName: e.target.value }
                          : { ...fields, sender: e.target.value }
                      )
                    }
                    className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">
                    {activeTpl.isInvoiceLike ? "Customer / Bill To" : "Recipient / Office"}
                  </label>
                  <input
                    type="text"
                    value={fields.recipient}
                    onChange={(e) => setFields({ ...fields, recipient: e.target.value })}
                    className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Phone / WhatsApp</label>
                  <input
                    type="text"
                    value={fields.phone}
                    onChange={(e) => setFields({ ...fields, phone: e.target.value })}
                    className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={fields.email}
                    onChange={(e) => setFields({ ...fields, email: e.target.value })}
                    className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Sender / Business Address</label>
                  <input
                    type="text"
                    value={fields.address}
                    onChange={(e) => setFields({ ...fields, address: e.target.value })}
                    className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                </div>

                {!activeTpl.isInvoiceLike && (
                  <>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold mb-1">Subject / Topic</label>
                      <input
                        type="text"
                        value={fields.subject}
                        onChange={(e) => setFields({ ...fields, subject: e.target.value })}
                        className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                      />
                    </div>
                  </>
                )}
              </div>

              {activeTpl.isInvoiceLike ? (
                <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">
                      Items & Pricing (Total: Rs. {invoiceTotal.toLocaleString("en-LK", { minimumFractionDigits: 2 })})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLineItems([...lineItems, { desc: "New Item", qty: 1, unitPrice: 100 }])
                      }
                      className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add row
                    </button>
                  </div>
                  {lineItems.map((it, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        type="text"
                        value={it.desc}
                        onChange={(e) =>
                          setLineItems(lineItems.map((x, idx) => (idx === i ? { ...x, desc: e.target.value } : x)))
                        }
                        className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                      />
                      <input
                        type="number"
                        value={it.qty}
                        onChange={(e) =>
                          setLineItems(lineItems.map((x, idx) => (idx === i ? { ...x, qty: Number(e.target.value) || 0 } : x)))
                        }
                        className="w-16 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center"
                      />
                      <input
                        type="number"
                        value={it.unitPrice}
                        onChange={(e) =>
                          setLineItems(
                            lineItems.map((x, idx) => (idx === i ? { ...x, unitPrice: Number(e.target.value) || 0 } : x))
                          )
                        }
                        className="w-24 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-right"
                      />
                      <button
                        type="button"
                        onClick={() => setLineItems(lineItems.filter((_, idx) => idx !== i))}
                        className="p-1.5 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <div>
                    <label className="block font-semibold mt-2 mb-1">Terms / Notes</label>
                    <textarea
                      rows={2}
                      value={fields.details}
                      onChange={(e) => setFields({ ...fields, details: e.target.value })}
                      className="w-full rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] p-2"
                    />
                  </div>
                </div>
              ) : (
                <div className="border-t border-[var(--line-blue)] pt-3 space-y-2.5">
                  {/* Trilingual Typing Helper Bar */}
                  <div className="p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold inline-flex items-center gap-1">
                        <Keyboard className="w-3.5 h-3.5 text-[var(--brand)]" /> Typing Helper (සිංහල / தமிழ் / EN)
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowKeyPad((k) => (k === "si" ? "none" : "si"))}
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer ${
                            showKeyPad === "si" ? "bg-[var(--brand)] text-white border-[var(--brand)]" : "bg-[var(--surface)] border-[var(--line-blue)]"
                          }`}
                        >
                          අ සිංහල
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowKeyPad((k) => (k === "ta" ? "none" : "ta"))}
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer ${
                            showKeyPad === "ta" ? "bg-[var(--brand)] text-white border-[var(--brand)]" : "bg-[var(--surface)] border-[var(--line-blue)]"
                          }`}
                        >
                          அ தமிழ்
                        </button>
                      </div>
                    </div>

                    {/* Singlish quick converter line */}
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={singlishDraft}
                        onChange={(e) => setSinglishDraft(e.target.value)}
                        placeholder="Type Singlish (e.g., suba udasanak, mage lipiya)..."
                        className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!singlishDraft.trim()) return;
                          const converted = singlishToSinhala(singlishDraft.trim());
                          setCustomBody(`${bodyText}${bodyText.endsWith("\n") || !bodyText ? "" : " "}${converted}`);
                          setSinglishDraft("");
                        }}
                        className="px-2.5 h-8 rounded-lg bg-[var(--brand)] text-white font-bold text-[11px] cursor-pointer shrink-0"
                      >
                        Insert සිංහල
                      </button>
                    </div>
                    {singlishDraft && (
                      <p className="text-[11px] text-[var(--brand)] px-1">
                        Preview: <strong>{singlishToSinhala(singlishDraft)}</strong>
                      </p>
                    )}

                    {showKeyPad !== "none" && (
                      <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto pt-1 border-t border-[var(--line-blue)]">
                        {(showKeyPad === "ta" ? TAMIL_QUICK_KEYS : SINHALA_QUICK_KEYS).map((ch) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => insertCharIntoBody(ch)}
                            className="px-2 py-1 rounded border border-[var(--line-blue)] bg-[var(--surface)] hover:bg-[var(--brand-soft)] text-xs cursor-pointer"
                          >
                            {ch}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="font-bold">Final Letter Body (Edit freely in any language)</label>
                    {customBody !== null && (
                      <button
                        type="button"
                        onClick={() => setCustomBody(null)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary-blue)] cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset template
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={12}
                    value={bodyText}
                    onChange={(e) => setCustomBody(e.target.value)}
                    style={{ fontFamily: `"${fontFamily}", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif` }}
                    className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-3 text-sm leading-relaxed outline-none focus:border-[var(--primary-blue)]"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label className="block font-semibold mb-1">Attachments (Optional)</label>
                      <input
                        type="text"
                        value={fields.attachmentsText}
                        onChange={(e) => setFields({ ...fields, attachmentsText: e.target.value })}
                        placeholder="e.g., NIC Copy, Birth Certificate"
                        className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Copies to / CC (Optional)</label>
                      <input
                        type="text"
                        value={fields.ccText}
                        onChange={(e) => setFields({ ...fields, ccText: e.target.value })}
                        placeholder="e.g., Divisional Secretary, File Copy"
                        className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Page Size, Margins, Letterhead & Style */}
          {tab === "style" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-4 text-xs">
              <div>
                <p className="font-bold mb-2">Page Size (Exact Print Dimensions)</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {LETTER_PAGE_SIZES.map((ps) => (
                    <button
                      key={ps.id}
                      type="button"
                      onClick={() => {
                        setPageSize(ps.id);
                        setPageIdx(0);
                      }}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                        pageSize === ps.id
                          ? "border-[var(--primary-blue)] bg-[var(--primary-blue)]/10 ring-1 ring-[var(--primary-blue)]"
                          : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                      }`}
                    >
                      <p className="font-extrabold">{ps.label}</p>
                      <p className="text-[10px] text-[var(--muted)]">
                        {ps.widthMm} × {ps.heightMm} mm
                      </p>
                      <p className="text-[9.5px] text-[var(--muted)] mt-0.5">{ps.note}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-bold mb-2">Letterhead & Document Layout (6 Styles)</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {LETTER_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStyleId(st.id)}
                      className={`p-2 rounded-xl border text-left cursor-pointer ${
                        styleId === st.id
                          ? "border-[var(--primary-blue)] ring-2 ring-[var(--primary-blue)]/25 bg-[var(--surface-input)]"
                          : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                      }`}
                    >
                      <LetterStyleThumb styleId={st.id} accent={accentColor} />
                      <p className="font-bold text-[11px] mt-1.5">{st.label}</p>
                      <p className="text-[9.5px] text-[var(--muted)]">{st.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Typography Font</label>
                  <select
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  >
                    {LETTER_FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Page Margins</label>
                  <select
                    value={marginPreset}
                    onChange={(e) => setMarginPreset(e.target.value as LetterMarginPresetId)}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  >
                    {LETTER_MARGIN_PRESETS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Font Size ({fontSizePt}pt)</label>
                  <input
                    type="range"
                    min={9}
                    max={13.5}
                    step={0.5}
                    value={fontSizePt}
                    onChange={(e) => setFontSizePt(Number(e.target.value))}
                    className="w-full mt-1"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Line Spacing ({lineHeight.toFixed(2)})</label>
                  <input
                    type="range"
                    min={1.25}
                    max={1.9}
                    step={0.05}
                    value={lineHeight}
                    onChange={(e) => setLineHeight(Number(e.target.value))}
                    className="w-full mt-1"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold mb-1.5">Paragraph Alignment</p>
                  <div className="inline-flex rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-0.5">
                    {(["justify", "left"] as const).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => setBodyAlign(al)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                          bodyAlign === al ? "bg-[var(--primary-blue)] text-white" : ""
                        }`}
                      >
                        {al}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-bold mb-1.5">Accent Color</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {LETTER_ACCENT_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.name}
                        onClick={() => setAccentColor(sw.hex)}
                        className={`w-6 h-6 rounded-full border border-white cursor-pointer ${
                          accentColor === sw.hex ? "ring-2 ring-offset-1 ring-[var(--primary-blue)]" : ""
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--line-blue)] pt-3 space-y-2.5">
                <p className="font-bold">Letterhead & Emblem Options</p>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showLetterhead}
                      onChange={(e) => setShowLetterhead(e.target.checked)}
                    />
                    Show Header / Letterhead
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showEmblem}
                      onChange={(e) => setShowEmblem(e.target.checked)}
                    />
                    Sri Lanka Emblem (රාජ්‍ය ලාංඡනය)
                  </label>
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--brand)] text-white font-bold cursor-pointer">
                    <Upload className="w-3 h-3" /> Upload Logo
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
                  </label>
                  {logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoDataUrl("")}
                      className="text-rose-600 font-semibold cursor-pointer"
                    >
                      Remove Logo
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Organization / School / Office Name"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                  <input
                    type="text"
                    placeholder="Tagline / Subtitle (Optional)"
                    value={orgTagline}
                    onChange={(e) => setOrgTagline(e.target.value)}
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Digital Signature & Saved Documents */}
          {tab === "sign" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-4 text-xs">
              <div className="space-y-2">
                <h3 className="font-bold">Digital Signature Stamp</h3>
                <div className="border border-dashed border-[var(--line-blue)] rounded-xl bg-white p-2">
                  <canvas
                    ref={sigCanvasRef}
                    width={520}
                    height={140}
                    className="w-full h-24 cursor-crosshair touch-none block"
                    onPointerDown={handleSigDown}
                    onPointerMove={handleSigMove}
                    onPointerUp={handleSigEnd}
                    onPointerCancel={handleSigEnd}
                  />
                  <div className="flex justify-between items-center text-[11px] text-slate-500 px-1 pt-1 border-t border-slate-100">
                    <span>
                      {signatureDataUrl ? "Signature stamped ✓" : "Sign with mouse, stylus, or finger"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const c = sigCanvasRef.current;
                        const ctx = c?.getContext("2d");
                        if (c && ctx) ctx.clearRect(0, 0, c.width, c.height);
                        setSignatureDataUrl("");
                      }}
                      className="text-rose-600 font-semibold cursor-pointer"
                    >
                      Clear signature
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
                <h3 className="font-bold">Saved Documents ({savedDocs.length})</h3>
                {savedDocs.length === 0 ? (
                  <p className="text-[var(--muted)]">No saved letters yet. Click &ldquo;Save&rdquo; to keep a copy locally.</p>
                ) : (
                  <div className="space-y-2 max-h-[340px] overflow-y-auto">
                    {savedDocs.map((sd) => (
                      <div
                        key={sd.id}
                        className="p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const found = LETTER_TEMPLATES_32.find((t) => t.id === sd.templateId);
                            if (found) setActiveTpl(found);
                            setLang(sd.language);
                            setFontFamily(sd.fields?.fontFamily || defaultFontForLang(sd.language));
                            if (sd.fields?.pageSize) setPageSize(sd.fields.pageSize as LetterPageSizeId);
                            if (sd.fields?.marginPreset) setMarginPreset(sd.fields.marginPreset as LetterMarginPresetId);
                            if (sd.fields?.styleId) setStyleId(sd.fields.styleId as LetterStyleId);
                            if (sd.fields?.accentColor) setAccentColor(sd.fields.accentColor);
                            setCustomBody(sd.content);
                            setTab("editor");
                          }}
                          className="text-left flex-1 min-w-0 cursor-pointer"
                        >
                          <p className="font-bold truncate">{sd.title}</p>
                          <p className="text-[10px] text-[var(--muted)]">
                            {sd.language.toUpperCase()} · {new Date(sd.updatedAt).toLocaleDateString()}
                          </p>
                        </button>
                        {onDeleteDoc && (
                          <button
                            type="button"
                            onClick={() => onDeleteDoc(sd.id)}
                            className="p-1.5 text-rose-500 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Live Canvas Preview */}
        <div className="xl:col-span-6 xl:sticky xl:top-20 space-y-2.5">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-[11px] font-semibold text-[var(--muted)] flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--line-blue)] text-[var(--ink)] font-bold">
                {pageDef.label} · {pageDef.widthMm} × {pageDef.heightMm} mm
              </span>
              <span>{fontFamily}</span>
              <span>·</span>
              <span>{LETTER_STYLES.find((s) => s.id === styleId)?.label}</span>
            </div>

            {pageCount > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pageIdx === 0}
                  onClick={() => goPage(pageIdx - 1)}
                  className="p-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-bold">
                  Page {pageIdx + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={pageIdx >= pageCount - 1}
                  onClick={() => goPage(pageIdx + 1)}
                  className="p-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-200/70 dark:bg-slate-900/60 border border-[var(--line-blue)] p-3 sm:p-4 flex flex-col items-center relative">
            {rendering && (
              <span className="absolute top-5 right-5 z-10 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                Updating preview...
              </span>
            )}
            <canvas
              ref={previewCanvasRef}
              className="w-full max-w-[600px] h-auto rounded-lg shadow-xl bg-white"
              style={{ aspectRatio: `${pageDef.widthMm} / ${pageDef.heightMm}` }}
            />
            <p className="no-print text-[10px] text-[var(--muted)] mt-2 text-center">
              Exact {pageDef.label} live canvas preview — Sinhala, English & Tamil PDF, PNG & Print match 100% ({pageCount}{" "}
              {pageCount === 1 ? "page" : "pages"})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
