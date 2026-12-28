"use client";

import React from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { UI_COPY } from "@/lib/i18n";
import { SUBJECT_CATALOG } from "@/lib/subjects";
import { FEATURED_TEMPLATES, createDesignFromTemplate } from "@/lib/templates";
import { AppLanguage, BrandConfig, NavSectionId, SavedDesign, StickerTemplate } from "@/lib/types";
import { StickerCanvas } from "../StickerCanvas";
import { ArrowRight, BookOpen, Car, Sparkles, Sticker } from "lucide-react";

interface HomeScreenProps {
  brand: BrandConfig;
  language: AppLanguage;
  recentDesigns: SavedDesign[];
  onNavigate: (section: NavSectionId) => void;
  onCreateSticker: (mode: "sticker" | "cover", template?: StickerTemplate) => void;
  onOpenSavedDesign: (design: SavedDesign) => void;
}

const CARTOON_VEHICLES = [
  { id: "flower-scooter", name: "Flower Scooter", size: "74 × 74 mm", bg: "#fdf2f8", bg2: "#fce7f3", border: "#ec4899" },
  { id: "cement-mixer", name: "Cement Mixer", size: "74 × 74 mm", bg: "#fff7ed", bg2: "#ffedd5", border: "#ea580c" },
  { id: "map-van", name: "Map Delivery Van", size: "74 × 74 mm", bg: "#eff6ff", bg2: "#dbeafe", border: "#2563eb" },
  { id: "harvest-tractor", name: "Harvest Tractor", size: "74 × 74 mm", bg: "#f0fdf4", bg2: "#dcfce7", border: "#16a34a" },
  { id: "city-taxi", name: "City Taxi", size: "74 × 74 mm", bg: "#fefce8", bg2: "#fef9c3", border: "#ca8a04" },
  { id: "lighthouse-boat", name: "Lighthouse Sailboat", size: "74 × 74 mm", bg: "#ecfeff", bg2: "#cffafe", border: "#0891b2" },
];

const CARTOON_STICKERS = [
  { id: "rainbow-unicorn", name: "Rainbow Unicorn", size: "90 × 60 mm", bg: "#fdf2f8", bg2: "#fce7f3", border: "#ec4899" },
  { id: "lotus-temple", name: "Lotus Temple", size: "90 × 60 mm", bg: "#eff6ff", bg2: "#dbeafe", border: "#2563eb" },
  { id: "teddy-daisies", name: "Daisy Bear", size: "90 × 60 mm", bg: "#fefce8", bg2: "#fef9c3", border: "#eab308" },
  { id: "rose-princess", name: "Rose Bow", size: "90 × 60 mm", bg: "#fff1f2", bg2: "#ffe4e6", border: "#ec4899" },
  { id: "space-astronaut", name: "Space Explorer", size: "90 × 60 mm", bg: "#eef2ff", bg2: "#e0e7ff", border: "#4f46e5" },
  { id: "book-buddy", name: "Book Buddy", size: "90 × 60 mm", bg: "#f0f9ff", bg2: "#e0f2fe", border: "#0284c7" },
];

export function HomeScreen({
  brand,
  language,
  recentDesigns,
  onNavigate,
  onCreateSticker,
  onOpenSavedDesign,
}: HomeScreenProps) {
  const t = UI_COPY[language];
  const featuredSubjects = SUBJECT_CATALOG.slice(0, 6);
  const popularTemplates = FEATURED_TEMPLATES.filter((tpl) =>
    ["stitch-full", "labubu-full", "tiger-trail", "rose-garden"].includes(tpl.id)
  );

  const getAssetSrc = (id: string) => BUILT_IN_ASSETS.find((a) => a.id === id)?.src || "";

  const startWithAssetBadge = (name: string, assetId: string, bg: string, border: string, wMm = 63, hMm = 63) => {
    const customTpl: StickerTemplate = {
      id: `badge-${assetId}`,
      name,
      category: "Subject badges",
      widthMm: wMm,
      heightMm: hMm,
      bgFillStyle: "solid",
      bgColor: bg,
      bgColor2: bg,
      borderColor: border,
      borderThicknessMm: 1.2,
      borderStyle: "solid",
      borderRadiusPx: 14,
      accentColor: border,
      textColor: "#1e293b",
      pattern: "dots",
      assetIds: [assetId],
    };
    onCreateSticker("sticker", customTpl);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="studio-hero p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-emerald-300">
            {brand.brandName} · {t.heroEyebrow}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1.5 text-[#fffaf1]">{t.heroTitle}</h1>
          <p className="text-sm text-slate-200/90 mt-2 leading-relaxed">{t.heroSubtitle}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onCreateSticker("sticker")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#d99b4e] hover:bg-[#c88a3d] text-slate-950 font-bold text-sm shadow-md transition-colors cursor-pointer"
            >
              <Sticker className="w-4 h-4" />
              {t.createNewSticker}
            </button>
            <button
              type="button"
              onClick={() => onCreateSticker("cover")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              {t.createNotebookCover}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 pr-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/stitch-cute.png" alt="" className="w-16 h-16 object-contain drop-shadow-lg -rotate-6" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/labubu-elf.png" alt="" className="w-16 h-16 object-contain drop-shadow-lg rotate-6" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
              <p className="text-[11px] text-emerald-200 uppercase font-semibold">Templates</p>
              <p className="text-xl font-extrabold text-white mt-0.5">295+</p>
              <p className="text-[11px] text-slate-300">Stickers, CVs, Certs & Letters</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
              <p className="text-[11px] text-amber-200 uppercase font-semibold">Print Ready</p>
              <p className="text-xl font-extrabold text-white mt-0.5">A4 PDF</p>
              <p className="text-[11px] text-slate-300">Exact mm scale</p>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Only Stickers */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold">Subject Only stickers</h2>
            <p className="text-xs text-[var(--muted)]">Clean illustrated subject badges ready for A4 sheets</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("subject-only")}
            className="text-xs font-semibold text-[var(--primary-blue)] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            All subject badges <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {featuredSubjects.map((sub, i) => {
            const assetIds = ["subj-buddhism", "subj-sinhala", "subj-maths", "subj-science", "subj-history", "subj-english"];
            const pillBgs = ["#fef08a", "#fce7f3", "#dbeafe", "#cffafe", "#ffedd5", "#ede9fe"];
            const pillBorders = ["#f59e0b", "#ec4899", "#2563eb", "#0891b2", "#ea580c", "#7c3aed"];
            const pillTexts = ["#1e296b", "#831843", "#1e3a8a", "#155e75", "#7c2d12", "#4c1d95"];
            const sizes = ["63 × 65.1 mm", "63 × 63.8 mm", "63 × 65.4 mm", "63 × 66.4 mm", "63 × 61 mm", "63 × 65.6 mm"];
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onNavigate("subject-only")}
                className="group p-2.5 rounded-xl bg-white border-[1.5px] border-dashed border-slate-300 hover:border-slate-500 text-center transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer flex flex-col items-center"
              >
                <div className="w-full flex items-end justify-center -mb-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getAssetSrc(assetIds[i])}
                    alt={sub.en}
                    className="w-24 h-24 object-contain object-bottom drop-shadow-[0_4px_8px_rgba(15,23,42,0.14)] group-hover:scale-105 transition-transform"
                  />
                </div>
                <span
                  className="relative z-10 w-[94%] rounded-full px-2 py-0.5 text-xs font-bold truncate"
                  style={{
                    background: `linear-gradient(180deg, #fffef9 0%, ${pillBgs[i]} 100%)`,
                    border: `2.4px solid ${pillBorders[i]}`,
                    color: pillTexts[i],
                    boxShadow: "0 0 0 2px #ffffff, 0 3px 8px -3px rgba(15,23,42,0.2)",
                    fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif",
                  }}
                >
                  {sub.en}
                </span>
                <p className="text-[11px] font-semibold text-slate-600 mt-1.5">{sub.si}</p>
                <p className="text-[10px] text-slate-500">{sizes[i]}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cartoon Vehicles */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-[var(--brand)]" />
            <h2 className="text-base font-bold">Cartoon vehicles</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("templates")}
            className="text-xs font-semibold text-[var(--primary-blue)] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            All vehicle badges <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CARTOON_VEHICLES.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => startWithAssetBadge(v.name, v.id, v.bg, v.border, 74, 74)}
              className="group p-3.5 rounded-2xl border-2 text-center transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              style={{
                background: `linear-gradient(145deg, ${v.bg}, ${v.bg2})`,
                borderColor: `${v.border}55`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetSrc(v.id)}
                alt={v.name}
                className="w-28 h-28 mx-auto object-contain drop-shadow-[0_6px_10px_rgba(15,23,42,0.16)] group-hover:scale-105 transition-transform"
              />
              <p className="text-sm font-extrabold text-slate-900 mt-1.5">{v.name}</p>
              <p className="text-[10px] text-slate-600">{v.size}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Cartoon Subject Stickers */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-base font-bold">Cartoon subject stickers</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("templates")}
            className="text-xs font-semibold text-[var(--primary-blue)] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Browse stickers <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CARTOON_STICKERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => startWithAssetBadge(c.name, c.id, c.bg, c.border, 63, 63)}
              className="group p-3.5 rounded-2xl border-2 text-center transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              style={{
                background: `linear-gradient(145deg, ${c.bg}, ${c.bg2})`,
                borderColor: `${c.border}55`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAssetSrc(c.id)}
                alt={c.name}
                className="w-28 h-28 mx-auto object-contain drop-shadow-[0_6px_10px_rgba(15,23,42,0.16)] group-hover:scale-105 transition-transform"
              />
              <p className="text-sm font-extrabold text-slate-900 mt-1.5">{c.name}</p>
              <p className="text-[10px] text-slate-600">{c.size}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Access */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: "certificates" as NavSectionId, title: "Certificates (සහතික පත්‍ර)", desc: "92 print-ready 300 DPI layouts · LK & Gala", icon: Sparkles, color: "bg-amber-50 dark:bg-amber-950/30 text-amber-600" },
          { id: "number-plates" as NavSectionId, title: "Number Plates (අංක තහඩු)", desc: "Car & Bike · Real Sri Lankan emblem", icon: Car, color: "bg-blue-50 dark:bg-blue-950/30 text-blue-600" },
          { id: "notebook-covers" as NavSectionId, title: "Notebook Covers (පොත් කවර)", desc: "A4 luxury covers · Gold-bevel frames", icon: BookOpen, color: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600" },
          { id: "illustrated-stickers" as NavSectionId, title: "Illustrated Name Stickers", desc: "Die-cut vinyl studio collection", icon: Sticker, color: "bg-rose-50 dark:bg-rose-950/30 text-rose-600" },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigate(tile.id)}
              className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] hover:border-[var(--primary-blue)] text-left flex items-start gap-3 transition-all cursor-pointer"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tile.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold">{tile.title}</p>
                <p className="text-xs text-[var(--muted)] mt-0.5">{tile.desc}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Popular Templates — rendered with real StickerCanvas */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold">Popular templates</h2>
          <button
            type="button"
            onClick={() => onNavigate("templates")}
            className="text-xs font-semibold text-[var(--primary-blue)] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            All templates <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularTemplates.map((tpl) => {
            const previewDesign = createDesignFromTemplate(tpl, "sticker");
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onCreateSticker("sticker", tpl)}
                className="p-3.5 rounded-2xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-left transition-all cursor-pointer"
              >
                <div className="flex justify-center">
                  <StickerCanvas design={previewDesign} widthPx={240} />
                </div>
                <p className="text-xs font-bold mt-2.5">{tpl.name}</p>
                <p className="text-[11px] text-[var(--muted)]">
                  {tpl.widthMm} × {tpl.heightMm} mm
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Designs */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold">Recent designs</h2>
          <button
            type="button"
            onClick={() => onNavigate("recent-designs")}
            className="text-xs font-semibold text-[var(--primary-blue)] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            See recent <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        {recentDesigns.length === 0 ? (
          <div className="py-8 text-center rounded-xl border border-dashed border-[var(--line-blue)] text-xs text-[var(--muted)]">
            Your designs will appear here. Click &ldquo;Create new sticker&rdquo; to start.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentDesigns.slice(0, 4).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpenSavedDesign(d)}
                className="p-3 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-left cursor-pointer"
              >
                <div className="flex justify-center mb-2">
                  <StickerCanvas design={d.design} widthPx={210} />
                </div>
                <p className="text-xs font-bold truncate">{d.title}</p>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                  {d.design.studentName || "Untitled"} · {d.design.widthMm} × {d.design.heightMm} mm
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
