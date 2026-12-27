"use client";

import React, { useState } from "react";
import { createDefaultField } from "@/lib/templates";
import { DesignLanguage, StickerDesign } from "@/lib/types";
import { StickerCanvas } from "../StickerCanvas";
import { Printer } from "lucide-react";

interface BlankFillableScreenProps {
  onPreviewA4: (design: StickerDesign) => void;
}

const STUDIO_BLANK_9 = [
  { id: "unicorn", name: "Rainbow Unicorn", bg: "#fff5fb", bg2: "#fce7f3", border: "#ec4899", accent: "#be185d", src: "/art/rainbow-unicorn.png" },
  { id: "book-buddy", name: "Book Buddy", bg: "#f0f7ff", bg2: "#dbeafe", border: "#2563eb", accent: "#1e40af", src: "/art/book-buddy.png" },
  { id: "gingham-bunny", name: "Gingham Bunny", bg: "#fff5f6", bg2: "#ffe4e6", border: "#f43f5e", accent: "#be123c", src: "/art/gingham-bunny.png" },
  { id: "daisy-bear", name: "Daisy Bear", bg: "#fffdf0", bg2: "#fef9c3", border: "#eab308", accent: "#a16207", src: "/art/teddy-daisies.png" },
  { id: "school-bus", name: "School Bus", bg: "#fffaf2", bg2: "#ffedd5", border: "#f59e0b", accent: "#b45309", src: "/art/school-bus.png" },
  { id: "ict-robot", name: "Robot Scholar", bg: "#f3f4ff", bg2: "#e0e7ff", border: "#4f46e5", accent: "#3730a3", src: "/art/subj-ict.png" },
  { id: "space-pilot", name: "Space Explorer", bg: "#f7f5ff", bg2: "#ede9fe", border: "#7c3aed", accent: "#5b21b6", src: "/art/space-astronaut.png" },
  { id: "rose-bow", name: "Rose Bow", bg: "#fff5fa", bg2: "#fdf2f8", border: "#db2777", accent: "#9d174d", src: "/art/rose-princess.png" },
  { id: "football-hero", name: "Football Hero", bg: "#f2faff", bg2: "#e0f2fe", border: "#0284c7", accent: "#0369a1", src: "/art/football-hero.png" },
];

export function BlankFillableScreen({ onPreviewA4 }: BlankFillableScreenProps) {
  const [selectedId, setSelectedId] = useState("unicorn");
  const [mode, setMode] = useState<"blank" | "fill">("blank");
  const [language, setLanguage] = useState<DesignLanguage>("English");
  const [includeSubject, setIncludeSubject] = useState(true);
  const [studentName, setStudentName] = useState("Sanduni Jayawardena");
  const [schoolName, setSchoolName] = useState("Ananda Balika Vidyalaya");
  const [grade, setGrade] = useState("Grade 04");
  const [subject, setSubject] = useState("Mathematics");

  const card = STUDIO_BLANK_9.find((c) => c.id === selectedId) || STUDIO_BLANK_9[0];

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
    bgFillStyle: "solid",
    bgColor: "#ffffff",
    bgColor2: "#ffffff",
    borderColor: "#cbd5e1",
    borderThicknessMm: 0.45,
    borderStyle: "dashed",
    borderRadiusPx: 10,
    accentColor: card.accent,
    pattern: "none",
    decorations: [{ id: "bf-art", src: card.src, x: 21, y: 50, size: 86, rotation: 0, zIndex: 1 }],
    subjects: [{ id: "bf-s", name: mode === "blank" ? "................" : subject, medium: "Auto", copies: 8 }],
    fields: {
      name: createDefaultField("name", "Name", mode === "blank" ? "........................" : studentName, {
        x: 39,
        y: 13,
        boxWidth: 57,
        fontSize: 13,
        weight: 700,
        color: "#0f172a",
        caption: lbl.name,
      }),
      subject: createDefaultField("subject", "Subject", mode === "blank" ? "................" : subject, {
        visible: includeSubject,
        x: 39,
        y: 35,
        boxWidth: 57,
        fontSize: 13,
        weight: 700,
        color: card.accent,
        caption: lbl.subj,
      }),
      grade: createDefaultField("grade", "Grade", mode === "blank" ? "................" : grade, {
        x: 39,
        y: includeSubject ? 56 : 42,
        boxWidth: 57,
        fontSize: 12,
        weight: 700,
        color: "#0f172a",
        caption: lbl.grade,
      }),
      school: createDefaultField("school", "School", mode === "blank" ? "........................" : schoolName, {
        x: 39,
        y: includeSubject ? 75 : 66,
        boxWidth: 57,
        fontSize: 10.5,
        weight: 600,
        color: "#334155",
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
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            88 × 54 MM DIE-CUT LABELS
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">Blank &amp; fillable stickers · හිස් ඉරි සහිත ස්ටිකර්</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Print real illustrated dotted-line stickers for handwriting or fill details digitally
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
            <h2 className="text-sm font-bold">Studio character designs (88 × 54 mm)</h2>
            <div className="grid grid-cols-3 gap-3">
              {STUDIO_BLANK_9.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`group p-2.5 rounded-xl bg-white text-center cursor-pointer transition-all ${
                    selectedId === c.id ? "ring-2 ring-[var(--primary-blue)] border-2 border-[var(--primary-blue)] shadow-md" : "border-[1.5px] border-dashed border-slate-300 hover:border-slate-500"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.src}
                    alt={c.name}
                    className="w-24 h-24 mx-auto object-contain drop-shadow-[0_4px_8px_rgba(15,23,42,0.14)] group-hover:scale-105 transition-transform"
                  />
                  <span
                    className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold truncate max-w-full"
                    style={{ background: c.bg2, color: c.accent, border: `1.8px solid ${c.border}` }}
                  >
                    {c.name}
                  </span>
                </button>
              ))}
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
            <h2 className="text-sm font-bold">Live Vinyl Preview · 88 × 54 mm</h2>
            <div className="flex justify-center py-6 bg-[var(--surface-input)] rounded-2xl border border-[var(--line-blue)]">
              <StickerCanvas design={buildDesign()} widthPx={352} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
