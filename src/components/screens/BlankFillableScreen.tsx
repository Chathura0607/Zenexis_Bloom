"use client";

import React, { useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { createDefaultField } from "@/lib/templates";
import { DesignLanguage, StickerDesign } from "@/lib/types";
import { StickerCanvas } from "../StickerCanvas";
import { Printer } from "lucide-react";

interface BlankFillableScreenProps {
  onPreviewA4: (design: StickerDesign) => void;
}

const CARTOON_9 = [
  { id: "blue-scholar", name: "Blue Scholar", bg: "#eff6ff", bg2: "#bfdbfe", border: "#2563eb", asset: "stitch-cute" },
  { id: "pink-notebook", name: "Pink Notebook", bg: "#fdf2f8", bg2: "#fbcfe8", border: "#db2777", asset: "princess-kitty" },
  { id: "purple-reader", name: "Purple Reader", bg: "#faf5ff", bg2: "#e9d5ff", border: "#9333ea", asset: "fairy-bunny" },
  { id: "sunny-schoolgirl", name: "Sunny Schoolgirl", bg: "#fefce8", bg2: "#fef08a", border: "#ca8a04", asset: "sunflower-bright" },
  { id: "skate-club", name: "Skate Club", bg: "#fff7ed", bg2: "#fed7aa", border: "#ea580c", asset: "tiger-trail" },
  { id: "robot-buddy", name: "Robot Buddy", bg: "#f1f5f9", bg2: "#cbd5e1", border: "#334155", asset: "robot-buddy" },
  { id: "space-pilot", name: "Space Pilot", bg: "#eef2ff", bg2: "#c7d2fe", border: "#4f46e5", asset: "astronaut-pilot" },
  { id: "rainbow-kitten", name: "Rainbow Kitten", bg: "#fff1f2", bg2: "#fecdd3", border: "#f43f5e", asset: "rainbow-kitten" },
  { id: "little-elephant", name: "Little Elephant", bg: "#ecfdf5", bg2: "#a7f3d0", border: "#059669", asset: "little-elephant" },
];

export function BlankFillableScreen({ onPreviewA4 }: BlankFillableScreenProps) {
  const [selectedId, setSelectedId] = useState("blue-scholar");
  const [mode, setMode] = useState<"blank" | "fill">("blank");
  const [language, setLanguage] = useState<DesignLanguage>("English");
  const [includeSubject, setIncludeSubject] = useState(true);
  const [studentName, setStudentName] = useState("Sanduni Jayawardena");
  const [schoolName, setSchoolName] = useState("Ananda Balika Vidyalaya");
  const [grade, setGrade] = useState("Grade 04");
  const [subject, setSubject] = useState("Mathematics");

  const card = CARTOON_9.find((c) => c.id === selectedId) || CARTOON_9[0];
  const assetSrc = BUILT_IN_ASSETS.find((a) => a.id === card.asset)?.src || "";

  const lbl =
    language === "Sinhala"
      ? { name: "නම:", school: "පාසල:", grade: "ශ්‍රේණිය:", subj: "විෂය:" }
      : language === "Tamil"
        ? { name: "பெயர்:", school: "பாடசாலை:", grade: "தரம்:", subj: "பாடம்:" }
        : { name: "Name:", school: "School:", grade: "Grade:", subj: "Subject:" };

  const buildDesign = (): StickerDesign => ({
    id: `blank-fill-${Date.now()}`,
    title: `${card.name} (${mode === "blank" ? "Blank" : "Filled"})`,
    mode: "sticker",
    templateId: card.id,
    language,
    studentName: mode === "blank" ? "........................" : studentName,
    studentNameEn: studentName,
    schoolName: mode === "blank" ? "........................" : schoolName,
    schoolNameEn: schoolName,
    grade: mode === "blank" ? "................" : grade,
    classDivision: "No class",
    gradeFormat: "Grade 05 - A",
    showClassDivision: false,
    copies: 8,
    widthMm: 88,
    heightMm: 54,
    bgFillStyle: "gradient",
    bgColor: card.bg,
    bgColor2: card.bg2,
    borderColor: card.border,
    borderThicknessMm: 1.2,
    borderStyle: "solid",
    borderRadiusPx: 14,
    accentColor: card.border,
    pattern: "dots",
    decorations: assetSrc ? [{ id: "bf-art", src: assetSrc, x: 16, y: 50, size: 54, rotation: 0, zIndex: 1 }] : [],
    subjects: [{ id: "bf-s", name: mode === "blank" ? "................" : subject, medium: "Auto", copies: 8 }],
    fields: {
      name: createDefaultField("name", "Name", mode === "blank" ? "........................" : studentName, {
        x: 33,
        y: 14,
        boxWidth: 62,
        fontSize: 13,
        color: "#0f172a",
        caption: lbl.name,
      }),
      subject: createDefaultField("subject", "Subject", mode === "blank" ? "................" : subject, {
        visible: includeSubject,
        x: 33,
        y: 35,
        boxWidth: 62,
        fontSize: 13,
        color: card.border,
        caption: lbl.subj,
      }),
      grade: createDefaultField("grade", "Grade", mode === "blank" ? "................" : grade, {
        x: 33,
        y: includeSubject ? 56 : 42,
        boxWidth: 62,
        fontSize: 12,
        color: "#0f172a",
        caption: lbl.grade,
      }),
      school: createDefaultField("school", "School", mode === "blank" ? "........................" : schoolName, {
        x: 33,
        y: includeSubject ? 76 : 66,
        boxWidth: 62,
        fontSize: 11,
        color: "#0f172a",
        caption: lbl.school,
      }),
      extra1: createDefaultField("extra1", "Extra", "", { visible: false }),
      extra2: createDefaultField("extra2", "Extra", "", { visible: false }),
      extra3: createDefaultField("extra3", "Extra", "", { visible: false }),
    },
    updatedAt: Date.now(),
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">88 × 54 MM LABELS</p>
          <h1 className="text-xl font-extrabold mt-0.5">Blank & fillable stickers</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Print pre-printed dotted-line stickers for handwriting or fill details digitally
          </p>
        </div>
        <button
          type="button"
          onClick={() => onPreviewA4(buildDesign())}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          Preview A4 print sheet
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
            <h2 className="text-sm font-bold">Cartoon designs (88 × 54 mm)</h2>
            <div className="grid grid-cols-3 gap-2.5">
              {CARTOON_9.map((c) => {
                const src = BUILT_IN_ASSETS.find((a) => a.id === c.asset)?.src || "";
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                      selectedId === c.id ? "ring-2 ring-[var(--primary-blue)]" : ""
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${c.bg}, ${c.bg2})`,
                      borderColor: c.border,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={c.name} className="w-10 h-10 mx-auto object-contain" />
                    <p className="text-[11px] font-bold text-slate-900 mt-1.5">{c.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl bg-[var(--surface-input)] p-1 border border-[var(--line-blue)] text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setMode("blank")}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer ${mode === "blank" ? "bg-[var(--primary-blue)] text-white" : ""}`}
                >
                  Blank lines
                </button>
                <button
                  type="button"
                  onClick={() => setMode("fill")}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer ${mode === "fill" ? "bg-[var(--primary-blue)] text-white" : ""}`}
                >
                  Fill in details
                </button>
              </div>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as DesignLanguage)}
                className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
              >
                <option value="English">English</option>
                <option value="Sinhala">Sinhala (සිංහල)</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={includeSubject} onChange={(e) => setIncludeSubject(e.target.checked)} />
              Include subject row
            </label>

            {mode === "fill" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Student name"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                />
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                />
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="Grade"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                />
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="School name"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                />
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-5">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 sticky top-20 space-y-4">
            <h2 className="text-sm font-bold">Live Preview · 88 × 54 mm</h2>
            <div className="flex justify-center py-6 bg-[var(--surface-input)] rounded-2xl border border-[var(--line-blue)]">
              <StickerCanvas design={buildDesign()} widthPx={352} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
