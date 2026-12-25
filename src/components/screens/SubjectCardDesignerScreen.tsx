"use client";

import React, { useMemo, useState } from "react";
import { GRADES_LIST, SUBJECT_CATALOG } from "@/lib/subjects";
import { createDefaultField } from "@/lib/templates";
import { StickerDesign } from "@/lib/types";
import { Check, Plus, Printer, Search } from "lucide-react";

interface SubjectCardDesignerScreenProps {
  onEditCardsInStudio: (design: StickerDesign) => void;
  onPrintCards: (design: StickerDesign) => void;
}

const CARD_LAYOUTS = [
  { id: "colourful", name: "Colourful", bg: "#eff6ff", bg2: "#dbeafe", border: "#2563eb", text: "#1e3a8a" },
  { id: "island", name: "Island Adventures", bg: "#ecfdf5", bg2: "#a7f3d0", border: "#059669", text: "#064e3b" },
  { id: "sunset", name: "Sunset Readers", bg: "#fff7ed", bg2: "#fed7aa", border: "#ea580c", text: "#431407" },
  { id: "top", name: "Subject at the top", bg: "#fdf2f8", bg2: "#fbcfe8", border: "#db2777", text: "#500724" },
  { id: "classic", name: "Classic", bg: "#ffffff", bg2: "#f8fafc", border: "#1e293b", text: "#0f172a" },
];

export function SubjectCardDesignerScreen({ onEditCardsInStudio, onPrintCards }: SubjectCardDesignerScreenProps) {
  const [layoutId, setLayoutId] = useState("colourful");
  const [grade, setGrade] = useState("Grade 05");
  const [classDiv, setClassDiv] = useState("A");
  const [studentName, setStudentName] = useState("Nethmi Silva");
  const [schoolName, setSchoolName] = useState("Visakha Vidyalaya");
  const [group, setGroup] = useState<"Main subjects" | "Grades 1–5" | "All subjects" | "Selected subjects">("Main subjects");
  const [query, setQuery] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [selectedNames, setSelectedNames] = useState<string[]>(["Buddhism", "Sinhala", "Mathematics", "Science", "English", "History"]);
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

  const buildDesign = (): StickerDesign => ({
    id: `subj-cards-${Date.now()}`,
    title: `${layout.name} Subject Cards`,
    mode: "sticker",
    templateId: layout.id,
    language: "English",
    studentName,
    studentNameEn: studentName,
    schoolName,
    schoolNameEn: schoolName,
    grade,
    classDivision: classDiv,
    gradeFormat: "Grade 05 - A",
    showClassDivision: true,
    copies: 1,
    widthMm: 90,
    heightMm: 50,
    bgFillStyle: "gradient",
    bgColor: layout.bg,
    bgColor2: layout.bg2,
    borderColor: layout.border,
    borderThicknessMm: 1.2,
    borderStyle: "solid",
    borderRadiusPx: 14,
    accentColor: layout.border,
    pattern: "dots",
    decorations: [],
    subjects: (selectedNames.length > 0 ? selectedNames : ["Mathematics"]).map((n, i) => ({
      id: `sc-${i}`,
      name: n,
      medium: "English",
      copies: 1,
    })),
    fields: {
      subject: createDefaultField("subject", "Subject", selectedNames[0] || "Mathematics", {
        x: 8,
        y: layout.id === "top" ? 12 : 20,
        boxWidth: 84,
        align: "center",
        fontSize: 19,
        color: layout.border,
      }),
      name: createDefaultField("name", "Name", studentName, {
        x: 8,
        y: layout.id === "top" ? 42 : 46,
        boxWidth: 84,
        align: "center",
        fontSize: 15,
        color: layout.text,
      }),
      grade: createDefaultField("grade", "Grade", `${grade} - ${classDiv}`, {
        x: 8,
        y: 66,
        boxWidth: 84,
        align: "center",
        fontSize: 12,
        color: layout.text,
      }),
      school: createDefaultField("school", "School", schoolName, {
        x: 8,
        y: 80,
        boxWidth: 84,
        align: "center",
        fontSize: 11,
        color: layout.text,
      }),
      extra1: createDefaultField("extra1", "Extra 1", "", { visible: false }),
      extra2: createDefaultField("extra2", "Extra 2", "", { visible: false }),
      extra3: createDefaultField("extra3", "Extra 3", "", { visible: false }),
    },
    updatedAt: Date.now(),
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">BATCH DESIGNER</p>
          <h1 className="text-xl font-extrabold mt-0.5">Subject card designer</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Select multiple subjects and generate matching cards at once
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-dark)] text-xs font-bold">
            {selectedNames.length} selected
          </span>
          <button
            type="button"
            onClick={() => onEditCardsInStudio(buildDesign())}
            className="px-4 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-bold cursor-pointer"
          >
            Edit selected cards
          </button>
          <button
            type="button"
            onClick={() => onPrintCards(buildDesign())}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print A4
          </button>
        </div>
      </div>

      {/* Header Form */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Card layout</label>
          <select
            value={layoutId}
            onChange={(e) => setLayoutId(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 text-xs"
          >
            {CARD_LAYOUTS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Grade</label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 text-xs"
          >
            {GRADES_LIST.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Class / Division</label>
          <input
            type="text"
            value={classDiv}
            onChange={(e) => setClassDiv(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Student name</label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">School name</label>
          <input
            type="text"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
          />
        </div>
      </div>

      {/* Group Filter & Add */}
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
              placeholder="Search..."
              className="h-8 w-36 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-8 pr-2 text-xs"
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

      {/* Live Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedSubjects.slice(0, showCount).map((name) => {
          const isSel = selectedNames.includes(name);
          return (
            <button
              key={name}
              type="button"
              onClick={() => toggleSelect(name)}
              className={`relative p-5 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                isSel ? "ring-2 ring-[var(--primary-blue)] shadow-md" : "opacity-80 hover:opacity-100"
              }`}
              style={{
                background: `linear-gradient(135deg, ${layout.bg}, ${layout.bg2})`,
                borderColor: layout.border,
                color: layout.text,
              }}
            >
              <span
                className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                  isSel ? "bg-[var(--primary-blue)] text-white" : "bg-white/80 text-slate-400"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
              <p className="text-base font-extrabold" style={{ color: layout.border }}>
                {name}
              </p>
              <p className="text-sm font-bold mt-1">{studentName || "Student Name"}</p>
              <p className="text-xs opacity-80 mt-0.5">
                {grade} - {classDiv}
              </p>
              <p className="text-[11px] opacity-70">{schoolName}</p>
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
