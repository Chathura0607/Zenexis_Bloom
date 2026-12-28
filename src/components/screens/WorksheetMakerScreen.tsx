"use client";

import React, { useMemo, useState } from "react";
import { exportWorksheetToPdf, printWorksheetOnA4 } from "@/lib/worksheetRenderer";
import { ENGLISH_FONTS, SINHALA_FONTS } from "@/lib/singlish";
import { SavedWorksheet } from "@/lib/types";
import { ColorWell } from "../ColorWell";
import { Download, Printer, RotateCcw, Save, Sparkles, Trash2, Upload } from "lucide-react";

interface WorksheetMakerScreenProps {
  savedWorksheets: SavedWorksheet[];
  isTrial: boolean;
  onSaveWorksheet: (ws: SavedWorksheet) => void;
  onDeleteWorksheet?: (id: string) => void;
  onRequestUpgrade: (reason: string) => void;
}

const LEARNING_PATHS = [
  { id: "si-alpha", title: "Sinhala Alphabet Worksheets", count: 12, lang: "si" as const, level: "Pre-School / Grade 1", act: "Trace letters" },
  { id: "en-alpha", title: "English Alphabet Worksheets", count: 10, lang: "en" as const, level: "Pre-School / Grade 1", act: "Trace letters" },
  { id: "numbers", title: "Numbers 1–100", count: 12, lang: "en" as const, level: "Grade 1", act: "Count & write" },
  { id: "math", title: "Mathematics Worksheets", count: 15, lang: "en" as const, level: "Grades 1–5", act: "Addition & Subtraction" },
  { id: "colouring", title: "Colouring Pages", count: 15, lang: "si" as const, level: "Pre-School", act: "Colouring" },
  { id: "shapes", title: "Shapes & Pictures", count: 10, lang: "en" as const, level: "Grade 1–2", act: "Shapes" },
  { id: "handwriting", title: "Handwriting Practice", count: 10, lang: "si" as const, level: "Grades 1–3", act: "Handwriting" },
  { id: "matching", title: "Matching Activities", count: 10, lang: "en" as const, level: "Grades 1–2", act: "Matching" },
  { id: "grade15", title: "Grade 1–5 Activity Sheets", count: 20, lang: "en" as const, level: "Grades 1–5", act: "Mixed Practice" },
];

const WORKSHEET_ICONS = [
  { id: "mango", label: "Mango", emoji: "🥭" },
  { id: "apple", label: "Apple", emoji: "🍎" },
  { id: "banana", label: "Banana", emoji: "🍌" },
  { id: "bird", label: "Bird", emoji: "🐦" },
  { id: "cat", label: "Cat", emoji: "🐱" },
  { id: "dog", label: "Dog", emoji: "🐶" },
  { id: "fish", label: "Fish", emoji: "🐟" },
  { id: "flower", label: "Flower", emoji: "🌸" },
  { id: "tree", label: "Tree", emoji: "🌳" },
  { id: "sun", label: "Sun", emoji: "☀️" },
  { id: "star", label: "Star", emoji: "⭐" },
  { id: "book", label: "Book", emoji: "📖" },
  { id: "pencil", label: "Pencil", emoji: "✏️" },
  { id: "ball", label: "Ball", emoji: "⚽" },
  { id: "car", label: "Car", emoji: "🚗" },
  { id: "house", label: "House", emoji: "🏠" },
  { id: "butterfly", label: "Butterfly", emoji: "🦋" },
];

const ALL_PRESET_TEMPLATES = LEARNING_PATHS.flatMap((p) =>
  Array.from({ length: p.count }, (_, idx) => ({
    id: `${p.id}-${idx + 1}`,
    title: `${p.title.replace(" Worksheets", "")} · Sheet ${idx + 1}`,
    category: p.title,
    level: p.level,
    activityType: p.act,
    language: p.lang,
  }))
);

function generateExercises(category: string, count: number, letters: string) {
  const items: SavedWorksheet["items"] = [];
  if (category.includes("Sinhala Alphabet")) {
    const chars = (letters || "අ ආ ඇ ඈ ඉ ඊ උ ඌ එ ඒ ඔ ඕ ක ග ච ජ").split(/\s+/).filter(Boolean);
    for (let i = 0; i < count; i++) {
      const ch = chars[i % chars.length];
      items.push({ id: `ex-${i}`, prompt: `Trace & write:  ${ch}   ${ch}   ........   ........`, answer: ch, icon: "book" });
    }
  } else if (category.includes("English Alphabet")) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    for (let i = 0; i < count; i++) {
      const ch = chars[i % chars.length];
      items.push({ id: `ex-${i}`, prompt: `${ch}  ${ch.toLowerCase()}   |   ${ch}___   ${ch.toLowerCase()}___`, answer: ch, icon: "pencil" });
    }
  } else if (category.includes("Mathematics")) {
    for (let i = 0; i < count; i++) {
      const a = 3 + ((i * 5) % 24);
      const b = 2 + ((i * 3) % 15);
      const isSub = i % 3 === 2;
      const ans = isSub ? a + b - b : a + b;
      items.push({
        id: `ex-${i}`,
        prompt: isSub ? `${a + b}  −  ${b}  =  _______` : `${a}  +  ${b}  =  _______`,
        answer: String(isSub ? a : ans),
        icon: "star",
      });
    }
  } else if (category.includes("Numbers")) {
    for (let i = 0; i < count; i++) {
      const start = i * 5 + 1;
      items.push({
        id: `ex-${i}`,
        prompt: `${start},   ${start + 1},   _____,   ${start + 3},   _____`,
        answer: `${start + 2}, ${start + 4}`,
        icon: "apple",
      });
    }
  } else if (category.includes("Matching")) {
    const pairs = [
      ["🍎 Apple", "ඇපල්"],
      ["🥭 Mango", "අඹ"],
      ["📖 Book", "පොත"],
      ["🌸 Flower", "මල"],
      ["☀️ Sun", "ඉර"],
      ["🏠 House", "ගෙදර"],
      ["🐟 Fish", "මාළුවා"],
      ["🌳 Tree", "ගස"],
    ];
    for (let i = 0; i < Math.min(count, pairs.length); i++) {
      items.push({ id: `ex-${i}`, prompt: pairs[i][0], answer: pairs[i][1], icon: WORKSHEET_ICONS[i % WORKSHEET_ICONS.length].id });
    }
  } else {
    for (let i = 0; i < count; i++) {
      const ic = WORKSHEET_ICONS[i % WORKSHEET_ICONS.length];
      items.push({
        id: `ex-${i}`,
        prompt: `Activity ${i + 1}: Draw / Colour & write the name of ${ic.label}`,
        answer: ic.label,
        icon: ic.id,
      });
    }
  }
  return items;
}

export function WorksheetMakerScreen({
  savedWorksheets,
  isTrial,
  onSaveWorksheet,
  onDeleteWorksheet,
  onRequestUpgrade,
}: WorksheetMakerScreenProps) {
  const [tab, setTab] = useState<"browse" | "editor" | "saved">("browse");
  const [catFilter, setCatFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [exCount, setExCount] = useState(8);
  const [lettersPractice, setLettersPractice] = useState("අ ආ ඉ ඊ උ ඌ ක ග ච");

  const [ws, setWs] = useState<SavedWorksheet>({
    id: `ws-${Date.now()}`,
    title: "Grade 1 Mathematics Practice",
    category: "Mathematics Worksheets",
    level: "Grades 1–5",
    activityType: "Addition & Subtraction",
    language: "en",
    instructions: "Solve each problem neatly in the space provided.",
    schoolName: "Zenexis Model Primary School",
    font: "Fredoka",
    fontSize: 16,
    lineSpacing: 1.5,
    orientation: "portrait",
    borderStyle: "solid",
    textColor: "#1e293b",
    bgColor: "#ffffff",
    borderColor: "#2563eb",
    showNameLine: true,
    showGradeDate: true,
    showAnswerSheet: false,
    shuffleMatching: false,
    items: generateExercises("Mathematics Worksheets", 8, ""),
    updatedAt: Date.now(),
  });

  const filteredPresets = useMemo(() => {
    return ALL_PRESET_TEMPLATES.filter(
      (p) => (catFilter === "All" || p.category === catFilter) && (levelFilter === "All" || p.level === levelFilter)
    );
  }, [catFilter, levelFilter]);

  const loadPreset = (p: (typeof ALL_PRESET_TEMPLATES)[number]) => {
    setWs({
      ...ws,
      id: `ws-${Date.now()}`,
      title: p.title,
      category: p.category,
      level: p.level,
      activityType: p.activityType,
      language: p.language,
      font: p.language === "si" ? "Noto Sans Sinhala" : "Fredoka",
      items: generateExercises(p.category, exCount, lettersPractice),
      updatedAt: Date.now(),
    });
    setTab("editor");
  };

  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExportPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Exporting worksheet PDF requires Full Access");
      return;
    }
    setExportingPdf(true);
    try {
      await exportWorksheetToPdf(ws);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Hero */}
      <div className="no-print studio-hero p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">OFFLINE TEMPLATES · A4 READY</p>
          <h1 className="text-2xl font-extrabold mt-1">Little steps, bright ideas ✿</h1>
          <p className="text-xs text-slate-200 mt-1">
            9 learning paths · {ALL_PRESET_TEMPLATES.length} ready-made worksheets + custom A4 generator
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["browse", "editor", "saved"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                tab === t ? "bg-[#d99b4e] text-slate-950" : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              {t === "browse" ? `All Templates (${ALL_PRESET_TEMPLATES.length})` : t === "editor" ? "Worksheet Editor" : `Saved (${savedWorksheets.length})`}
            </button>
          ))}
        </div>
      </div>

      {tab === "browse" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap gap-3">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs font-semibold"
            >
              <option value="All">All 9 Learning Paths</option>
              {LEARNING_PATHS.map((p) => (
                <option key={p.id} value={p.title}>
                  {p.title} ({p.count})
                </option>
              ))}
            </select>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs font-semibold"
            >
              <option value="All">All Levels</option>
              <option value="Pre-School">Pre-School</option>
              <option value="Pre-School / Grade 1">Pre-School / Grade 1</option>
              <option value="Grade 1">Grade 1</option>
              <option value="Grade 1–2">Grade 1–2</option>
              <option value="Grades 1–3">Grades 1–3</option>
              <option value="Grades 1–5">Grades 1–5</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPresets.slice(0, 24).map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="inline-block px-2 py-0.5 rounded bg-[var(--brand-soft)] text-[var(--brand-dark)] text-[10px] font-bold">
                    {p.level} · {p.activityType}
                  </span>
                  <h3 className="text-sm font-bold mt-2">{p.title}</h3>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{p.category}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => loadPreset(p)}
                    className="flex-1 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
                  >
                    Use Template
                  </button>
                  <button
                    type="button"
                    onClick={() => loadPreset(p)}
                    className="px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
                  >
                    Customize
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "editor" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="no-print xl:col-span-5 space-y-4">
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold">Worksheet Settings</h2>
                <button
                  type="button"
                  onClick={() =>
                    setWs({
                      ...ws,
                      items: generateExercises(ws.category, exCount, lettersPractice),
                      updatedAt: Date.now(),
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Generate this worksheet
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[var(--muted)] mb-1">Title</label>
                  <input
                    type="text"
                    value={ws.title}
                    onChange={(e) => setWs({ ...ws, title: e.target.value })}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[var(--muted)] mb-1">Instructions</label>
                  <input
                    type="text"
                    value={ws.instructions}
                    onChange={(e) => setWs({ ...ws, instructions: e.target.value })}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">School name</label>
                  <input
                    type="text"
                    value={ws.schoolName}
                    onChange={(e) => setWs({ ...ws, schoolName: e.target.value })}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">Exercises count</label>
                  <input
                    type="number"
                    min={2}
                    max={20}
                    value={exCount}
                    onChange={(e) => setExCount(Math.max(2, Math.min(20, Number(e.target.value) || 8)))}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[var(--muted)] mb-1">Letters to practise (Sinhala / English)</label>
                  <input
                    type="text"
                    value={lettersPractice}
                    onChange={(e) => setLettersPractice(e.target.value)}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">Font</label>
                  <select
                    value={ws.font}
                    onChange={(e) => setWs({ ...ws, font: e.target.value })}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  >
                    {[...ENGLISH_FONTS, ...SINHALA_FONTS].map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">Border style</label>
                  <select
                    value={ws.borderStyle}
                    onChange={(e) => setWs({ ...ws, borderStyle: e.target.value as SavedWorksheet["borderStyle"] })}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  >
                    <option value="solid">Solid</option>
                    <option value="dashed">Dashed</option>
                    <option value="dotted">Dotted</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">Text size ({ws.fontSize}px)</label>
                  <input type="range" min={12} max={32} value={ws.fontSize} onChange={(e) => setWs({ ...ws, fontSize: Number(e.target.value) })} className="w-full" />
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">Line spacing ({ws.lineSpacing})</label>
                  <input type="range" min={1} max={2.5} step={0.1} value={ws.lineSpacing} onChange={(e) => setWs({ ...ws, lineSpacing: Number(e.target.value) })} className="w-full" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <ColorWell label="Text" value={ws.textColor} onChange={(c) => setWs({ ...ws, textColor: c })} compact />
                <ColorWell label="Bg" value={ws.bgColor} onChange={(c) => setWs({ ...ws, bgColor: c })} compact />
                <ColorWell label="Border" value={ws.borderColor} onChange={(c) => setWs({ ...ws, borderColor: c })} compact />
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={ws.showNameLine} onChange={(e) => setWs({ ...ws, showNameLine: e.target.checked })} />
                  Student name line
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={ws.showGradeDate} onChange={(e) => setWs({ ...ws, showGradeDate: e.target.checked })} />
                  Grade & date
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={ws.showAnswerSheet} onChange={(e) => setWs({ ...ws, showAnswerSheet: e.target.checked })} />
                  Answer sheet
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--line-blue)]">
                <button
                  type="button"
                  onClick={() => onSaveWorksheet({ ...ws, updatedAt: Date.now() })}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save
                </button>
                <button
                  type="button"
                  onClick={() => setWs({ ...ws, items: generateExercises(ws.category, exCount, lettersPractice) })}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restore
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(ws, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${ws.title.replace(/\s+/g, "_")}.json`;
                    a.click();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] font-semibold cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Backup
                </button>
                <button
                  type="button"
                  disabled={exportingPdf}
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" /> {exportingPdf ? "Exporting..." : "PDF"}
                </button>
                <button
                  type="button"
                  disabled={exportingPdf}
                  onClick={async () => {
                    if (isTrial) {
                      onRequestUpgrade("Printing worksheets requires Full Access");
                      return;
                    }
                    setExportingPdf(true);
                    try {
                      await printWorksheetOnA4(ws);
                    } finally {
                      setExportingPdf(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </div>
          </div>

          {/* Live A4 Preview */}
          <div className="xl:col-span-7 space-y-4">
            <div
              className="print-only-sheet rounded-2xl p-8 shadow-lg"
              style={{
                backgroundColor: ws.bgColor,
                color: ws.textColor,
                borderWidth: "3px",
                borderStyle: ws.borderStyle,
                borderColor: ws.borderColor,
                fontFamily: `"${ws.font}", "Noto Sans Sinhala", sans-serif`,
              }}
            >
              <div className="border-b-2 pb-3 mb-4" style={{ borderColor: ws.borderColor }}>
                {ws.schoolName && <p className="text-xs font-bold uppercase tracking-wider opacity-75">{ws.schoolName}</p>}
                <h2 className="text-xl font-extrabold mt-0.5">{ws.title}</h2>
                {(ws.showNameLine || ws.showGradeDate) && (
                  <div className="flex flex-wrap justify-between gap-4 text-xs mt-3 font-semibold">
                    {ws.showNameLine && <span>Name: ________________________________</span>}
                    {ws.showGradeDate && <span>Grade: _________ &nbsp; Date: ______________</span>}
                  </div>
                )}
              </div>

              <p className="text-xs italic opacity-80 mb-5">{ws.instructions}</p>

              <div className="space-y-4" style={{ fontSize: `${ws.fontSize}px`, lineHeight: ws.lineSpacing }}>
                {ws.items.map((it, idx) => {
                  const emoji = WORKSHEET_ICONS.find((ic) => ic.id === it.icon)?.emoji || "⭐";
                  return (
                    <div key={it.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold opacity-70">{idx + 1}.</span>
                        <span>{emoji}</span>
                        <span className="font-semibold">{it.prompt}</span>
                      </div>
                      {ws.category.includes("Matching") && (
                        <span className="px-3 py-1 rounded-lg bg-slate-100 text-sm font-bold">{it.answer}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {ws.showAnswerSheet && (
              <div className="print-only-sheet rounded-2xl bg-white text-slate-900 border border-slate-300 p-6 shadow-sm">
                <h3 className="text-base font-bold border-b pb-2 mb-3">Answer Sheet — {ws.title}</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {ws.items.map((it, idx) => (
                    <div key={it.id}>
                      <strong>{idx + 1}.</strong> {it.answer}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "saved" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedWorksheets.length === 0 ? (
            <div className="col-span-full rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--line-blue)] p-10 text-center text-xs text-[var(--muted)]">
              No saved worksheets yet. Customize any template and click Save.
            </div>
          ) : (
            savedWorksheets.map((item) => (
              <div key={item.id} className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2">
                <p className="text-sm font-bold">{item.title}</p>
                <p className="text-xs text-[var(--muted)]">
                  {item.category} · {item.items.length} exercises
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setWs(item);
                      setTab("editor");
                    }}
                    className="flex-1 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
                  >
                    Open in editor
                  </button>
                  {onDeleteWorksheet && (
                    <button
                      type="button"
                      onClick={() => onDeleteWorksheet(item.id)}
                      className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 cursor-pointer"
                      title="Delete worksheet"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
