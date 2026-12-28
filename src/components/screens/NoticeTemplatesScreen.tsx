"use client";

import React, { useMemo, useState } from "react";
import { downloadCanvasPng } from "@/lib/canvasHelpers";
import { exportNoticeToPdf, printNoticeOnA4, renderNoticeToCanvas } from "@/lib/noticeRenderer";
import { ENGLISH_FONTS, SINHALA_FONTS } from "@/lib/singlish";
import { NoticeDesign } from "@/lib/types";
import { ColorWell } from "../ColorWell";
import { Copy, Download, Printer, RotateCcw, Save, Search, Trash2, Upload } from "lucide-react";

interface NoticeTemplatesScreenProps {
  savedNotices: NoticeDesign[];
  isTrial: boolean;
  onSaveNotice: (n: NoticeDesign) => void;
  onDeleteNotice?: (id: string) => void;
  onRequestUpgrade: (reason: string) => void;
}

const NOTICE_CATEGORIES = [
  { id: "land", name: "Land for Sale", si: "ඉඩමක් විකිණීමට ඇත", en: "LAND FOR SALE" },
  { id: "house-sale", name: "House for Sale", si: "නිවසක් විකිණීමට ඇත", en: "HOUSE FOR SALE" },
  { id: "house-rent", name: "House / Room for Rent", si: "නිවසක් / කාමර කුලියට දීමට ඇත", en: "HOUSE / ROOM FOR RENT" },
  { id: "prop-wanted", name: "Property Wanted", si: "ඉඩම් / නිවාස අවශ්‍යයි", en: "PROPERTY WANTED" },
  { id: "shop-rent", name: "Shop for Rent", si: "කඩ කාමරයක් කුලියට දීමට ඇත", en: "SHOP FOR RENT" },
  { id: "gen-sale", name: "General Sale", si: "භාණ්ඩ විකිණීමට ඇත", en: "FOR SALE" },
  { id: "second-hand", name: "Second-Hand Items", si: "පාවිච්චි කළ භාණ්ඩ", en: "SECOND-HAND ITEMS" },
  { id: "jobs", name: "Jobs Available", si: "රැකියා ඇබෑර්තු", en: "JOBS AVAILABLE" },
  { id: "employees", name: "Employees Wanted", si: "සේවකයින් අවශ්‍යයි", en: "EMPLOYEES WANTED" },
  { id: "tuition", name: "Tuition Classes", si: "උපකාරක පන්ති", en: "TUITION CLASSES" },
  { id: "lost-found", name: "Lost & Found", si: "නැතිවූ / හමුවූ දැන්වීම්", en: "LOST & FOUND" },
  { id: "general", name: "General Notices", si: "විශේෂ නිවේදනයයි", en: "PUBLIC NOTICE" },
  { id: "opening", name: "Shop Opening & Business", si: "නව ව්‍යාපාර ආරම්භය", en: "GRAND OPENING" },
  { id: "offers", name: "Special Offers", si: "විශේෂ වට්ටම්", en: "SPECIAL OFFERS" },
  { id: "services", name: "Services Available", si: "සේවාවන්", en: "SERVICES AVAILABLE" },
  { id: "events", name: "Community Events", si: "ප්‍රජා උත්සව", en: "COMMUNITY EVENT" },
  { id: "vehicles", name: "Vehicles for Sale", si: "වාහනයක් විකිණීමට ඇත", en: "VEHICLE FOR SALE" },
];

const VISUAL_STYLES = [
  { id: "classic-lk", name: "Classic Sri Lankan", bg: "#ffffff", accent: "#0f172a", text: "#111827", border: "double" },
  { id: "bold-public", name: "Bold Public Notice", bg: "#fef08a", accent: "#b91c1c", text: "#1e293b", border: "solid" },
  { id: "prof-color", name: "Professional Colour", bg: "#eff6ff", accent: "#1d4ed8", text: "#0f172a", border: "solid" },
  { id: "minimal-ink", name: "Minimal Ink Saver", bg: "#ffffff", accent: "#334155", text: "#1e293b", border: "dashed" },
  { id: "fresh-garden", name: "Fresh Garden", bg: "#ecfdf5", accent: "#047857", text: "#064e3b", border: "solid" },
  { id: "modern-blocks", name: "Modern Blocks", bg: "#f8fafc", accent: "#7c3aed", text: "#0f172a", border: "solid" },
  { id: "elegant-frame", name: "Elegant Frame", bg: "#fffbeb", accent: "#b45309", text: "#451a03", border: "double" },
];

function defaultNotice(): NoticeDesign {
  return {
    id: `notice-${Date.now()}`,
    category: "house-rent",
    styleId: "classic-lk",
    languageOrder: "bilingual",
    paperSize: "A4",
    orientation: "landscape",
    align: "center",
    headingSizePt: 34,
    detailsSizePt: 18,
    textColor: "#111827",
    accentColor: "#1d4ed8",
    bgColor: "#ffffff",
    font: "Noto Sans Sinhala",
    fields: {
      headingSi: "නිවසක් / කාමර කුලියට දීමට ඇත",
      headingEn: "HOUSE / ROOM FOR RENT",
      subheading: "පදිංචියට සුදුසු නිස්කලංක පරිසරය · Peaceful Residential Area",
      detailsSi: "කාමර 2, නානකාමර 1, ජලය හා විදුලිය සහිතයි. ප්‍රධාන පාරට මීටර් 200 යි.",
      detailsEn: "2 Bedrooms, 1 Bathroom, Water & Electricity. 200m to Main Road.",
      priceOrBadge: "Rs. 35,000 / month",
      location: "Maharagama / Highlevel Road",
      contact: "077 123 4567",
    },
    showFields: { subheading: true, detailsSi: true, detailsEn: true, priceOrBadge: true, location: true, contact: true },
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
  const [notice, setNotice] = useState<NoticeDesign>(defaultNotice);
  const [query, setQuery] = useState("");
  const [showGallery, setShowGallery] = useState(true);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);

  const filteredCats = useMemo(() => {
    if (!query.trim()) return NOTICE_CATEGORIES;
    const q = query.toLowerCase();
    return NOTICE_CATEGORIES.filter((c) => c.name.toLowerCase().includes(q) || c.si.includes(query));
  }, [query]);

  const activeStyle = VISUAL_STYLES.find((s) => s.id === notice.styleId) || VISUAL_STYLES[0];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNotice({ ...notice, photoUrl: reader.result as string });
    reader.readAsDataURL(file);
  };

  const [exporting, setExporting] = useState(false);

  const handleSavePdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Saving notice PDF requires Full Access");
      return;
    }
    setExporting(true);
    try {
      await exportNoticeToPdf(notice, activeStyle.border as "double" | "solid" | "dashed");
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
      const c = await renderNoticeToCanvas(notice, activeStyle.border as "double" | "solid" | "dashed");
      downloadCanvasPng(c, `notice-${notice.category}-${notice.paperSize}`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">OFFLINE · A4 PRINT READY</p>
          <h1 className="text-xl font-extrabold mt-0.5">A4 Notice & Advertisement Templates</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Saved designs ({savedNotices.length}) · 17 trilingual Sri Lankan categories × 7 styles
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
            {showGallery ? "Hide Template Picker" : "Browse Templates"}
          </button>
          <button
            type="button"
            onClick={() => onSaveNotice({ ...notice, updatedAt: Date.now() })}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--brand)] text-white text-xs font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save design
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
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting..." : "Save PDF"}
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={async () => {
              if (isTrial) {
                onRequestUpgrade("Printing notices requires Full Access");
                return;
              }
              setExporting(true);
              try {
                await printNoticeOnA4(notice, activeStyle.border as "double" | "solid" | "dashed");
              } finally {
                setExporting(false);
              }
            }}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>

      {showSavedDrawer && (
        <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2">
          <p className="text-xs font-bold">Saved Notices ({savedNotices.length})</p>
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
                      {item.paperSize} · {new Date(item.updatedAt).toLocaleDateString()}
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

      {showGallery && (
        <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-64">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search category..."
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-9 pr-3 text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {VISUAL_STYLES.map((st) => (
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
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    notice.styleId === st.id ? "ring-2 ring-[var(--primary-blue)]" : "border-[var(--line-blue)]"
                  }`}
                  style={{ backgroundColor: st.bg, color: st.text }}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {filteredCats.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setNotice({
                    ...notice,
                    category: cat.id,
                    fields: { ...notice.fields, headingSi: cat.si, headingEn: cat.en },
                  })
                }
                className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                  notice.category === cat.id
                    ? "border-[var(--primary-blue)] bg-[var(--brand-soft)]"
                    : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                }`}
              >
                <p className="text-xs font-bold">{cat.name}</p>
                <p className="text-[10px] text-[var(--muted)] truncate">{cat.si}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="no-print xl:col-span-5 rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Edit Notice Details</h2>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setNotice({ ...notice, id: `notice-${Date.now()}` })}
                className="p-1.5 rounded-lg border border-[var(--line-blue)]"
                title="Duplicate Template"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setNotice(defaultNotice())}
                className="p-1.5 rounded-lg border border-[var(--line-blue)]"
                title="Reset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={notice.languageOrder}
              onChange={(e) => setNotice({ ...notice, languageOrder: e.target.value as NoticeDesign["languageOrder"] })}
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
              <option value="landscape">Landscape</option>
              <option value="portrait">Portrait</option>
            </select>
            <select
              value={notice.paperSize}
              onChange={(e) => setNotice({ ...notice, paperSize: e.target.value as NoticeDesign["paperSize"] })}
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
            >
              <option value="A4">A4 (210 × 297 mm)</option>
              <option value="A5">A5</option>
              <option value="A6">A6</option>
            </select>
            <select
              value={notice.font}
              onChange={(e) => setNotice({ ...notice, font: e.target.value })}
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
            >
              {[...SINHALA_FONTS, ...ENGLISH_FONTS].map((f) => (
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
            placeholder="Subheading"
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
          <input
            type="text"
            value={notice.qrText || ""}
            onChange={(e) => setNotice({ ...notice, qrText: e.target.value })}
            placeholder="QR Code link / WhatsApp (e.g., https://wa.me/94711120945 — Optional)"
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={notice.fields.priceOrBadge}
              onChange={(e) => setNotice({ ...notice, fields: { ...notice.fields, priceOrBadge: e.target.value } })}
              placeholder="Price / Highlight"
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

          <div className="flex items-center gap-3 pt-1">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Add photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
            </label>
            {notice.photoUrl && (
              <button
                type="button"
                onClick={() => setNotice({ ...notice, photoUrl: undefined })}
                className="text-rose-600 font-semibold"
              >
                Remove photo
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[var(--muted)]">Heading ({notice.headingSizePt}pt)</label>
              <input
                type="range"
                min={22}
                max={60}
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
                max={30}
                value={notice.detailsSizePt}
                onChange={(e) => setNotice({ ...notice, detailsSizePt: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <ColorWell label="Text" value={notice.textColor} onChange={(c) => setNotice({ ...notice, textColor: c })} compact />
            <ColorWell label="Accent" value={notice.accentColor} onChange={(c) => setNotice({ ...notice, accentColor: c })} compact />
          </div>
        </div>

        {/* Live Poster Preview */}
        <div className="xl:col-span-7">
          <div
            className="print-only-sheet rounded-2xl p-8 shadow-lg flex flex-col justify-between min-h-[460px]"
            style={{
              backgroundColor: notice.bgColor,
              color: notice.textColor,
              borderColor: notice.accentColor,
              borderWidth: activeStyle.border === "double" ? "8px" : "4px",
              borderStyle: activeStyle.border,
              textAlign: notice.align,
              fontFamily: `"${notice.font}", "Noto Sans Sinhala", sans-serif`,
            }}
          >
            <div className="space-y-3">
              {notice.languageOrder !== "en" && (
                <h2 className="font-extrabold leading-tight" style={{ fontSize: `${notice.headingSizePt}px`, color: notice.accentColor }}>
                  {notice.fields.headingSi}
                </h2>
              )}
              {notice.languageOrder !== "si" && (
                <h2 className="font-extrabold leading-tight uppercase" style={{ fontSize: `${Math.round(notice.headingSizePt * 0.85)}px` }}>
                  {notice.fields.headingEn}
                </h2>
              )}
              <p className="font-semibold opacity-85" style={{ fontSize: `${Math.round(notice.detailsSizePt * 0.9)}px` }}>
                {notice.fields.subheading}
              </p>
            </div>

            {notice.photoUrl && (
              <div className="my-4 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={notice.photoUrl} alt="Notice" className="max-h-44 rounded-xl object-cover border" />
              </div>
            )}

            <div className="space-y-2 my-4" style={{ fontSize: `${notice.detailsSizePt}px` }}>
              {notice.languageOrder !== "en" && <p>{notice.fields.detailsSi}</p>}
              {notice.languageOrder !== "si" && <p className="opacity-85">{notice.fields.detailsEn}</p>}
            </div>

            <div
              className="pt-4 border-t-2 flex flex-wrap items-center justify-between gap-3"
              style={{ borderColor: notice.accentColor }}
            >
              <span
                className="px-4 py-1.5 rounded-xl text-white font-extrabold text-lg"
                style={{ backgroundColor: notice.accentColor }}
              >
                {notice.fields.priceOrBadge}
              </span>
              <span className="text-base font-bold">{notice.fields.location}</span>
              <span className="text-2xl font-extrabold" style={{ color: notice.accentColor }}>
                📞 {notice.fields.contact}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
