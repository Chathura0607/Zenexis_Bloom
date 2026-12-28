"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { downloadCanvasPng } from "@/lib/canvasHelpers";
import {
  exportNoticeToPdf,
  printNoticeOnA4,
  renderNoticeToCanvas,
} from "@/lib/noticeRenderer";
import {
  NOTICE_STYLES,
  NOTICE_TEMPLATES_24,
  NoticeModeKind,
  NoticeTemplateDef,
} from "@/lib/noticeTemplatesData";
import { ENGLISH_FONTS, SINHALA_FONTS } from "@/lib/singlish";
import { NoticeDesign } from "@/lib/types";
import { ColorWell } from "../ColorWell";
import {
  Copy,
  Download,
  Image as ImageIcon,
  Printer,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Type,
  Upload,
} from "lucide-react";

interface NoticeTemplatesScreenProps {
  savedNotices: NoticeDesign[];
  isTrial: boolean;
  onSaveNotice: (n: NoticeDesign) => void;
  onDeleteNotice?: (id: string) => void;
  onRequestUpgrade: (reason: string) => void;
}

const BUILTIN_ARTWORKS = [
  { id: "house", label: "House", src: "/art/notice-house.jpg" },
  { id: "land", label: "Land Plot", src: "/art/notice-land.jpg" },
  { id: "tuition", label: "Education", src: "/art/notice-tuition.jpg" },
  { id: "jobs", label: "Corporate / Jobs", src: "/art/notice-jobs.jpg" },
  { id: "vehicle", label: "Vehicle", src: "/art/notice-vehicle.svg" },
  { id: "sale", label: "Sale / Promo", src: "/art/notice-sale.jpg" },
];

function buildNoticeFromTemplate(tpl: NoticeTemplateDef): NoticeDesign {
  const st = NOTICE_STYLES.find((s) => s.id === tpl.defaultStyle) || NOTICE_STYLES[0];
  return {
    id: `notice-${Date.now()}`,
    category: tpl.category,
    styleId: st.id,
    languageOrder: "bilingual",
    paperSize: "A4",
    orientation: tpl.defaultOrientation,
    align: "center",
    headingSizePt: tpl.mode === "artwork" ? 28 : 32,
    detailsSizePt: 16,
    textColor: st.text,
    accentColor: st.accent,
    bgColor: st.bg,
    font: "Noto Sans Sinhala",
    photoUrl: tpl.defaultPhotoUrl,
    qrText: "",
    fields: {
      headingSi: tpl.headingSi,
      headingEn: tpl.headingEn,
      headingTa: "",
      subheading: tpl.subheading,
      detailsSi: tpl.detailsSi,
      detailsEn: tpl.detailsEn,
      detailsTa: "",
      priceOrBadge: tpl.priceOrBadge,
      location: tpl.location,
      contact: tpl.contact,
    },
    showFields: {
      subheading: true,
      detailsSi: true,
      detailsEn: true,
      priceOrBadge: true,
      location: true,
      contact: true,
    },
    updatedAt: Date.now(),
  };
}

export function NoticeTemplatesScreen({
  savedNotices,
  isTrial,
  onSaveNotice,
  onDeleteNotice,
  onRequestUpgrade,
}: NoticeTemplatesScreenProps) {
  const [selectedTplId, setSelectedTplId] = useState(NOTICE_TEMPLATES_24[0].id);
  const [notice, setNotice] = useState<NoticeDesign>(() =>
    buildNoticeFromTemplate(NOTICE_TEMPLATES_24[0])
  );
  const [modeFilter, setModeFilter] = useState<"all" | NoticeModeKind>("all");
  const [query, setQuery] = useState("");
  const [showGallery, setShowGallery] = useState(true);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const previewRef = useRef<HTMLCanvasElement>(null);

  const activeStyle = useMemo(
    () => NOTICE_STYLES.find((s) => s.id === notice.styleId) || NOTICE_STYLES[0],
    [notice.styleId]
  );

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NOTICE_TEMPLATES_24.filter((t) => {
      if (modeFilter !== "all" && t.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.headingEn.toLowerCase().includes(q) ||
        t.headingSi.includes(query) ||
        t.headingTa.includes(query) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [modeFilter, query]);

  const applyTemplate = (tpl: NoticeTemplateDef) => {
    setSelectedTplId(tpl.id);
    const next = buildNoticeFromTemplate(tpl);
    if (notice.languageOrder === "ta") {
      next.languageOrder = "ta";
      next.fields.headingTa = tpl.headingTa;
      next.fields.detailsTa = tpl.detailsTa;
      next.font = "Noto Sans Tamil";
    } else if (notice.languageOrder === "en") {
      next.languageOrder = "en";
    } else if (notice.languageOrder === "si") {
      next.languageOrder = "si";
    }
    setNotice(next);
  };

  // Live debounced canvas preview (100% parity with PDF / PNG / Print!)
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setRendering(true);
      try {
        const c = await renderNoticeToCanvas(notice, activeStyle.border, 820);
        if (cancelled || !previewRef.current) return;
        const dst = previewRef.current;
        dst.width = c.width;
        dst.height = c.height;
        const ctx = dst.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, dst.width, dst.height);
          ctx.drawImage(c, 0, 0);
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [notice, activeStyle.border]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNotice((p) => ({ ...p, photoUrl: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    onSaveNotice({ ...notice, updatedAt: Date.now() });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1600);
  };

  const handleSavePdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Saving notice PDF requires Full Access");
      return;
    }
    setExporting(true);
    try {
      await exportNoticeToPdf(notice, activeStyle.border);
    } finally {
      setExporting(false);
    }
  };

  const handleSavePng = async () => {
    if (isTrial) {
      onRequestUpgrade("Saving notice PNG requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const c = await renderNoticeToCanvas(notice, activeStyle.border);
      downloadCanvasPng(c, `notice-${notice.category}-${notice.paperSize}`);
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = async () => {
    if (isTrial) {
      onRequestUpgrade("Printing notices requires Full Access");
      return;
    }
    setExporting(true);
    try {
      await printNoticeOnA4(notice, activeStyle.border);
    } finally {
      setExporting(false);
    }
  };

  const aspectW =
    notice.orientation === "landscape"
      ? notice.paperSize === "A6"
        ? 148
        : notice.paperSize === "A5"
        ? 210
        : 297
      : notice.paperSize === "A6"
      ? 105
      : notice.paperSize === "A5"
      ? 148
      : 210;
  const aspectH =
    notice.orientation === "landscape"
      ? notice.paperSize === "A6"
        ? 105
        : notice.paperSize === "A5"
        ? 148
        : 210
      : notice.paperSize === "A6"
      ? 148
      : notice.paperSize === "A5"
      ? 210
      : 297;

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            24 UNIQUE TRILINGUAL TEMPLATES · POSTERS &amp; CLEAN NOTICES
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">A4 Notice &amp; Poster Studio</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            12 artwork posters + 12 ink-saver text notices × 8 styles · Exact PDF, PNG &amp; Print parity
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowSavedDrawer((s) => !s)}
            className="px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            Saved ({savedNotices.length})
          </button>
          <button
            type="button"
            onClick={() => setShowGallery((s) => !s)}
            className="px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            {showGallery ? "Hide Gallery" : "Browse 24 Templates"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--brand)] text-white text-xs font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> {savedToast ? "Saved!" : "Save"}
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleSavePng}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> PNG
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleSavePdf}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting..." : "PDF"}
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handlePrint}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>

      {/* Saved Drawer */}
      {showSavedDrawer && (
        <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2">
          <p className="text-xs font-bold">Saved Notices &amp; Posters ({savedNotices.length})</p>
          {savedNotices.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">No notices saved yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {savedNotices.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setNotice(item);
                      setShowSavedDrawer(false);
                    }}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <p className="text-xs font-bold truncate">{item.fields.headingSi || item.fields.headingEn}</p>
                    <p className="text-[10px] text-[var(--muted)] truncate">
                      {item.paperSize} · {item.orientation} · {new Date(item.updatedAt).toLocaleDateString()}
                    </p>
                  </button>
                  {onDeleteNotice && (
                    <button
                      type="button"
                      onClick={() => onDeleteNotice(item.id)}
                      className="p-1.5 text-rose-500 cursor-pointer"
                      title="Delete notice"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Template Gallery */}
      {showGallery && (
        <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ["all", `All (${NOTICE_TEMPLATES_24.length})`, null],
                  ["artwork", "Artwork Posters (12)", ImageIcon],
                  ["text-only", "Clean Text Notices (12)", Type],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setModeFilter(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    modeFilter === id
                      ? "bg-[var(--primary-blue)] text-white"
                      : "bg-[var(--surface-input)] border border-[var(--line-blue)] text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  {label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search land, tuition, jobs, lost..."
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-8 pr-3 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
            {filteredTemplates.map((tpl) => {
              const st = NOTICE_STYLES.find((s) => s.id === tpl.defaultStyle) || NOTICE_STYLES[0];
              const isSelected = selectedTplId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className={`group rounded-xl border overflow-hidden text-left transition-all cursor-pointer flex flex-col ${
                    isSelected
                      ? "border-[var(--primary-blue)] ring-2 ring-[var(--primary-blue)]/25 bg-[var(--surface-input)]"
                      : "border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)]"
                  }`}
                >
                  {tpl.mode === "artwork" && tpl.defaultPhotoUrl ? (
                    <div className="relative h-20 w-full overflow-hidden bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={tpl.defaultPhotoUrl}
                        alt={tpl.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span
                        className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[8.5px] font-bold text-white shadow-xs"
                        style={{ backgroundColor: st.accent }}
                      >
                        {tpl.priceOrBadge}
                      </span>
                    </div>
                  ) : (
                    <div
                      className="h-20 w-full p-2 flex flex-col justify-center items-center text-center relative"
                      style={{
                        backgroundColor: st.bg,
                        borderBottom: `3px ${st.border} ${st.accent}`,
                      }}
                    >
                      <span
                        className="text-[10px] font-extrabold leading-tight line-clamp-2"
                        style={{ color: st.accent }}
                      >
                        {tpl.headingEn}
                      </span>
                      <span
                        className="mt-1 px-1.5 py-0.5 rounded-full text-[8px] font-bold text-white"
                        style={{ backgroundColor: st.accent }}
                      >
                        {tpl.priceOrBadge}
                      </span>
                    </div>
                  )}

                  <div className="p-2">
                    <p className="text-[11px] font-bold truncate">{tpl.name}</p>
                    <p className="text-[9.5px] text-[var(--muted)] truncate">{tpl.headingSi}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Editor + Live Canvas Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Controls */}
        <div className="no-print xl:col-span-5 rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">Customize Notice / Poster</h2>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setNotice({ ...notice, id: `notice-${Date.now()}` })}
                className="p-1.5 rounded-lg border border-[var(--line-blue)] cursor-pointer"
                title="Duplicate as new"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const found = NOTICE_TEMPLATES_24.find((t) => t.id === selectedTplId) || NOTICE_TEMPLATES_24[0];
                  setNotice(buildNoticeFromTemplate(found));
                }}
                className="p-1.5 rounded-lg border border-[var(--line-blue)] cursor-pointer"
                title="Reset template defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 8 Visual Styles */}
          <div>
            <p className="font-bold mb-1.5">Visual Style (8 Designs)</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {NOTICE_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    setNotice({
                      ...notice,
                      styleId: st.id,
                      bgColor: st.bg,
                      accentColor: st.accent,
                      textColor: st.text,
                    })
                  }
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border text-center cursor-pointer transition-all ${
                    notice.styleId === st.id
                      ? "ring-2 ring-[var(--primary-blue)] border-[var(--primary-blue)]"
                      : "border-[var(--line-blue)]"
                  }`}
                  style={{ backgroundColor: st.bg, color: st.text }}
                >
                  <span className="block w-full h-1.5 rounded-full mb-1" style={{ backgroundColor: st.accent }} />
                  {st.name}
                </button>
              ))}
            </div>
          </div>

          {/* Artwork Switcher / Upload / Text-only toggle */}
          <div className="p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold">Poster Artwork / Photo</span>
              <div className="flex items-center gap-1.5">
                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--brand)] text-white font-bold text-[11px] cursor-pointer">
                  <Upload className="w-3 h-3" /> Upload
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                </label>
                {notice.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setNotice({ ...notice, photoUrl: undefined })}
                    className="px-2 py-1 rounded-lg border border-rose-200 text-rose-600 text-[11px] font-bold cursor-pointer"
                  >
                    Text-Only
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {BUILTIN_ARTWORKS.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setNotice({ ...notice, photoUrl: art.src })}
                  title={art.label}
                  className={`h-9 rounded-md overflow-hidden border cursor-pointer ${
                    notice.photoUrl === art.src ? "ring-2 ring-[var(--primary-blue)] border-[var(--primary-blue)]" : "border-[var(--line-blue)]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={art.src} alt={art.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={notice.languageOrder}
              onChange={(e) => {
                const nextLang = e.target.value as NoticeDesign["languageOrder"];
                const tpl = NOTICE_TEMPLATES_24.find((t) => t.id === selectedTplId);
                setNotice((p) => ({
                  ...p,
                  languageOrder: nextLang,
                  font: nextLang === "ta" ? "Noto Sans Tamil" : nextLang === "en" ? "Inter" : "Noto Sans Sinhala",
                  fields:
                    nextLang === "ta" && tpl && !p.fields.headingTa
                      ? { ...p.fields, headingTa: tpl.headingTa, detailsTa: tpl.detailsTa }
                      : p.fields,
                }));
              }}
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
            >
              <option value="bilingual">Trilingual / Bilingual</option>
              <option value="si">Sinhala only (සිංහල)</option>
              <option value="en">English only</option>
              <option value="ta">Tamil only (தமிழ்)</option>
            </select>
            <select
              value={notice.orientation}
              onChange={(e) => setNotice({ ...notice, orientation: e.target.value as "portrait" | "landscape" })}
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
            >
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
            <select
              value={notice.paperSize}
              onChange={(e) => setNotice({ ...notice, paperSize: e.target.value as NoticeDesign["paperSize"] })}
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
            >
              <option value="A4">A4 (210 × 297 mm)</option>
              <option value="A5">A5 (148 × 210 mm)</option>
              <option value="A6">A6 (105 × 148 mm)</option>
            </select>
            <select
              value={notice.font}
              onChange={(e) => setNotice({ ...notice, font: e.target.value })}
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
            >
              {[...SINHALA_FONTS, ...ENGLISH_FONTS, "Noto Sans Tamil"].map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            value={notice.fields.headingSi}
            onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, headingSi: e.target.value } })}
            placeholder="Heading (Sinhala)"
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
          <input
            type="text"
            value={notice.fields.headingEn}
            onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, headingEn: e.target.value } })}
            placeholder="Heading (English)"
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
          <input
            type="text"
            value={notice.fields.headingTa || ""}
            onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, headingTa: e.target.value } })}
            placeholder="Heading (Tamil — தமிழ், Optional)"
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
          <input
            type="text"
            value={notice.fields.subheading}
            onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, subheading: e.target.value } })}
            placeholder="Subheading / Tagline"
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
          <textarea
            rows={2}
            value={notice.fields.detailsSi}
            onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, detailsSi: e.target.value } })}
            placeholder="Details (Sinhala)"
            className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-2.5"
          />
          <textarea
            rows={2}
            value={notice.fields.detailsEn}
            onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, detailsEn: e.target.value } })}
            placeholder="Details (English)"
            className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-2.5"
          />
          <textarea
            rows={2}
            value={notice.fields.detailsTa || ""}
            onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, detailsTa: e.target.value } })}
            placeholder="Details (Tamil — தமிழ், Optional)"
            className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-2.5"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={notice.fields.priceOrBadge}
              onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, priceOrBadge: e.target.value } })}
              placeholder="Price / Highlight Badge"
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
            <input
              type="text"
              value={notice.fields.contact}
              onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, contact: e.target.value } })}
              placeholder="Phone / WhatsApp"
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
          </div>
          <input
            type="text"
            value={notice.fields.location}
            onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, location: e.target.value } })}
            placeholder="Location / Town / Address"
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
          <input
            type="text"
            value={notice.qrText || ""}
            onChange={(e) => setNotice({ ...notice, qrText: e.target.value })}
            placeholder="QR Code link / WhatsApp (e.g., https://wa.me/94711120945 — Optional)"
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[var(--muted)]">Heading ({notice.headingSizePt}pt)</label>
              <input
                type="range"
                min={22}
                max={54}
                value={notice.headingSizePt}
                onChange={(e) => setNotice({ ...notice, headingSizePt: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-[var(--muted)]">Details ({notice.detailsSizePt}pt)</label>
              <input
                type="range"
                min={12}
                max={28}
                value={notice.detailsSizePt}
                onChange={(e) => setNotice({ ...notice, detailsSizePt: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <ColorWell label="Text" value={notice.textColor} onChange={(c) => setNotice({ ...notice, textColor: c })} compact />
            <ColorWell label="Accent" value={notice.accentColor} onChange={(c) => setNotice({ ...notice, accentColor: c })} compact />
          </div>
        </div>

        {/* Right Sticky Live Canvas Preview */}
        <div className="xl:col-span-7 xl:sticky xl:top-20 rounded-2xl bg-slate-200/70 dark:bg-slate-900/60 border border-[var(--line-blue)] p-3 sm:p-4 flex flex-col items-center relative">
          {rendering && (
            <span className="absolute top-5 right-5 z-10 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
              Updating preview...
            </span>
          )}
          <canvas
            ref={previewRef}
            className="w-full max-w-[640px] h-auto rounded-lg shadow-xl bg-white"
            style={{ aspectRatio: `${aspectW} / ${aspectH}` }}
          />
          <p className="no-print text-[10.5px] text-[var(--muted)] mt-2.5 text-center">
            Exact {notice.paperSize} {notice.orientation} live canvas preview — {activeStyle.name} ·{" "}
            {notice.photoUrl ? "Artwork Poster" : "Clean Text Notice"} (PDF, PNG &amp; Print match 100%)
          </p>
        </div>
      </div>
    </div>
  );
}
