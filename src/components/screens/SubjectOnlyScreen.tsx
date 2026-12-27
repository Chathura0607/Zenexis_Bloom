"use client";

import React, { useState } from "react";
import { exportA4StickersPDF } from "@/lib/pdf";
import { SUBJECT_CATALOG } from "@/lib/subjects";
import { createDefaultField } from "@/lib/templates";
import { DesignLanguage, StickerDesign } from "@/lib/types";
import { Check, Download, Printer } from "lucide-react";

interface SubjectOnlyScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
  onSendToA4Print: (design: StickerDesign) => void;
}

export const SUBJECT_ART_MAP: Record<string, { src: string; bg: string; bg2: string; border: string; accent: string }> = {
  buddhism: { src: "/art/lotus-temple.png", bg: "#fffdf2", bg2: "#fef3c7", border: "#d97706", accent: "#92400e" },
  sinhala: { src: "/art/subj-sinhala.png", bg: "#fdf4ff", bg2: "#fce7f3", border: "#c026d3", accent: "#86198f" },
  mathematics: { src: "/art/subj-maths.png", bg: "#eff6ff", bg2: "#dbeafe", border: "#2563eb", accent: "#1e40af" },
  science: { src: "/art/subj-science.png", bg: "#ecfeff", bg2: "#cffafe", border: "#0891b2", accent: "#155e75" },
  history: { src: "/art/subj-history.png", bg: "#fff7ed", bg2: "#ffedd5", border: "#ea580c", accent: "#9a3412" },
  english: { src: "/art/subj-english.png", bg: "#f5f3ff", bg2: "#ede9fe", border: "#7c3aed", accent: "#5b21b6" },
  tamil: { src: "/art/book-buddy.png", bg: "#fdf2f8", bg2: "#ffe4e6", border: "#e11d48", accent: "#9f1239" },
  environment: { src: "/art/woodland-hedgehog.png", bg: "#f0fdf4", bg2: "#dcfce7", border: "#16a34a", accent: "#166534" },
  ict: { src: "/art/subj-ict.png", bg: "#eef2ff", bg2: "#e0e7ff", border: "#4f46e5", accent: "#3730a3" },
  art: { src: "/art/subj-art.png", bg: "#fff1f2", bg2: "#fce7f3", border: "#db2777", accent: "#9d174d" },
  music: { src: "/art/subj-music.png", bg: "#faf5ff", bg2: "#f3e8ff", border: "#9333ea", accent: "#6b21a8" },
  dance: { src: "/art/rose-princess.png", bg: "#fdf2f8", bg2: "#fbcfe8", border: "#ec4899", accent: "#be185d" },
  health: { src: "/art/subj-health.png", bg: "#f0fdf4", bg2: "#d1fae5", border: "#059669", accent: "#065f46" },
  geography: { src: "/art/subj-geography.png", bg: "#f0f9ff", bg2: "#e0f2fe", border: "#0284c7", accent: "#075985" },
  civic: { src: "/art/subj-civic.png", bg: "#eef2ff", bg2: "#dbeafe", border: "#3730a3", accent: "#312e81" },
  agriculture: { src: "/art/flower-scooter.png", bg: "#f7fee7", bg2: "#dcfce7", border: "#65a30d", accent: "#3f6212" },
  drama: { src: "/art/maple-mage.png", bg: "#fffbeb", bg2: "#fef3c7", border: "#d97706", accent: "#78350f" },
};

const DISPLAY_IDS = [
  "buddhism",
  "sinhala",
  "mathematics",
  "science",
  "history",
  "english",
  "tamil",
  "environment",
  "ict",
  "art",
  "music",
  "dance",
  "health",
  "geography",
  "civic",
];

export function SubjectOnlyScreen({ isTrial, onRequestUpgrade, onSendToA4Print }: SubjectOnlyScreenProps) {
  const [lang, setLang] = useState<DesignLanguage>("English");
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "buddhism",
    "sinhala",
    "mathematics",
    "science",
    "history",
    "english",
    "ict",
    "art",
    "music",
    "health",
    "geography",
    "civic",
  ]);
  const [copiesEach, setCopiesEach] = useState(2);

  const items = DISPLAY_IDS.map((id) => {
    const found = SUBJECT_CATALOG.find((s) => s.id === id);
    if (found) return found;
    return {
      id,
      en: id.charAt(0).toUpperCase() + id.slice(1),
      si: id === "dance" ? "නැටුම්" : id === "music" ? "සංගීතය" : id,
      ta: id,
      category: "Grades 6-11" as const,
      color: SUBJECT_ART_MAP[id]?.border || "#2563eb",
      icon: "",
    };
  });

  const getLabel = (sub: (typeof items)[number]) => {
    if (lang === "Sinhala") return sub.si;
    if (lang === "Tamil") return sub.ta;
    if (lang === "Sinhala + English") return `${sub.si} · ${sub.en}`;
    return sub.en;
  };

  const getArt = (id: string) =>
    SUBJECT_ART_MAP[id] || {
      src: "/art/book-buddy.png",
      bg: "#eff6ff",
      bg2: "#dbeafe",
      border: "#2563eb",
      accent: "#1e40af",
    };

  const buildSingleSubjectDesign = (sub: (typeof items)[number], illustrated: boolean): StickerDesign => {
    const art = getArt(sub.id);
    return {
      id: `subject-only-${sub.id}`,
      title: `${sub.en} Subject Badge`,
      mode: "sticker",
      templateId: `subject-only-${sub.id}`,
      language: lang,
      studentName: "",
      studentNameEn: "",
      schoolName: "",
      schoolNameEn: "",
      grade: "",
      classDivision: "No class",
      gradeFormat: "Grade 05 - A",
      showClassDivision: false,
      copies: copiesEach,
      widthMm: 63,
      heightMm: 64,
      bgFillStyle: illustrated ? "gradient" : "solid",
      bgColor: illustrated ? art.bg : "#ffffff",
      bgColor2: illustrated ? art.bg2 : "#ffffff",
      borderColor: illustrated ? art.border : "#1e293b",
      borderThicknessMm: 1.5,
      borderStyle: "solid",
      borderRadiusPx: 16,
      accentColor: art.accent,
      pattern: "none",
      decorations: illustrated
        ? [
            {
              id: `sub-art-${sub.id}`,
              src: art.src,
              x: 50,
              y: 40,
              size: 74,
              rotation: 0,
              zIndex: 1,
            },
          ]
        : [],
      subjects: [{ id: sub.id, name: getLabel(sub), medium: "Auto", copies: copiesEach }],
      fields: {
        name: createDefaultField("name", "Name", "", { visible: false }),
        subject: createDefaultField("subject", "Subject", getLabel(sub), {
          visible: true,
          x: 4,
          y: illustrated ? 78 : 36,
          boxWidth: 92,
          align: "center",
          fontSize: illustrated ? 21 : 22,
          weight: 800,
          outline: illustrated,
          outlineColor: "#ffffff",
          color: illustrated ? art.accent : "#0f172a",
        }),
        grade: createDefaultField("grade", "Grade", "", { visible: false }),
        school: createDefaultField("school", "School", "", { visible: false }),
        extra1: createDefaultField("extra1", "Extra 1", "", { visible: false }),
        extra2: createDefaultField("extra2", "Extra 2", "", { visible: false }),
        extra3: createDefaultField("extra3", "Extra 3", "", { visible: false }),
      },
      updatedAt: Date.now(),
    };
  };

  const handleExportPdf = async (illustrated: boolean) => {
    if (isTrial) {
      onRequestUpgrade("Saving A4 PDF requires Full Access");
      return;
    }
    const chosen = items.filter((s) => selectedIds.includes(s.id));
    const queue = chosen.flatMap((sub) => {
      const d = buildSingleSubjectDesign(sub, illustrated);
      return Array.from({ length: copiesEach }, () => ({ design: d, subjectName: getLabel(sub) }));
    });
    await exportA4StickersPDF(queue, { orientation: "portrait", marginMm: 8, gapMm: 4 }, "subject-only-stickers-a4.pdf");
  };

  const handlePreviewPrint = (illustrated: boolean) => {
    const first = items.find((s) => selectedIds.includes(s.id)) || items[0];
    const base = buildSingleSubjectDesign(first, illustrated);
    base.subjects = items
      .filter((s) => selectedIds.includes(s.id))
      .map((s) => {
        const art = getArt(s.id);
        return {
          id: s.id,
          name: getLabel(s),
          medium: "Auto" as const,
          copies: copiesEach,
          artSrc: illustrated ? art.src : undefined,
          borderColor: illustrated ? art.border : "#1e293b",
          accentColor: illustrated ? art.accent : "#0f172a",
          bgColor2: illustrated ? art.bg2 : "#ffffff",
        };
      });
    onSendToA4Print(base);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            DIE-CUT SUBJECT BADGES
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">Subject-only stickers · විෂය ස්ටිකර්</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Unique high-resolution vinyl sticker illustration for every school subject (63 × 64 mm)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as DesignLanguage)}
            className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs font-semibold"
          >
            <option value="English">English</option>
            <option value="Sinhala">Sinhala (සිංහල)</option>
            <option value="Tamil">Tamil (தமிழ்)</option>
            <option value="Sinhala + English">Sinhala + English</option>
          </select>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[var(--muted)]">Copies each:</span>
            <input
              type="number"
              min={1}
              max={50}
              value={copiesEach}
              onChange={(e) => setCopiesEach(Math.max(1, Number(e.target.value) || 1))}
              className="w-16 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold"
            />
          </div>
        </div>
      </div>

      {/* Subject Selection Chips */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap gap-2">
        {items.map((sub) => {
          const active = selectedIds.includes(sub.id);
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() =>
                setSelectedIds((prev) => (active ? prev.filter((x) => x !== sub.id) : [...prev, sub.id]))
              }
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                active
                  ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white"
                  : "bg-[var(--surface-input)] border-[var(--line-blue)] hover:border-[var(--primary-blue)]"
              }`}
            >
              {active && <Check className="w-3 h-3" />}
              {getLabel(sub)}
            </button>
          );
        })}
      </div>

      {/* Illustrated Die-Cut Set */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">Illustrated vinyl subject stickers</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleExportPdf(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Save A4 PDF
            </button>
            <button
              type="button"
              onClick={() => handlePreviewPrint(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Preview and print set
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items
            .filter((s) => selectedIds.includes(s.id))
            .map((sub) => {
              const art = getArt(sub.id);
              return (
                <div key={sub.id}>
                  <div
                    className="group relative rounded-[20px] p-2.5 flex flex-col items-center justify-between overflow-hidden"
                    style={{
                      aspectRatio: "63 / 64",
                      background: `linear-gradient(155deg, ${art.bg} 0%, ${art.bg2} 100%)`,
                      border: `3px solid ${art.border}`,
                      boxShadow: `0 0 0 2.5px #ffffff, 0 10px 22px -6px rgba(15,23,42,0.22)`,
                    }}
                  >
                    {/* Subtle vinyl gloss highlight */}
                    <div
                      className="pointer-events-none absolute inset-0 z-20"
                      style={{
                        background:
                          "linear-gradient(125deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.04) 30%, transparent 50%)",
                      }}
                    />

                    {/* Large Transparent Cutout Illustration */}
                    <div className="relative z-10 flex-1 w-full flex items-center justify-center min-h-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={art.src}
                        alt={sub.en}
                        className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.18)] group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Bold Full-Width Subject Title (no inner box clutter) */}
                    <p
                      className="relative z-10 w-full text-center font-black text-[15px] sm:text-base leading-tight tracking-tight truncate mt-1"
                      style={{
                        color: art.accent,
                        fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif",
                        textShadow: "0 1px 0 rgba(255,255,255,0.95), 0 0 8px rgba(255,255,255,0.9)",
                      }}
                    >
                      {getLabel(sub)}
                    </p>
                  </div>
                  <p className="text-[10px] font-mono text-center text-[var(--muted)] mt-1.5">
                    63 × 64 mm · ×{copiesEach}
                  </p>
                </div>
              );
            })}
        </div>
      </section>

      {/* Classic Minimalist Print Set */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">Classic framed subject set (Minimal ink)</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleExportPdf(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Save A4 PDF
            </button>
            <button
              type="button"
              onClick={() => handlePreviewPrint(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print classic set
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {items
            .filter((s) => selectedIds.includes(s.id))
            .map((sub) => (
              <div
                key={`cls-${sub.id}`}
                className="p-4 rounded-2xl bg-white border-2 border-slate-900 text-center flex flex-col items-center justify-center gap-1 shadow-xs"
                style={{ boxShadow: "inset 0 0 0 2px #fff, inset 0 0 0 3px #cbd5e1" }}
              >
                <p className="text-sm font-extrabold text-slate-900" style={{ fontFamily: "'Playfair Display', 'Noto Sans Sinhala', serif" }}>
                  {getLabel(sub)}
                </p>
                <p className="text-[10px] font-mono text-slate-500">63 × 64 mm · ×{copiesEach}</p>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
