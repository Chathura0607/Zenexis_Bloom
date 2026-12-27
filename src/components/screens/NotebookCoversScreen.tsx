"use client";

import React, { useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { STUDIO_DESIGNER_TEMPLATES } from "@/lib/templates";
import { AppLanguage, StickerTemplate } from "@/lib/types";
import { Crown, Heart, Plus } from "lucide-react";

interface NotebookCoversScreenProps {
  language: AppLanguage;
  onSelectCover: (tpl: StickerTemplate) => void;
}

interface CoverShowcaseItem {
  id: string;
  name: string;
  nameSi: string;
  subjectEn: string;
  subjectSi: string;
  imageSrc: string;
  outerBorder: string;
  innerGold: string;
  pillBg: string;
  pillText: string;
  cardBorder: string;
  fullBleed?: boolean;
  bgTint?: string;
}

const COVER_SHOWCASE: CoverShowcaseItem[] = [
  {
    id: "cover-rose-palace",
    name: "Rose Palace · A4",
    nameSi: "රෝස මාලිගාව · A4",
    subjectEn: "Art & crafts",
    subjectSi: "චිත්‍ර සහ අත්කම්",
    imageSrc: "/art/royal-castle-cover.jpg",
    outerBorder: "#9f1239",
    innerGold: "#e7b963",
    pillBg: "#fce7f3",
    pillText: "#9f1239",
    cardBorder: "#d4af37",
    fullBleed: true,
  },
  {
    id: "cover-forest-explorer",
    name: "Forest Explorer · A4",
    nameSi: "වන ගවේෂක · A4",
    subjectEn: "Science",
    subjectSi: "විද්‍යාව",
    imageSrc: "/art/forest-explorer-cover.jpg",
    outerBorder: "#065f46",
    innerGold: "#d9b25f",
    pillBg: "#dcfce7",
    pillText: "#065f46",
    cardBorder: "#0f766e",
    fullBleed: true,
  },
  {
    id: "cover-ocean-learning",
    name: "Ocean Learning · A4",
    nameSi: "සාගර ලෝකය · A4",
    subjectEn: "Geography",
    subjectSi: "භූගෝල විද්‍යාව",
    imageSrc: "/art/ocean-learning-cover.jpg",
    outerBorder: "#0c4a6e",
    innerGold: "#7dd3fc",
    pillBg: "#e0f2fe",
    pillText: "#0369a1",
    cardBorder: "#0284c7",
    fullBleed: true,
  },
  {
    id: "cover-rainbow-unicorn",
    name: "Rainbow Unicorn · A4",
    nameSi: "දේදුනු යුනිකෝන් · A4",
    subjectEn: "English",
    subjectSi: "ඉංග්‍රීසි",
    imageSrc: "/art/rainbow-unicorn.png",
    outerBorder: "#a21caf",
    innerGold: "#f0abfc",
    pillBg: "#fdf4ff",
    pillText: "#a21caf",
    cardBorder: "#e879f9",
    bgTint: "linear-gradient(160deg, #fff5fb 0%, #f5f3ff 100%)",
  },
  {
    id: "cover-lotus-temple",
    name: "Lotus Temple · A4",
    nameSi: "නෙළුම් පන්සල · A4",
    subjectEn: "Buddhism",
    subjectSi: "බුද්ධ ධර්මය",
    imageSrc: "/art/lotus-temple.png",
    outerBorder: "#1e40af",
    innerGold: "#f5c451",
    pillBg: "#fef3c7",
    pillText: "#92400e",
    cardBorder: "#d97706",
    bgTint: "linear-gradient(160deg, #fffdf5 0%, #eff6ff 100%)",
  },
  {
    id: "cover-rose-princess",
    name: "Rose Bow Princess · A4",
    nameSi: "රෝස කුමාරි · A4",
    subjectEn: "Sinhala",
    subjectSi: "සිංහල",
    imageSrc: "/art/rose-princess.png",
    outerBorder: "#be185d",
    innerGold: "#f9a8d4",
    pillBg: "#fce7f3",
    pillText: "#9d174d",
    cardBorder: "#f472b6",
    bgTint: "linear-gradient(160deg, #fff1f5 0%, #ffffff 100%)",
  },
  {
    id: "cover-gingham-bunny",
    name: "Gingham Bunny · A4",
    nameSi: "හාවා පැටියා · A4",
    subjectEn: "Music",
    subjectSi: "සංගීතය",
    imageSrc: "/art/gingham-bunny.png",
    outerBorder: "#db2777",
    innerGold: "#fbcfe8",
    pillBg: "#fff1f2",
    pillText: "#be123c",
    cardBorder: "#fb7185",
    bgTint: "linear-gradient(160deg, #fff5f7 0%, #ffffff 100%)",
  },
  {
    id: "cover-teddy-daisies",
    name: "Daisy Bear · A4",
    nameSi: "ඩේසි වලස් පැටියා · A4",
    subjectEn: "Health",
    subjectSi: "සෞඛ්‍යය",
    imageSrc: "/art/teddy-daisies.png",
    outerBorder: "#b45309",
    innerGold: "#fcd34d",
    pillBg: "#fef9c3",
    pillText: "#854d0e",
    cardBorder: "#eab308",
    bgTint: "linear-gradient(160deg, #fffdf0 0%, #ffffff 100%)",
  },
  {
    id: "cover-space-astronaut",
    name: "Space Explorer · A4",
    nameSi: "අභ්‍යවකාශ ගවේෂක · A4",
    subjectEn: "ICT",
    subjectSi: "තොරතුරු තාක්ෂණය",
    imageSrc: "/art/space-astronaut.png",
    outerBorder: "#312e81",
    innerGold: "#a5b4fc",
    pillBg: "#eef2ff",
    pillText: "#3730a3",
    cardBorder: "#6366f1",
    bgTint: "linear-gradient(160deg, #f5f7ff 0%, #ffffff 100%)",
  },
  {
    id: "cover-football-hero",
    name: "Football Hero · A4",
    nameSi: "පාපන්දු වීරයා · A4",
    subjectEn: "Sports",
    subjectSi: "ක්‍රීඩා",
    imageSrc: "/art/football-hero.png",
    outerBorder: "#0369a1",
    innerGold: "#7dd3fc",
    pillBg: "#e0f2fe",
    pillText: "#0c4a6e",
    cardBorder: "#0ea5e9",
    bgTint: "linear-gradient(160deg, #f0f9ff 0%, #ffffff 100%)",
  },
  {
    id: "cover-book-buddy",
    name: "Book Buddy · A4",
    nameSi: "පොත් මිතුරිය · A4",
    subjectEn: "Mathematics",
    subjectSi: "ගණිතය",
    imageSrc: "/art/book-buddy.png",
    outerBorder: "#1d4ed8",
    innerGold: "#93c5fd",
    pillBg: "#dbeafe",
    pillText: "#1e40af",
    cardBorder: "#3b82f6",
    bgTint: "linear-gradient(160deg, #eff6ff 0%, #ffffff 100%)",
  },
  {
    id: "cover-school-bus",
    name: "School Bus · A4",
    nameSi: "පාසල් බස් රථය · A4",
    subjectEn: "History",
    subjectSi: "ඉතිහාසය",
    imageSrc: "/art/school-bus.png",
    outerBorder: "#c2410c",
    innerGold: "#fde68a",
    pillBg: "#ffedd5",
    pillText: "#9a3412",
    cardBorder: "#f59e0b",
    bgTint: "linear-gradient(160deg, #fffbeb 0%, #ffffff 100%)",
  },
];

function toStickerTemplate(item: CoverShowcaseItem): StickerTemplate {
  const existing = STUDIO_DESIGNER_TEMPLATES.find((t) => t.id === item.id);
  if (existing) return existing;
  const asset = BUILT_IN_ASSETS.find((a) => a.src === item.imageSrc);
  return {
    id: item.id,
    name: item.name,
    category: "Notebook covers",
    widthMm: 202,
    heightMm: 289,
    bgFillStyle: "solid",
    bgColor: "#ffffff",
    bgColor2: item.pillBg,
    borderColor: item.outerBorder,
    borderThicknessMm: 1.6,
    borderStyle: "solid",
    borderRadiusPx: 18,
    accentColor: item.pillText,
    textColor: "#1e293b",
    pattern: "none",
    assetIds: asset ? [asset.id] : [],
  };
}

export function NotebookCoversScreen({ language, onSelectCover }: NotebookCoversScreenProps) {
  const isSi = language === "si";
  const [favs, setFavs] = useState<string[]>([]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            {isSi ? "A4 පොත් කවර" : "A4 STUDIO NOTEBOOK COVERS"}
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">{isSi ? "පොත් කවර" : "Notebook covers"}</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {isSi
              ? "ශිෂ්‍යයාගේ විස්තර එක් වරක් ඇතුළත් කර, සෑම විෂයක් සඳහාම A4 පොත් කවරයක් සාදන්න."
              : "Designer A4 covers (202 × 289 mm) with gold-bevel frames, illustrated art, and frosted student panels."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectCover(toStickerTemplate(COVER_SHOWCASE[0]))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> {isSi ? "නව කවරයක්" : "Create notebook cover"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {COVER_SHOWCASE.map((item) => {
          const isFav = favs.includes(item.id);
          return (
            <div
              key={item.id}
              className="group rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] overflow-hidden hover:border-[var(--primary-blue)] hover:shadow-xl transition-all flex flex-col"
            >
              <button
                type="button"
                onClick={() => onSelectCover(toStickerTemplate(item))}
                className="p-3 flex-1 cursor-pointer text-left"
              >
                {/* Outer Luxury Frame */}
                <div
                  className="relative w-full rounded-[16px] p-[5px] shadow-md overflow-hidden"
                  style={{
                    aspectRatio: "202 / 289",
                    background: `linear-gradient(145deg, ${item.outerBorder}, ${item.innerGold}, ${item.outerBorder})`,
                  }}
                >
                  {/* Inner Canvas */}
                  <div
                    className="relative w-full h-full rounded-[12px] overflow-hidden flex flex-col"
                    style={{
                      background: item.fullBleed ? "#fff" : item.bgTint || "#ffffff",
                    }}
                  >
                    {/* Artwork */}
                    {item.fullBleed ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageSrc}
                          alt={item.name}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="flex-1" />
                      </>
                    ) : (
                      <div className="flex-1 flex items-center justify-center p-1.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageSrc}
                          alt={item.name}
                          className="w-full h-full object-contain drop-shadow-[0_8px_16px_rgba(15,23,42,0.18)] group-hover:scale-[1.05] transition-transform duration-300"
                        />
                      </div>
                    )}

                    {/* Frosted Ivory Student Label Card */}
                    <div
                      className="relative z-10 m-2.5 rounded-[12px] bg-white/95 backdrop-blur-xs px-3 py-2.5 text-center shadow-lg"
                      style={{
                        border: `1.5px solid ${item.cardBorder}`,
                        boxShadow: "0 8px 20px -6px rgba(15,23,42,0.28)",
                      }}
                    >
                      <div className="flex items-center justify-start mb-1">
                        <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-300/70" />
                      </div>
                      <div
                        className="rounded-full px-3 py-0.5 text-[11px] font-extrabold truncate mb-1"
                        style={{
                          background: item.pillBg,
                          color: item.pillText,
                        }}
                      >
                        {isSi ? item.subjectSi : item.subjectEn}
                      </div>
                      <p className="text-[12px] font-extrabold text-slate-900 truncate" style={{ fontFamily: "'Playfair Display', 'Noto Sans Sinhala', serif" }}>
                        {isSi ? "අමායා පෙරේරා" : "Amaya Perera"}
                      </p>
                      <p className="text-[9.5px] font-semibold text-slate-600 mt-0.5">
                        {isSi ? "4 ශ්‍රේණිය" : "Grade 4"}
                      </p>
                      <p className="text-[9px] text-slate-500 truncate">
                        {isSi ? "රාජකීය ප්‍රාථමික විද්‍යාලය" : "Zenexis Primary School"}
                      </p>
                    </div>
                  </div>
                </div>
              </button>

              <div className="px-4 pb-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">{isSi ? item.nameSi : item.name}</p>
                  <p className="text-[10.5px] font-mono text-[var(--muted)]">202 × 289 mm · A4</p>
                </div>
                <button
                  type="button"
                  aria-label="Favourite template"
                  onClick={() =>
                    setFavs((prev) => (prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]))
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
