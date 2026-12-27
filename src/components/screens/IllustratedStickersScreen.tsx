"use client";

import React, { useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { AppLanguage, StickerTemplate } from "@/lib/types";
import { Heart } from "lucide-react";

interface IllustratedStickersScreenProps {
  language: AppLanguage;
  onSelectTemplate: (tpl: StickerTemplate, presetMode: "full" | "subject-only" | "name-only") => void;
}

interface DesignerStickerCard {
  id: string;
  name: string;
  subjectEn: string;
  subjectSi: string;
  border: string;
  accent: string;
  pillBg: string;
  imgSrc: string;
  assetId: string;
  sizeLabel: string;
}

const DESIGNER_STICKERS: DesignerStickerCard[] = [
  {
    id: "st-rainbow-unicorn",
    name: "Rainbow Unicorn",
    subjectEn: "Art & crafts",
    subjectSi: "චිත්‍ර සහ අත්කම්",
    border: "#ec4899",
    accent: "#be185d",
    pillBg: "#fdf2f8",
    imgSrc: "/art/rainbow-unicorn.png",
    assetId: "rainbow-unicorn",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-lotus-temple",
    name: "Lotus Temple",
    subjectEn: "Buddhism",
    subjectSi: "බුද්ධ ධර්මය",
    border: "#2563eb",
    accent: "#1d4ed8",
    pillBg: "#eff6ff",
    imgSrc: "/art/lotus-temple.png",
    assetId: "lotus-temple",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-teddy-daisies",
    name: "Daisy Bear",
    subjectEn: "Health",
    subjectSi: "සෞඛ්‍යය",
    border: "#eab308",
    accent: "#b45309",
    pillBg: "#fefce8",
    imgSrc: "/art/teddy-daisies.png",
    assetId: "teddy-daisies",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-rose-princess",
    name: "Rose Bow",
    subjectEn: "Sinhala",
    subjectSi: "සිංහල",
    border: "#ec4899",
    accent: "#be185d",
    pillBg: "#fdf2f8",
    imgSrc: "/art/rose-princess.png",
    assetId: "rose-princess",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-gingham-bunny",
    name: "Gingham Bunny",
    subjectEn: "Music",
    subjectSi: "සංගීතය",
    border: "#f472b6",
    accent: "#be185d",
    pillBg: "#fff1f2",
    imgSrc: "/art/gingham-bunny.png",
    assetId: "gingham-bunny",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-book-buddy",
    name: "Book Buddy",
    subjectEn: "Mathematics",
    subjectSi: "ගණිතය",
    border: "#3b82f6",
    accent: "#1d4ed8",
    pillBg: "#eff6ff",
    imgSrc: "/art/book-buddy.png",
    assetId: "book-buddy",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-school-bus",
    name: "School Bus",
    subjectEn: "History",
    subjectSi: "ඉතිහාසය",
    border: "#f59e0b",
    accent: "#b45309",
    pillBg: "#fffbeb",
    imgSrc: "/art/school-bus.png",
    assetId: "school-bus",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-space-astronaut",
    name: "Space Explorer",
    subjectEn: "Science",
    subjectSi: "විද්‍යාව",
    border: "#4f46e5",
    accent: "#4338ca",
    pillBg: "#eef2ff",
    imgSrc: "/art/space-astronaut.png",
    assetId: "space-astronaut",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-football-hero",
    name: "Football Hero",
    subjectEn: "Sports",
    subjectSi: "ක්‍රීඩා",
    border: "#0284c7",
    accent: "#0369a1",
    pillBg: "#f0f9ff",
    imgSrc: "/art/football-hero.png",
    assetId: "football-hero",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-moon-cat",
    name: "Moon Kitten",
    subjectEn: "English",
    subjectSi: "ඉංග්‍රීසි",
    border: "#7c3aed",
    accent: "#6d28d9",
    pillBg: "#f5f3ff",
    imgSrc: "/art/moon-cat.png",
    assetId: "moon-cat",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-labubu-elf",
    name: "Woodland Elf",
    subjectEn: "Civic Education",
    subjectSi: "පුරවැසි අධ්‍යාපනය",
    border: "#0d9488",
    accent: "#0f766e",
    pillBg: "#f0fdfa",
    imgSrc: "/art/labubu-elf.png",
    assetId: "labubu-elf",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-stitch-cute",
    name: "Blue Buddy",
    subjectEn: "ICT",
    subjectSi: "තොරතුරු තාක්ෂණය",
    border: "#2563eb",
    accent: "#1e40af",
    pillBg: "#eff6ff",
    imgSrc: "/art/stitch-cute.png",
    assetId: "stitch-cute",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-coral-axolotl",
    name: "Coral Axolotl",
    subjectEn: "Geography",
    subjectSi: "භූගෝල විද්‍යාව",
    border: "#f43f5e",
    accent: "#be123c",
    pillBg: "#fff1f2",
    imgSrc: "/art/coral-axolotl.png",
    assetId: "coral-axolotl",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-woodland-hedgehog",
    name: "Little Hedgehog",
    subjectEn: "Agriculture",
    subjectSi: "කෘෂිකර්මය",
    border: "#16a34a",
    accent: "#15803d",
    pillBg: "#f0fdf4",
    imgSrc: "/art/woodland-hedgehog.png",
    assetId: "woodland-hedgehog",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-princess-kitty",
    name: "Princess Kitty",
    subjectEn: "Dance",
    subjectSi: "නැටුම්",
    border: "#db2777",
    accent: "#9d174d",
    pillBg: "#fdf2f8",
    imgSrc: "/art/princess-kitty.png",
    assetId: "princess-kitty",
    sizeLabel: "90 × 60 mm",
  },
  {
    id: "st-tiger-trail",
    name: "Tiger Trail",
    subjectEn: "Environment",
    subjectSi: "පරිසරය",
    border: "#ea580c",
    accent: "#c2410c",
    pillBg: "#fff7ed",
    imgSrc: "/art/tiger-trail.png",
    assetId: "tiger-trail",
    sizeLabel: "90 × 60 mm",
  },
];

function cardToTemplate(card: DesignerStickerCard): StickerTemplate {
  const asset = BUILT_IN_ASSETS.find((a) => a.id === card.assetId);
  return {
    id: card.id,
    name: card.name,
    category: "Premium Reference Designs",
    widthMm: 90,
    heightMm: 60,
    bgFillStyle: "solid",
    bgColor: "#ffffff",
    bgColor2: card.pillBg,
    borderColor: card.border,
    borderThicknessMm: 1.4,
    borderStyle: "solid",
    borderRadiusPx: 16,
    accentColor: card.accent,
    textColor: "#1e293b",
    pattern: "none",
    assetIds: asset ? [asset.id] : [],
  };
}

export function IllustratedStickersScreen({ language, onSelectTemplate }: IllustratedStickersScreenProps) {
  const isSi = language === "si";
  const [section, setSection] = useState<"all" | "full" | "subject" | "name">("all");
  const [favs, setFavs] = useState<string[]>([]);

  const toggleFav = (id: string) =>
    setFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const renderCard = (card: DesignerStickerCard, mode: "full" | "subject-only" | "name-only") => {
    const key = `${mode}-${card.id}`;
    const isFav = favs.includes(key);

    return (
      <div
        key={key}
        className="group rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] overflow-hidden hover:border-[var(--primary-blue)] hover:shadow-xl transition-all"
      >
        <button
          type="button"
          onClick={() => onSelectTemplate(cardToTemplate(card), mode)}
          className="w-full p-3 cursor-pointer text-left"
        >
          {/* Pure White Ink-Saver Sticker with Thin Trim Outline & Capsule Pill */}
          <div
            className={`w-full rounded-xl bg-white px-2 py-1.5 flex ${
              mode === "subject-only" ? "flex-col items-center justify-end" : "items-center gap-1.5"
            } overflow-hidden relative border-[1.5px] border-dashed border-slate-300`}
            style={{ aspectRatio: "90 / 60" }}
          >
            {/* Full-Height Transparent Character Illustration */}
            <div
              className={`relative z-10 flex items-center justify-center shrink-0 ${
                mode === "subject-only" ? "flex-1 w-full min-h-0 -mb-3 items-end" : "w-[49%] h-full"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.imgSrc}
                alt={card.name}
                className={`${
                  mode === "subject-only" ? "max-h-full w-auto object-contain object-bottom" : "w-full h-full object-contain"
                } drop-shadow-[0_4px_10px_rgba(15,23,42,0.16)] group-hover:scale-105 transition-transform duration-300`}
              />
            </div>

            {/* Clean Bold Typography Column */}
            <div
              className={`relative z-20 flex flex-col items-center justify-center text-center ${
                mode === "subject-only" ? "w-[88%]" : "flex-1 min-w-0 pr-0.5"
              }`}
            >
              {mode === "full" && (
                <>
                  <p
                    className="text-[14.5px] font-bold leading-tight truncate w-full"
                    style={{ color: "#0f172a", fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif" }}
                  >
                    {isSi ? "අමායා පෙරේරා" : "Amaya Perera"}
                  </p>
                  <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                    {isSi ? "4 ශ්‍රේණිය" : "Grade 4"}
                  </p>
                  <p className="text-[9.5px] font-semibold text-slate-500 truncate w-full mt-0.5">
                    {isSi ? "විලෝ ප්‍රාථමික විද්‍යාලය" : "Zenexis Primary School"}
                  </p>
                  <span
                    className="mt-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold truncate max-w-full"
                    style={{
                      background: `linear-gradient(180deg, #fffef9 0%, ${card.pillBg} 100%)`,
                      color: card.accent,
                      border: `2.4px solid ${card.border}`,
                      boxShadow: "0 0 0 2px #ffffff, 0 3px 8px -3px rgba(15,23,42,0.2)",
                    }}
                  >
                    {isSi ? card.subjectSi : card.subjectEn}
                  </span>
                </>
              )}

              {mode === "subject-only" && (
                <div
                  className="w-full rounded-full px-3 py-1 text-center truncate"
                  style={{
                    background: `linear-gradient(180deg, #fffef9 0%, ${card.pillBg} 100%)`,
                    border: `2.5px solid ${card.border}`,
                    boxShadow: "0 0 0 2px #ffffff, 0 4px 8px -3px rgba(15,23,42,0.22)",
                  }}
                >
                  <span
                    className="block text-[14.5px] font-bold truncate"
                    style={{ color: card.accent, fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif" }}
                  >
                    {isSi ? card.subjectSi : card.subjectEn}
                  </span>
                </div>
              )}

              {mode === "name-only" && (
                <>
                  <p
                    className="text-[16px] font-bold leading-tight w-full"
                    style={{ color: "#0f172a", fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif" }}
                  >
                    {isSi ? "අමායා පෙරේරා" : "Amaya Perera"}
                  </p>
                  <span
                    className="mt-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold"
                    style={{
                      background: `linear-gradient(180deg, #fffef9 0%, ${card.pillBg} 100%)`,
                      color: card.accent,
                      border: `2.2px solid ${card.border}`,
                    }}
                  >
                    {isSi ? "4 ශ්‍රේණිය - A" : "Grade 4 - A"}
                  </span>
                </>
              )}
            </div>
          </div>
        </button>

        <div className="px-3.5 pb-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-extrabold truncate">{card.name}</p>
            <p className="text-[10.5px] font-mono text-[var(--muted)]">{card.sizeLabel}</p>
          </div>
          <button
            type="button"
            onClick={() => toggleFav(key)}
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
            {isSi ? "ස්ටුඩියෝ චිත්‍ර එකතුව" : "STUDIO EDITION COLLECTION"}
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">
            {isSi ? "චිත්‍ර සහිත නාම ස්ටිකර්" : "Illustrated name stickers"}
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {isSi
              ? "මුද්‍රණයට සුදුසු උසස් තත්ත්වයේ චිත්‍ර සමග සම්පූර්ණ විස්තර, විෂය පමණක් හෝ නම පමණක් ස්ටිකර්."
              : "Print-ready graphic-designer sticker cards with crisp high-resolution character artwork."}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: "all", label: isSi ? "සියල්ල" : "All" },
            { id: "full", label: isSi ? "සම්පූර්ණ විස්තර" : "Full Details" },
            { id: "subject", label: isSi ? "විෂය පමණක්" : "Subject Only" },
            { id: "name", label: isSi ? "නම පමණක්" : "Name Only" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id as typeof section)}
              className={`px-3.5 py-1.5 rounded-full font-semibold cursor-pointer ${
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
          <h2 className="text-sm font-extrabold">
            {isSi ? "සම්පූර්ණ විස්තර" : "Full Details"} ({DESIGNER_STICKERS.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DESIGNER_STICKERS.map((c) => renderCard(c, "full"))}
          </div>
        </section>
      )}

      {(section === "all" || section === "subject") && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold">
            {isSi ? "විෂය පමණක්" : "Subject Only"} ({DESIGNER_STICKERS.slice(0, 12).length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DESIGNER_STICKERS.slice(0, 12).map((c) => renderCard(c, "subject-only"))}
          </div>
        </section>
      )}

      {(section === "all" || section === "name") && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold">
            {isSi ? "නම පමණක්" : "Name Only"} ({DESIGNER_STICKERS.slice(0, 8).length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DESIGNER_STICKERS.slice(0, 8).map((c) => renderCard(c, "name-only"))}
          </div>
        </section>
      )}
    </div>
  );
}
