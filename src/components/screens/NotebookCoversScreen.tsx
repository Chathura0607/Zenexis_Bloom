"use client";

import React, { useMemo, useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { ALL_TEMPLATES, FEATURED_TEMPLATES } from "@/lib/templates";
import { AppLanguage, StickerTemplate } from "@/lib/types";
import { BookOpen, Heart, Plus } from "lucide-react";

interface NotebookCoversScreenProps {
  language: AppLanguage;
  onSelectCover: (tpl: StickerTemplate) => void;
}

export function NotebookCoversScreen({ language, onSelectCover }: NotebookCoversScreenProps) {
  const isSi = language === "si";
  const [favs, setFavs] = useState<string[]>([]);

  const coverTemplates = useMemo(() => {
    const nativeCovers = ALL_TEMPLATES.filter((t) => t.category === "Notebook covers");
    const featuredExtras = FEATURED_TEMPLATES.slice(0, 12).map((t) => ({
      ...t,
      id: `cover-extra-${t.id}`,
      name: `${t.name} · A4`,
      category: "Notebook covers" as const,
      widthMm: 202,
      heightMm: 289,
    }));
    const seen = new Set(nativeCovers.map((c) => c.name));
    return [...nativeCovers, ...featuredExtras.filter((e) => !seen.has(e.name))];
  }, []);

  const getAssetSrc = (id?: string) => (id ? BUILT_IN_ASSETS.find((a) => a.id === id)?.src : "");

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            {isSi ? "A4 පොත් කවර" : "A4 NOTEBOOK COVERS"}
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">{isSi ? "පොත් කවර" : "Notebook covers"}</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {isSi
              ? "ශිෂ්‍යයාගේ විස්තර එක් වරක් ඇතුළත් කර, සෑම විෂයක් සඳහාම A4 පොත් කවරයක් සාදන්න."
              : "Pick a cover style (202 × 289 mm A4). Enter the student once; every selected subject prints as its own cover."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectCover(coverTemplates[0])}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> {isSi ? "නව කවරයක්" : "Create notebook cover"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {coverTemplates.map((tpl) => {
          const imgSrc = getAssetSrc(tpl.assetIds[0]);
          const isFav = favs.includes(tpl.id);
          return (
            <div
              key={tpl.id}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] overflow-hidden hover:border-[var(--primary-blue)] transition-all flex flex-col"
            >
              <button
                type="button"
                onClick={() => onSelectCover(tpl)}
                className="p-3 flex-1 cursor-pointer text-left"
              >
                <div
                  className="w-full rounded-xl p-2.5 flex flex-col items-center justify-between gap-2 shadow-xs"
                  style={{
                    aspectRatio: "202 / 289",
                    background:
                      tpl.bgFillStyle === "gradient"
                        ? `linear-gradient(160deg, ${tpl.bgColor}, ${tpl.bgColor2})`
                        : tpl.bgColor,
                    border: `2.5px ${tpl.borderStyle === "none" ? "solid transparent" : tpl.borderStyle} ${tpl.borderColor}`,
                  }}
                >
                  <div className="flex-1 w-full rounded-lg overflow-hidden bg-white/60 flex items-center justify-center">
                    {imgSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imgSrc} alt={tpl.name} className="w-full h-full object-cover" />
                    ) : (
                      <BookOpen className="w-10 h-10 opacity-40" style={{ color: tpl.accentColor }} />
                    )}
                  </div>

                  <div className="w-full rounded-lg bg-white/95 p-2 text-center border" style={{ borderColor: tpl.accentColor }}>
                    <div
                      className="text-[10px] font-extrabold rounded-full px-2 py-0.5 mb-1 truncate"
                      style={{ background: `${tpl.accentColor}22`, color: tpl.accentColor }}
                    >
                      {isSi ? "චිත්‍ර සහ අත්කම්" : "Art & crafts"}
                    </div>
                    <p className="text-[11px] font-bold text-slate-800 truncate">
                      {isSi ? "අමායා පෙරේරා" : "Amaya Perera"}
                    </p>
                    <p className="text-[9px] text-slate-500">Grade 4 · Zenexis Primary School</p>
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
                  aria-label="Favourite template"
                  onClick={() =>
                    setFavs((prev) => (prev.includes(tpl.id) ? prev.filter((x) => x !== tpl.id) : [...prev, tpl.id]))
                  }
                  className="p-1.5 rounded-lg hover:bg-[var(--surface-input)] cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${isFav ? "fill-rose-500 text-rose-500" : "text-[var(--muted)]"}`} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
