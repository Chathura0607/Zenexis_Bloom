"use client";

import React, { useMemo, useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { ALL_TEMPLATES } from "@/lib/templates";
import { AppLanguage, StickerTemplate } from "@/lib/types";
import { Heart, Sparkles } from "lucide-react";

interface IllustratedStickersScreenProps {
  language: AppLanguage;
  onSelectTemplate: (tpl: StickerTemplate, presetMode: "full" | "subject-only" | "name-only") => void;
}

const THEMED_CARDS = [
  { name: "Science · Little Scholars", subject: "Science", bg: "#eff6ff", border: "#2563eb", accent: "#1d4ed8", assetId: "coral-axolotl" },
  { name: "Mathematics · Book Club", subject: "Mathematics", bg: "#fefce8", border: "#ca8a04", accent: "#a16207", assetId: "woodland-hedgehog" },
  { name: "Sinhala · Orchid Fairy", subject: "Sinhala", bg: "#fdf4ff", border: "#c026d3", accent: "#86198f", assetId: "labubu-elf" },
  { name: "English · Daisy Days", subject: "English", bg: "#fff1f2", border: "#e11d48", accent: "#9f1239", assetId: "rose-garden" },
  { name: "Geography · Blue Quest", subject: "Geography", bg: "#f0f9ff", border: "#0284c7", accent: "#075985", assetId: "map-van" },
  { name: "ICT · Golden Lab", subject: "ICT", bg: "#fffbeb", border: "#d97706", accent: "#92400e", assetId: "cement-mixer" },
  { name: "Music · Petal Fairy", subject: "Music", bg: "#fdf2f8", border: "#db2777", accent: "#9d174d", assetId: "princess-kitty" },
  { name: "Buddhism · Mint Pixie", subject: "Buddhism", bg: "#ecfdf5", border: "#059669", accent: "#065f46", assetId: "moon-cat" },
  { name: "History · School Explorer", subject: "History", bg: "#fff7ed", border: "#ea580c", accent: "#9a3412", assetId: "tiger-trail" },
  { name: "Civic Education · Lavender Reader", subject: "Civic Education", bg: "#f5f3ff", border: "#7c3aed", accent: "#5b21b6", assetId: "maple-mage" },
];

export function IllustratedStickersScreen({ language, onSelectTemplate }: IllustratedStickersScreenProps) {
  const isSi = language === "si";
  const [section, setSection] = useState<"all" | "full" | "subject" | "name" | "themed">("all");
  const [favs, setFavs] = useState<string[]>([]);

  const stickerTemplates = useMemo(
    () => ALL_TEMPLATES.filter((t) => t.category !== "Notebook covers" && t.assetIds.length > 0),
    []
  );

  const fullDetails = useMemo(() => stickerTemplates.slice(0, 16), [stickerTemplates]);
  const subjectOnly = useMemo(() => stickerTemplates.slice(0, 12), [stickerTemplates]);
  const nameOnly = useMemo(() => stickerTemplates.slice(0, 8), [stickerTemplates]);

  const getAssetSrc = (id?: string) => (id ? BUILT_IN_ASSETS.find((a) => a.id === id)?.src : "");

  const toggleFav = (id: string) =>
    setFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const renderCard = (tpl: StickerTemplate, mode: "full" | "subject-only" | "name-only") => {
    const imgSrc = getAssetSrc(tpl.assetIds[0]);
    const isFav = favs.includes(`${mode}-${tpl.id}`);
    return (
      <div
        key={`${mode}-${tpl.id}`}
        className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] overflow-hidden hover:border-[var(--primary-blue)] transition-all"
      >
        <button
          type="button"
          onClick={() => onSelectTemplate(tpl, mode)}
          className="w-full p-3 cursor-pointer text-left"
        >
          <div
            className="w-full rounded-xl p-2.5 flex items-center gap-2.5"
            style={{
              aspectRatio: "90 / 56",
              background:
                tpl.bgFillStyle === "gradient"
                  ? `linear-gradient(125deg, ${tpl.bgColor}, ${tpl.bgColor2})`
                  : tpl.bgColor,
              border: `2.5px solid ${tpl.borderColor}`,
            }}
          >
            <div className="w-[46%] h-full rounded-lg overflow-hidden bg-white/60 flex items-center justify-center shrink-0">
              {imgSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgSrc} alt={tpl.name} className="w-full h-full object-contain" />
              ) : (
                <Sparkles className="w-6 h-6 opacity-40" style={{ color: tpl.accentColor }} />
              )}
            </div>
            <div className="flex-1 min-w-0 text-center space-y-0.5">
              {mode === "full" && (
                <>
                  <p className="text-[11px] font-extrabold text-slate-800 truncate">
                    {isSi ? "අමායා පෙරේරා" : "Amaya Perera"}
                  </p>
                  <p className="text-[9.5px] font-semibold text-slate-600">Grade 4</p>
                  <p className="text-[8.5px] text-slate-500 truncate">Zenexis Primary School</p>
                  <p className="text-[10px] font-extrabold pt-0.5 truncate" style={{ color: tpl.accentColor }}>
                    Art &amp; crafts
                  </p>
                </>
              )}
              {mode === "subject-only" && (
                <p className="text-sm font-extrabold truncate" style={{ color: tpl.accentColor }}>
                  Mathematics
                </p>
              )}
              {mode === "name-only" && (
                <>
                  <p className="text-xs font-extrabold text-slate-800 truncate">
                    {isSi ? "අමායා පෙරේරා" : "Amaya Perera"}
                  </p>
                  <p className="text-[10px] text-slate-600">Grade 4 - A</p>
                </>
              )}
            </div>
          </div>
        </button>
        <div className="px-3.5 pb-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">{tpl.name}</p>
            <p className="text-[10.5px] font-mono text-[var(--muted)]">
              {tpl.widthMm} × {tpl.heightMm} mm
            </p>
          </div>
          <button
            type="button"
            onClick={() => toggleFav(`${mode}-${tpl.id}`)}
            className="p-1.5 rounded-lg hover:bg-[var(--surface-input)] cursor-pointer"
          >
            <Heart className={`w-4 h-4 ${isFav ? "fill-rose-500 text-rose-500" : "text-[var(--muted)]"}`} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            {isSi ? "චිත්‍ර එකතුව" : "ILLUSTRATED COLLECTION"}
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">
            {isSi ? "චිත්‍ර සහිත නාම ස්ටිකර්" : "Illustrated name stickers"}
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {isSi
              ? "සම්පූර්ණ විස්තර, විෂය පමණක්, නම පමණක් හෝ තේමා කාඩ්පත් තෝරන්න."
              : "Pick a Full Details, Subject Only, Name Only, or themed subject card sticker."}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: "all", label: isSi ? "සියල්ල" : "All" },
            { id: "full", label: isSi ? "සම්පූර්ණ විස්තර" : "Full Details" },
            { id: "subject", label: isSi ? "විෂය පමණක්" : "Subject Only" },
            { id: "name", label: isSi ? "නම පමණක්" : "Name Only" },
            { id: "themed", label: isSi ? "තේමා කාඩ්පත්" : "Themed Cards" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id as typeof section)}
              className={`px-3 py-1.5 rounded-full font-semibold cursor-pointer ${
                section === tab.id
                  ? "bg-[var(--primary-blue)] text-white"
                  : "bg-[var(--surface-input)] border border-[var(--line-blue)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {(section === "all" || section === "full") && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold">{isSi ? "සම්පූර්ණ විස්තර" : "Full Details"} ({fullDetails.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {fullDetails.map((t) => renderCard(t, "full"))}
          </div>
        </section>
      )}

      {(section === "all" || section === "subject") && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold">{isSi ? "විෂය පමණක්" : "Subject Only"} ({subjectOnly.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {subjectOnly.map((t) => renderCard(t, "subject-only"))}
          </div>
        </section>
      )}

      {(section === "all" || section === "name") && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold">{isSi ? "නම පමණක්" : "Name Only"} ({nameOnly.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {nameOnly.map((t) => renderCard(t, "name-only"))}
          </div>
        </section>
      )}

      {(section === "all" || section === "themed") && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold">
            {isSi ? "විෂය තේමා කාඩ්පත්" : "Themed Subject Cards"} ({THEMED_CARDS.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {THEMED_CARDS.map((card) => {
              const imgSrc = getAssetSrc(card.assetId);
              const tpl: StickerTemplate = {
                id: `themed-${card.subject.toLowerCase().replace(/\s+/g, "-")}`,
                name: card.name,
                category: "Name stickers",
                widthMm: 90,
                heightMm: 56,
                bgFillStyle: "solid",
                bgColor: card.bg,
                bgColor2: card.bg,
                borderColor: card.border,
                borderThicknessMm: 1.2,
                borderStyle: "solid",
                borderRadiusPx: 14,
                accentColor: card.accent,
                textColor: "#1e293b",
                assetIds: [card.assetId],
              };
              return (
                <div
                  key={card.name}
                  className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-3 flex flex-col gap-2.5"
                >
                  <div
                    className="rounded-xl p-2.5 flex items-center gap-2"
                    style={{ background: card.bg, border: `2px solid ${card.border}` }}
                  >
                    {imgSrc && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imgSrc} alt={card.name} className="w-12 h-12 object-contain rounded" />
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold truncate" style={{ color: card.accent }}>
                        {card.subject}
                      </p>
                      <p className="text-[10px] text-slate-600 truncate">90 × 56 mm</p>
                    </div>
                  </div>
                  <p className="text-xs font-bold truncate">{card.name}</p>
                  <div className="flex flex-col gap-1.5 mt-auto">
                    <button
                      type="button"
                      onClick={() => onSelectTemplate(tpl, "full")}
                      className="w-full py-1.5 rounded-lg bg-[var(--primary-blue)] text-white text-[11px] font-bold cursor-pointer"
                    >
                      {isSi ? "ශිෂ්‍ය විස්තර සමග" : "With student details"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTemplate(tpl, "subject-only")}
                      className="w-full py-1.5 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] text-[11px] font-semibold cursor-pointer"
                    >
                      {isSi ? "විෂය පමණක්" : "Subject only"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
