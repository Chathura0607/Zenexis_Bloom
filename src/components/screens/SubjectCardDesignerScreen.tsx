"use client";

import React, { useMemo, useState } from "react";
import { GRADES_LIST, SUBJECT_CATALOG } from "@/lib/subjects";
import { createDefaultField } from "@/lib/templates";
import { StickerDesign } from "@/lib/types";
import { SUBJECT_ART_MAP } from "./SubjectOnlyScreen";
import { Check, Plus, Printer, Search, Sparkles } from "lucide-react";

interface SubjectCardDesignerScreenProps {
  onEditCardsInStudio: (design: StickerDesign) => void;
  onPrintCards: (design: StickerDesign) => void;
}

const CARD_LAYOUTS = [
  { id: "colourful", name: "Colourful (Glossy Pill)", bg: "#ffffff", bg2: "#dbeafe", border: "#2563eb", text: "#0f172a", useSubjectArt: true, dark: false },
  { id: "island", name: "Island Adventures", bg: "#f0fdf4", bg2: "#bbf7d0", border: "#059669", text: "#064e3b", useSubjectArt: true, dark: false },
  { id: "sunset", name: "Sunset Readers", bg: "#fff7ed", bg2: "#fed7aa", border: "#ea580c", text: "#431407", useSubjectArt: true, dark: false },
  { id: "top", name: "Subject at the top", bg: "#fdf2f8", bg2: "#fbcfe8", border: "#db2777", text: "#500724", useSubjectArt: true, dark: false },
  { id: "royal", name: "Midnight Gold", bg: "#0f1f3d", bg2: "#1e3a6d", border: "#e2b24e", text: "#f8fafc", useSubjectArt: true, dark: true },
  { id: "classic", name: "Classic Minimal", bg: "#ffffff", bg2: "#f8fafc", border: "#1e293b", text: "#0f172a", useSubjectArt: false, dark: false },
];

function findSubjectArt(subjectName: string) {
  const lower = subjectName.toLowerCase();
  const catalogMatch = SUBJECT_CATALOG.find(
    (s) => s.en.toLowerCase() === lower || s.si === subjectName || s.ta === subjectName
  );
  if (catalogMatch && SUBJECT_ART_MAP[catalogMatch.id]) {
    return SUBJECT_ART_MAP[catalogMatch.id];
  }
  if (lower.includes("math")) return SUBJECT_ART_MAP.mathematics;
  if (lower.includes("sci")) return SUBJECT_ART_MAP.science;
  if (lower.includes("buddh")) return SUBJECT_ART_MAP.buddhism;
  if (lower.includes("sinhal")) return SUBJECT_ART_MAP.sinhala;
  if (lower.includes("eng")) return SUBJECT_ART_MAP.english;
  if (lower.includes("hist")) return SUBJECT_ART_MAP.history;
  if (lower.includes("ict") || lower.includes("comp")) return SUBJECT_ART_MAP.ict;
  if (lower.includes("art") || lower.includes("aest")) return SUBJECT_ART_MAP.art;
  if (lower.includes("music")) return SUBJECT_ART_MAP.music;
  if (lower.includes("health") || lower.includes("sport")) return SUBJECT_ART_MAP.health;
  if (lower.includes("geo")) return SUBJECT_ART_MAP.geography;
  if (lower.includes("civic")) return SUBJECT_ART_MAP.civic;
  if (lower.includes("env")) return SUBJECT_ART_MAP.environment;
  if (lower.includes("dance")) return SUBJECT_ART_MAP.dance;
  if (lower.includes("agri")) return SUBJECT_ART_MAP.agriculture;
  return {
    src: "/art/book-buddy.jpg",
    bg: "#eff6ff",
    bg2: "#dbeafe",
    border: "#2563eb",
    accent: "#1e40af",
  };
}

export function SubjectCardDesignerScreen({ onEditCardsInStudio, onPrintCards }: SubjectCardDesignerScreenProps) {
  const [layoutId, setLayoutId] = useState("colourful");
  const [cardMode, setCardMode] = useState<"full" | "subject-only">("full");
  const [writeByHand, setWriteByHand] = useState(false);
  const [grade, setGrade] = useState("Grade 11");
  const [classDiv, setClassDiv] = useState("A");
  const [studentName, setStudentName] = useState("Nethmi Silva");
  const [schoolName, setSchoolName] = useState("Visakha Vidyalaya");
  const [group, setGroup] = useState<"Main subjects" | "Grades 1–5" | "All subjects" | "Selected subjects">("Main subjects");
  const [query, setQuery] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [selectedNames, setSelectedNames] = useState<string[]>([
    "Mathematics",
    "Sinhala",
    "English",
    "Science",
    "History",
    "Buddhism",
  ]);
  const [showCount, setShowCount] = useState(12);

  const layout = CARD_LAYOUTS.find((l) => l.id === layoutId) || CARD_LAYOUTS[0];

  const displayedSubjects = useMemo(() => {
    let list = SUBJECT_CATALOG.map((s) => s.en);
    if (group === "Main subjects") {
      list = SUBJECT_CATALOG.slice(0, 12).map((s) => s.en);
    } else if (group === "Grades 1–5") {
      list = SUBJECT_CATALOG.filter((s) => s.category === "Grades 1-5").map((s) => s.en);
    } else if (group === "Selected subjects") {
      list = selectedNames;
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((n) => n.toLowerCase().includes(q));
    }
    return Array.from(new Set([...list, ...selectedNames.filter(() => group === "Selected subjects")]));
  }, [group, query, selectedNames]);

  const toggleSelect = (name: string) => {
    setSelectedNames((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
  };

  const buildDesign = (previewSubject?: string): StickerDesign => {
    const heroSubject = previewSubject || selectedNames[0] || "Mathematics";
    const art = findSubjectArt(heroSubject);
    return {
      id: `subj-cards-${Date.now()}`,
      title: `${layout.name} Subject Cards`,
      mode: "sticker",
      templateId: layout.id,
      language: "English",
      studentName: cardMode === "full" ? studentName : "",
      studentNameEn: studentName,
      schoolName: cardMode === "full" ? schoolName : "",
      schoolNameEn: schoolName,
      grade: cardMode === "full" ? grade : "",
      classDivision: classDiv,
      gradeFormat: "Grade 05 - A",
      showClassDivision: Boolean(classDiv),
      copies: 1,
      widthMm: 90,
      heightMm: 56,
      bgFillStyle: "gradient",
      bgColor: layout.dark ? layout.bg : "#ffffff",
      bgColor2: layout.dark ? layout.bg2 : art.bg2,
      borderColor: layout.dark ? layout.border : layout.useSubjectArt ? art.border : layout.border,
      borderThicknessMm: 1.4,
      borderStyle: "solid",
      borderRadiusPx: 16,
      accentColor: layout.useSubjectArt ? art.accent : layout.border,
      pattern: "none",
      decorations: layout.useSubjectArt
        ? [{ id: "sc-art-0", src: art.src, x: 20, y: 66, size: 54, rotation: 0, zIndex: 1 }]
        : [],
      subjects: (selectedNames.length > 0 ? selectedNames : ["Mathematics"]).map((n, i) => {
        const sArt = findSubjectArt(n);
        return {
          id: `sc-${i}`,
          name: writeByHand ? "...................." : n,
          medium: "English" as const,
          copies: 1,
          artSrc: layout.useSubjectArt ? sArt.src : undefined,
          borderColor: layout.dark ? layout.border : layout.useSubjectArt ? sArt.border : layout.border,
          accentColor: layout.dark ? "#e2b24e" : layout.useSubjectArt ? sArt.accent : layout.border,
          bgColor2: layout.dark ? layout.bg2 : layout.useSubjectArt ? sArt.bg2 : layout.bg2,
        };
      }),
      fields: {
        name: createDefaultField("name", "Name", studentName, {
          visible: cardMode === "full",
          x: 8,
          y: 12,
          boxWidth: 84,
          align: "center",
          fontSize: 18,
          color: layout.dark ? "#ffffff" : "#0f172a",
        }),
        grade: createDefaultField("grade", "Grade", `${grade}${classDiv ? ` - ${classDiv}` : ""}`, {
          visible: cardMode === "full",
          x: 8,
          y: 34,
          boxWidth: 84,
          align: "center",
          fontSize: 12,
          color: layout.dark ? "#cbd5e1" : "#334155",
        }),
        school: createDefaultField("school", "School", schoolName, {
          visible: cardMode === "full",
          x: 8,
          y: 47,
          boxWidth: 84,
          align: "center",
          fontSize: 11,
          color: layout.dark ? "#94a3b8" : "#475569",
        }),
        subject: createDefaultField("subject", "Subject", writeByHand ? "...................." : heroSubject, {
          x: layout.useSubjectArt ? 34 : 8,
          y: cardMode === "subject-only" ? 42 : 68,
          boxWidth: layout.useSubjectArt ? 60 : 84,
          align: "center",
          fontSize: 16,
          color: layout.dark ? "#fde68a" : layout.useSubjectArt ? art.accent : layout.border,
        }),
        extra1: createDefaultField("extra1", "Extra 1", "", { visible: false }),
        extra2: createDefaultField("extra2", "Extra 2", "", { visible: false }),
        extra3: createDefaultField("extra3", "Extra 3", "", { visible: false }),
      },
      updatedAt: Date.now(),
    };
  };

  return (
    <div className="space-y-5">
      {/* Studio Hero Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0e2240] via-[#133252] to-[#11444a] border border-[#2d5868] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 text-white">
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight">Subject card designer</h1>
          <p className="text-xs text-slate-200/90">
            Enter student details once. Every subject gets its own glossy illustrated emblem card &amp; prints cleanly on A4.
          </p>
          <div className="inline-flex rounded-xl bg-white/10 p-1 border border-white/15 text-xs font-bold">
            <button
              type="button"
              onClick={() => setCardMode("subject-only")}
              className={`px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors ${cardMode === "subject-only" ? "bg-blue-500 text-white" : "text-slate-200 hover:text-white"}`}
            >
              Subject only
            </button>
            <button
              type="button"
              onClick={() => setCardMode("full")}
              className={`px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors ${cardMode === "full" ? "bg-blue-500 text-white" : "text-slate-200 hover:text-white"}`}
            >
              With student details
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-white/15 text-white text-xs font-bold">
            {selectedNames.length} selected
          </span>
          <button
            type="button"
            onClick={() => onEditCardsInStudio(buildDesign())}
            className="px-4 py-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
          >
            Edit selected cards
          </button>
          <button
            type="button"
            onClick={() => onPrintCards(buildDesign())}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-white text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print A4
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end">
        <div>
          <label className="block text-[var(--muted)] mb-1 font-medium">Card layout</label>
          <select
            value={layoutId}
            onChange={(e) => setLayoutId(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 font-semibold"
          >
            {CARD_LAYOUTS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[var(--muted)] mb-1 font-medium">Grade</label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
          >
            {GRADES_LIST.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[var(--muted)] mb-1 font-medium">Class / Division</label>
          <input
            type="text"
            value={classDiv}
            onChange={(e) => setClassDiv(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
        </div>
        <div>
          <label className="block text-[var(--muted)] mb-1 font-medium">Student name</label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
        </div>
        <div>
          <label className="block text-[var(--muted)] mb-1 font-medium">School name</label>
          <input
            type="text"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          />
        </div>
        <label className="h-9 px-3 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] inline-flex items-center gap-2 font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={writeByHand}
            onChange={(e) => setWriteByHand(e.target.checked)}
            className="accent-[var(--primary-blue)]"
          />
          <span className="truncate">Write by hand</span>
        </label>
      </div>

      {/* Group Filter & Search */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["Main subjects", "Grades 1–5", "All subjects", "Selected subjects"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                group === g ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--surface-input)] text-[var(--muted)]"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subjects..."
              className="h-8 w-40 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-8 pr-2 text-xs"
            />
          </div>
          <input
            type="text"
            value={customSubject}
            onChange={(e) => setCustomSubject(e.target.value)}
            placeholder="Custom subject..."
            className="h-8 w-36 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (!customSubject.trim()) return;
              setSelectedNames((prev) => [...prev, customSubject.trim()]);
              setCustomSubject("");
            }}
            className="h-8 px-3 rounded-xl bg-[var(--brand)] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
          <button
            type="button"
            onClick={() => setSelectedNames(Array.from(new Set([...selectedNames, ...displayedSubjects])))}
            className="h-8 px-3 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            Select all shown
          </button>
        </div>
      </div>

      {/* Iconic Illustrated Glossy Pill Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayedSubjects.slice(0, showCount).map((name) => {
          const isSel = selectedNames.includes(name);
          const art = findSubjectArt(name);
          const borderCol = layout.dark ? layout.border : layout.useSubjectArt ? art.border : layout.border;
          const accentCol = layout.dark ? "#b4881d" : layout.useSubjectArt ? art.accent : layout.border;
          const pillBg = layout.dark
            ? "linear-gradient(180deg, #f3d27a 0%, #c8942d 100%)"
            : `linear-gradient(180deg, ${borderCol} 0%, ${accentCol} 100%)`;

          return (
            <button
              key={name}
              type="button"
              onClick={() => toggleSelect(name)}
              className={`group relative rounded-[20px] p-[5px] transition-all cursor-pointer text-left ${
                isSel ? "ring-2 ring-blue-500 ring-offset-2 ring-offset-[var(--bg-canvas)] shadow-xl" : "opacity-90 hover:opacity-100 hover:shadow-lg"
              }`}
              style={{
                background: layout.dark
                  ? `linear-gradient(135deg, #e2b24e, #0f1f3d, #e2b24e)`
                  : `linear-gradient(135deg, ${borderCol}, ${art.bg2}, ${borderCol})`,
              }}
            >
              <div
                className="relative rounded-[15px] overflow-hidden flex flex-col justify-between p-3.5"
                style={{
                  aspectRatio: "90 / 56",
                  background: layout.dark
                    ? `linear-gradient(160deg, ${layout.bg}, ${layout.bg2})`
                    : `linear-gradient(180deg, #ffffff 48%, ${art.bg2}88 100%)`,
                }}
              >
                {/* Delicate corner sparkles */}
                <Sparkles
                  className="pointer-events-none absolute top-2.5 left-2.5 w-3.5 h-3.5 opacity-60"
                  style={{ color: layout.dark ? "#fde68a" : borderCol }}
                />
                <span
                  className={`absolute top-2.5 right-2.5 z-30 w-5 h-5 rounded-full flex items-center justify-center ${
                    isSel ? "bg-blue-600 text-white shadow-sm" : "bg-slate-200/80 text-slate-400"
                  }`}
                >
                  <Check className="w-3 h-3" />
                </span>

                {/* Top Student Details */}
                {cardMode === "full" ? (
                  <div className="text-center z-10 px-4">
                    <p
                      className="text-[17px] font-extrabold leading-tight truncate"
                      style={{ color: layout.dark ? "#ffffff" : "#0f172a", fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif" }}
                    >
                      {studentName || "Student name"}
                    </p>
                    <p className="text-[11px] font-semibold mt-0.5" style={{ color: layout.dark ? "#cbd5e1" : "#334155" }}>
                      {grade}{classDiv ? ` · ${classDiv}` : ""}
                    </p>
                    <p className="text-[10.5px] truncate" style={{ color: layout.dark ? "#94a3b8" : "#475569" }}>
                      {schoolName || "School name"}
                    </p>
                  </div>
                ) : (
                  <div className="h-3" />
                )}

                {/* Bottom Emblem + Glossy 3D Subject Ribbon Pill */}
                <div className={`relative z-10 flex items-center gap-2 ${cardMode === "subject-only" ? "flex-1 justify-center" : "mt-auto pt-1"}`}>
                  {layout.useSubjectArt && (
                    <div className={`${cardMode === "subject-only" ? "w-20 h-20" : "w-16 h-16"} shrink-0 flex items-center justify-center`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={art.src}
                        alt={name}
                        className={`w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 ${layout.dark ? "rounded-xl bg-white/95 p-1" : "mix-blend-multiply"}`}
                      />
                    </div>
                  )}

                  <div
                    className="flex-1 min-w-0 rounded-full px-3.5 py-2 text-center shadow-md relative overflow-hidden"
                    style={{
                      background: pillBg,
                      boxShadow: `0 6px 14px -4px ${borderCol}66, inset 0 1px 0 rgba(255,255,255,0.45)`,
                    }}
                  >
                    {/* Glossy top sheen inside pill */}
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
                      style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.32), rgba(255,255,255,0))" }}
                    />
                    <span
                      className="relative z-10 text-xs sm:text-[13px] font-extrabold tracking-tight truncate block"
                      style={{ color: layout.dark ? "#1e1b18" : "#ffffff", fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif" }}
                    >
                      {writeByHand ? "...................." : name}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] font-bold px-2 pt-1.5 pb-0.5 text-[var(--ink)] truncate">
                {name}
              </p>
            </button>
          );
        })}
      </div>

      {displayedSubjects.length > showCount && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowCount((c) => c + 12)}
            className="px-5 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] text-xs font-bold cursor-pointer"
          >
            Show more ({displayedSubjects.length - showCount} more)
          </button>
        </div>
      )}
    </div>
  );
}
