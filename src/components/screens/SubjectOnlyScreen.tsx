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

export interface SubjectArtEntry {
  src: string;
  bg: string;
  bg2: string;
  border: string;
  accent: string;
}

export const SUBJECT_ART_MAP: Record<string, SubjectArtEntry> = {
  buddhism: { src: "/art/subj-buddhism.png", bg: "#fff9dc", bg2: "#fef08a", border: "#f59e0b", accent: "#1e296b" },
  sinhala: { src: "/art/subj-sinhala.png", bg: "#fdf2f8", bg2: "#fce7f3", border: "#ec4899", accent: "#831843" },
  mathematics: { src: "/art/subj-maths.png", bg: "#eff6ff", bg2: "#dbeafe", border: "#2563eb", accent: "#1e3a8a" },
  science: { src: "/art/subj-science.png", bg: "#ecfeff", bg2: "#cffafe", border: "#0891b2", accent: "#155e75" },
  history: { src: "/art/subj-history.png", bg: "#fff7ed", bg2: "#ffedd5", border: "#ea580c", accent: "#7c2d12" },
  english: { src: "/art/subj-english.png", bg: "#f5f3ff", bg2: "#ede9fe", border: "#7c3aed", accent: "#4c1d95" },
  tamil: { src: "/art/subj-tamil.png", bg: "#fff1f2", bg2: "#ffe4e6", border: "#e11d48", accent: "#881337" },
  environment: { src: "/art/subj-environment.png", bg: "#f0fdf4", bg2: "#dcfce7", border: "#16a34a", accent: "#14532d" },
  ict: { src: "/art/subj-ict.png", bg: "#eef2ff", bg2: "#e0e7ff", border: "#4f46e5", accent: "#312e81" },
  art: { src: "/art/subj-art.png", bg: "#fff1f2", bg2: "#fce7f3", border: "#db2777", accent: "#831843" },
  music: { src: "/art/subj-music.png", bg: "#faf5ff", bg2: "#f3e8ff", border: "#9333ea", accent: "#581c87" },
  dance: { src: "/art/subj-dance.png", bg: "#fdf2f8", bg2: "#fbcfe8", border: "#ec4899", accent: "#9d174d" },
  health: { src: "/art/subj-health.png", bg: "#f0fdf4", bg2: "#d1fae5", border: "#059669", accent: "#064e3b" },
  geography: { src: "/art/subj-geography.png", bg: "#f0f9ff", bg2: "#e0f2fe", border: "#0284c7", accent: "#0c4a6e" },
  civic: { src: "/art/subj-civic.png", bg: "#eef2ff", bg2: "#dbeafe", border: "#3730a3", accent: "#1e1b4b" },
  agriculture: { src: "/art/subj-agriculture.png", bg: "#f7fee7", bg2: "#dcfce7", border: "#65a30d", accent: "#365314" },
  drama: { src: "/art/subj-drama.png", bg: "#fffbeb", bg2: "#fef3c7", border: "#d97706", accent: "#78350f" },
  commerce: { src: "/art/subj-commerce.png", bg: "#eff6ff", bg2: "#dbeafe", border: "#0369a1", accent: "#0c4a6e" },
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
  "agriculture",
  "drama",
  "commerce",
];

type CutGuideMode = "dashed" | "solid" | "none";

export function SubjectOnlyScreen({ isTrial, onRequestUpgrade, onSendToA4Print }: SubjectOnlyScreenProps) {
  const [lang, setLang] = useState<DesignLanguage>("English");
  const [cutGuide, setCutGuide] = useState<CutGuideMode>("dashed");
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
      si:
        id === "dance"
          ? "නැටුම්"
          : id === "music"
            ? "සංගීතය"
            : id === "agriculture"
              ? "කෘෂිකර්මය"
              : id === "drama"
                ? "නාට්‍ය හා රංග කලාව"
                : id === "commerce"
                  ? "ව්‍යාපාර අධ්‍යයනය"
                  : id,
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

  const getArt = (id: string): SubjectArtEntry =>
    SUBJECT_ART_MAP[id] || {
      src: "/art/book-buddy.png",
      bg: "#eff6ff",
      bg2: "#dbeafe",
      border: "#2563eb",
      accent: "#1e3a8a",
    };

  const buildSingleSubjectDesign = (sub: (typeof items)[number], illustrated: boolean): StickerDesign => {
    const art = getArt(sub.id);
    const borderStyle: StickerDesign["borderStyle"] = illustrated ? cutGuide : "solid";
    const borderColor = illustrated
      ? cutGuide === "dashed"
        ? "#cbd5e1"
        : cutGuide === "solid"
          ? "#cbd5e1"
          : "#ffffff"
      : "#1e293b";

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
      bgFillStyle: "solid",
      bgColor: "#ffffff",
      bgColor2: "#ffffff",
      borderColor,
      borderThicknessMm: illustrated ? (cutGuide === "none" ? 0 : 0.45) : 1.2,
      borderStyle,
      borderRadiusPx: illustrated ? 10 : 12,
      accentColor: art.accent,
      pattern: "none",
      decorations: illustrated
        ? [
            {
              id: `sub-art-${sub.id}`,
              src: art.src,
              x: 50,
              y: 41,
              size: 74,
              rotation: 0,
              zIndex: 2,
            },
          ]
        : [],
      subjects: [{ id: sub.id, name: getLabel(sub), medium: "Auto", copies: copiesEach }],
      fields: {
        name: createDefaultField("name", "Name", "", { visible: false }),
        subject: createDefaultField("subject", "Subject", getLabel(sub), {
          visible: true,
          x: 6,
          y: illustrated ? 71 : 36,
          boxWidth: 88,
          boxHeight: illustrated ? 22 : 28,
          align: "center",
          englishFont: "Fredoka",
          fontSize: illustrated ? 19 : 22,
          weight: 700,
          color: illustrated ? art.accent : "#0f172a",
          pillBg: illustrated ? art.bg2 : undefined,
          pillBorder: illustrated ? art.border : undefined,
          pillBorderWidth: 2.8,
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
          accentColor: illustrated ? art.accent : "#0f172a",
          pillBg: illustrated ? art.bg2 : undefined,
          pillBorder: illustrated ? art.border : undefined,
        };
      });
    onSendToA4Print(base);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            INK-SAVER PURE WHITE · DIE-CUT PILL
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">Subject-only stickers · විෂය ස්ටිකර්</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Clean white paper background with trim outline &amp; unified overlapping subject capsule pill (63 × 64 mm)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Cut Outline Mode Toggle */}
          <div className="inline-flex rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-0.5 text-[11px] font-semibold">
            {(
              [
                { id: "dashed", label: "Dashed cut" },
                { id: "solid", label: "Thin box" },
                { id: "none", label: "Die-cut only" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCutGuide(opt.id)}
                className={`px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  cutGuide === opt.id ? "bg-[var(--primary-blue)] text-white" : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Subject language"
            id="subject-only-lang"
            name="subjectLanguage"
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
            <span className="text-[var(--muted)]">Copies:</span>
            <input
              aria-label="Copies per subject"
              id="subject-only-copies"
              name="copiesEach"
              type="number"
              min={1}
              max={50}
              value={copiesEach}
              onChange={(e) => setCopiesEach(Math.max(1, Number(e.target.value) || 1))}
              className="w-14 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold"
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

      {/* Pure White Die-Cut Pill Stickers */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Die-cut pill subject stickers</h2>
            <p className="text-[11px] text-[var(--muted)]">
              Zero background ink — artwork overlaps directly onto the pastel capsule pill.
            </p>
          </div>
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
              const frameClass =
                cutGuide === "dashed"
                  ? "border-[1.5px] border-dashed border-slate-300"
                  : cutGuide === "solid"
                    ? "border border-slate-300"
                    : "border border-transparent shadow-sm";

              return (
                <div key={sub.id}>
                  <div
                    className={`group relative rounded-xl bg-white p-2 flex flex-col items-center justify-end overflow-hidden ${frameClass}`}
                    style={{ aspectRatio: "63 / 64" }}
                  >
                    {/* Unified Die-Cut Sticker Cluster: Artwork sitting right onto the pill */}
                    <div className="relative z-10 flex-1 w-full flex items-end justify-center min-h-0 -mb-3.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={art.src}
                        alt={sub.en}
                        className="w-[92%] h-[96%] object-contain object-bottom drop-shadow-[0_4px_8px_rgba(15,23,42,0.14)] group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Signature Rounded Capsule Pill Banner (no synthetic 900 faux-bold clipping!) */}
                    <div
                      className="relative z-20 w-[94%] rounded-full px-3 py-1.5 text-center truncate"
                      style={{
                        background: `linear-gradient(180deg, #fffef9 0%, ${art.bg2} 100%)`,
                        border: `2.8px solid ${art.border}`,
                        boxShadow: "0 0 0 2.5px #ffffff, 0 4px 10px -4px rgba(15,23,42,0.25)",
                      }}
                    >
                      <span
                        className="block font-bold text-[15px] leading-tight tracking-tight truncate"
                        style={{
                          color: art.accent,
                          fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif",
                        }}
                      >
                        {getLabel(sub)}
                      </span>
                    </div>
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
          <h2 className="text-base font-bold">Classic framed subject set (Text only)</h2>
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
                className="p-4 rounded-xl bg-white border border-dashed border-slate-400 text-center flex flex-col items-center justify-center gap-1"
              >
                <p
                  className="text-sm font-bold text-slate-900"
                  style={{ fontFamily: "'Playfair Display', 'Noto Sans Sinhala', serif" }}
                >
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
