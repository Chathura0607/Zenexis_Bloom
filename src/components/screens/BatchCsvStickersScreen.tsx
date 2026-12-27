"use client";

import React, { useMemo, useState } from "react";
import { PrintQueueItem, computeA4Grid, exportA4StickersPDF } from "@/lib/pdf";
import { SUBJECT_CATALOG } from "@/lib/subjects";
import { createDefaultField } from "@/lib/templates";
import { StickerDesign } from "@/lib/types";
import { StickerCanvas } from "../StickerCanvas";
import { SUBJECT_ART_MAP } from "./SubjectOnlyScreen";
import { Download, FileSpreadsheet, Plus, Printer, Trash2, Upload } from "lucide-react";

interface BatchCsvStickersScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
  onSendToA4Print: (design: StickerDesign) => void;
}

interface StudentRow {
  id: string;
  name: string;
  grade: string;
  school: string;
  subject: string;
  copies: number;
}

const SAMPLE_CSV = `Name,Grade,School,Subject,Copies
Amaya Perera,Grade 05 - A,Visakha Vidyalaya,Buddhism,2
Kavindu Silva,Grade 05 - A,Royal College Colombo,Mathematics,2
Nethmi Fernando,Grade 06 - B,Ananda Balika Vidyalaya,Science,2
Sahan Jayasinghe,Grade 07 - C,Nalanda College,English,2
Tharushi De Silva,Grade 08 - A,Musaeus College,Sinhala,2`;

type BatchStyle = "clean-white" | "colourful" | "midnight" | "classic";

function parseDelimitedLine(line: string): string[] {
  const sep = line.includes("\t") ? "\t" : ",";
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === sep && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseRows(raw: string): StudentRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const parsed: StudentRow[] = [];
  lines.forEach((line, idx) => {
    const cols = parseDelimitedLine(line);
    if (idx === 0 && /^name$/i.test(cols[0])) return; // skip header row
    const name = cols[0] || "";
    if (!name) return;
    parsed.push({
      id: `row-${Date.now()}-${idx}`,
      name,
      grade: cols[1] || "Grade 05",
      school: cols[2] || "",
      subject: cols[3] || "Mathematics",
      copies: Math.max(1, Math.min(50, Number(cols[4]) || 1)),
    });
  });
  return parsed;
}

function lookupSubjectArt(subjectName: string) {
  const lower = subjectName.toLowerCase();
  const found = SUBJECT_CATALOG.find(
    (s) => s.en.toLowerCase() === lower || s.si === subjectName || s.ta === subjectName
  );
  if (found && SUBJECT_ART_MAP[found.id]) return SUBJECT_ART_MAP[found.id];
  if (lower.includes("buddh")) return SUBJECT_ART_MAP.buddhism;
  if (lower.includes("sinhal")) return SUBJECT_ART_MAP.sinhala;
  if (lower.includes("math")) return SUBJECT_ART_MAP.mathematics;
  if (lower.includes("sci")) return SUBJECT_ART_MAP.science;
  if (lower.includes("hist")) return SUBJECT_ART_MAP.history;
  if (lower.includes("eng")) return SUBJECT_ART_MAP.english;
  if (lower.includes("tamil")) return SUBJECT_ART_MAP.tamil;
  if (lower.includes("env")) return SUBJECT_ART_MAP.environment;
  if (lower.includes("ict") || lower.includes("comp")) return SUBJECT_ART_MAP.ict;
  if (lower.includes("art")) return SUBJECT_ART_MAP.art;
  if (lower.includes("music")) return SUBJECT_ART_MAP.music;
  if (lower.includes("dance")) return SUBJECT_ART_MAP.dance;
  if (lower.includes("health") || lower.includes("sport")) return SUBJECT_ART_MAP.health;
  if (lower.includes("geo")) return SUBJECT_ART_MAP.geography;
  if (lower.includes("civic")) return SUBJECT_ART_MAP.civic;
  if (lower.includes("agri")) return SUBJECT_ART_MAP.agriculture;
  if (lower.includes("drama")) return SUBJECT_ART_MAP.drama;
  if (lower.includes("comm") || lower.includes("acc") || lower.includes("bus")) return SUBJECT_ART_MAP.commerce;
  return SUBJECT_ART_MAP.mathematics;
}

export function BatchCsvStickersScreen({
  isTrial,
  onRequestUpgrade,
  onSendToA4Print,
}: BatchCsvStickersScreenProps) {
  const [rawText, setRawText] = useState(SAMPLE_CSV);
  const [rows, setRows] = useState<StudentRow[]>(() => parseRows(SAMPLE_CSV));
  const [style, setStyle] = useState<BatchStyle>("clean-white");
  const [widthMm, setWidthMm] = useState(90);
  const [heightMm, setHeightMm] = useState(56);
  const [marginMm, setMarginMm] = useState(8);
  const [colGapMm, setColGapMm] = useState(4);
  const [rowGapMm, setRowGapMm] = useState(4);
  const [showCutMarks, setShowCutMarks] = useState(true);
  const [defaultCopies, setDefaultCopies] = useState(1);
  const [exporting, setExporting] = useState(false);

  const grid = useMemo(
    () =>
      computeA4Grid(widthMm, heightMm, {
        orientation: "portrait",
        marginMm,
        gapMm: colGapMm,
        rowGapMm,
        showCutMarks,
      }),
    [widthMm, heightMm, marginMm, colGapMm, rowGapMm, showCutMarks]
  );

  const buildRowDesign = (row: StudentRow): StickerDesign => {
    const art = lookupSubjectArt(row.subject);
    const isDark = style === "midnight";
    const isCleanWhite = style === "clean-white";
    const isClassic = style === "classic";
    const useArt = !isClassic;

    return {
      id: `batch-${row.id}`,
      title: `${row.name} - ${row.subject}`,
      mode: "sticker",
      templateId: style,
      language: /[\u0D80-\u0DFF]/.test(row.name + row.subject) ? "Sinhala" : "English",
      studentName: row.name,
      studentNameEn: row.name,
      schoolName: row.school,
      schoolNameEn: row.school,
      grade: row.grade,
      classDivision: "No class",
      gradeFormat: "Grade 05 - A",
      showClassDivision: false,
      copies: row.copies,
      widthMm,
      heightMm,
      bgFillStyle: isCleanWhite || isClassic ? "solid" : "gradient",
      bgColor: isDark ? "#0f1f3d" : isCleanWhite || isClassic ? "#ffffff" : "#ffffff",
      bgColor2: isDark ? "#1e3a6d" : isCleanWhite || isClassic ? "#ffffff" : art.bg2,
      borderColor: isDark ? "#e2b24e" : isCleanWhite ? "#cbd5e1" : isClassic ? "#1e293b" : art.border,
      borderThicknessMm: isCleanWhite ? 0.45 : isClassic ? 1.0 : 1.4,
      borderStyle: isCleanWhite ? "dashed" : "solid",
      borderRadiusPx: isCleanWhite ? 10 : 14,
      accentColor: isDark ? "#f3d27a" : art.accent,
      pattern: "none",
      decorations: useArt
        ? [{ id: `bd-${row.id}`, src: art.src, x: 21, y: 50, size: 84, rotation: 0, zIndex: 2 }]
        : [],
      subjects: [{ id: `bs-${row.id}`, name: row.subject, medium: "Auto", copies: row.copies }],
      fields: {
        name: createDefaultField("name", "Name", row.name, {
          x: useArt ? 38 : 6,
          y: 12,
          boxWidth: useArt ? 58 : 88,
          align: "center",
          fontSize: 18,
          weight: 700,
          color: isDark ? "#ffffff" : "#0f172a",
        }),
        grade: createDefaultField("grade", "Grade", row.grade, {
          x: useArt ? 38 : 6,
          y: 35,
          boxWidth: useArt ? 58 : 88,
          align: "center",
          fontSize: 12.5,
          weight: 700,
          color: isDark ? "#e2e8f0" : "#334155",
        }),
        school: createDefaultField("school", "School", row.school, {
          visible: Boolean(row.school),
          x: useArt ? 38 : 6,
          y: 49,
          boxWidth: useArt ? 58 : 88,
          align: "center",
          fontSize: 11,
          weight: 600,
          color: isDark ? "#cbd5e1" : "#475569",
        }),
        subject: createDefaultField("subject", "Subject", row.subject, {
          x: useArt ? 39 : 12,
          y: 66,
          boxWidth: useArt ? 56 : 76,
          boxHeight: 22,
          align: "center",
          fontSize: 15.5,
          weight: 700,
          color: isDark ? "#1e1b18" : art.accent,
          pillBg: isDark ? "#f3d27a" : isClassic ? "#f1f5f9" : art.bg2,
          pillBorder: isDark ? "#c8942d" : isClassic ? "#334155" : art.border,
          pillBorderWidth: 2.5,
        }),
        extra1: createDefaultField("extra1", "Extra", "", { visible: false }),
        extra2: createDefaultField("extra2", "Extra", "", { visible: false }),
        extra3: createDefaultField("extra3", "Extra", "", { visible: false }),
      },
      updatedAt: Date.now(),
    };
  };

  const totalStickers = rows.reduce((s, r) => s + Math.max(1, r.copies), 0);
  const totalPages = Math.max(1, Math.ceil(totalStickers / grid.perPage));

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "zenexis-student-batch-sample.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || "");
      setRawText(txt);
      setRows(parseRows(txt));
    };
    reader.readAsText(file, "UTF-8");
  };

  const handleExportPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Exporting batch student A4 PDF requires Full Access");
      return;
    }
    if (rows.length === 0) return;
    setExporting(true);
    try {
      const queue: PrintQueueItem[] = rows.flatMap((row) => {
        const d = buildRowDesign(row);
        return Array.from({ length: Math.max(1, row.copies) }, () => ({
          design: d,
          subjectName: row.subject,
        }));
      });
      await exportA4StickersPDF(
        queue,
        { orientation: "portrait", marginMm, gapMm: colGapMm, rowGapMm, showCutMarks },
        `batch-students-${rows.length}-A4.pdf`
      );
    } finally {
      setExporting(false);
    }
  };

  const previewRow = rows[0] || {
    id: "sample",
    name: "Amaya Perera",
    grade: "Grade 05 - A",
    school: "Visakha Vidyalaya",
    subject: "Buddhism",
    copies: 1,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0e2240] via-[#133252] to-[#11444a] border border-[#2d5868] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 text-white">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
            BULK SCHOOL ORDERS · CSV → A4 PDF
          </p>
          <h1 className="text-2xl font-extrabold mt-0.5">Batch Student Stickers</h1>
          <p className="text-xs text-slate-200/90 mt-1">
            Upload a class CSV or paste straight from Excel/Sheets. Every student gets the matching subject illustration &amp; capsule pill on exact-mm A4 sheets.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Sample CSV
          </button>
          <button
            type="button"
            disabled={exporting || rows.length === 0}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? "Generating PDF..." : `Export ${totalPages}-Page A4 PDF`}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: CSV Import + Editable Table */}
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">1. Upload CSV or Paste Student List</h2>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload .csv
                <input type="file" accept=".csv,.tsv,.txt" onChange={handleFileUpload} className="sr-only" />
              </label>
            </div>
            <textarea
              id="batch-csv-textarea"
              name="batchCsv"
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Name,Grade,School,Subject,Copies"
              className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-3 font-mono text-xs outline-none focus:border-[var(--primary-blue)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[var(--muted)]">Format: <code>Name, Grade, School, Subject, Copies</code> (Sinhala/Tamil/English supported)</span>
              <button
                type="button"
                onClick={() => setRows(parseRows(rawText))}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer"
              >
                Parse Rows ({parseRows(rawText).length})
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">2. Review &amp; Edit Students ({rows.length})</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[var(--muted)]">Set all copies:</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={defaultCopies}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                    setDefaultCopies(v);
                    setRows((prev) => prev.map((r) => ({ ...r, copies: v })));
                  }}
                  className="w-14 h-7 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] text-center font-bold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setRows((prev) => [
                      ...prev,
                      { id: `row-${Date.now()}`, name: "New Student", grade: "Grade 05 - A", school: "", subject: "Mathematics", copies: defaultCopies },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-blue)] font-semibold cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add row
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-80 overflow-y-auto border border-[var(--line-blue)] rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--surface-input)] sticky top-0 border-b border-[var(--line-blue)]">
                  <tr>
                    <th className="px-2.5 py-2">Student Name</th>
                    <th className="px-2.5 py-2">Grade</th>
                    <th className="px-2.5 py-2">School</th>
                    <th className="px-2.5 py-2">Subject</th>
                    <th className="px-2.5 py-2 text-center w-16">Qty</th>
                    <th className="px-2 py-2 w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-blue)]">
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-[var(--muted)]">
                        No students yet. Paste rows above and click Parse Rows.
                      </td>
                    </tr>
                  ) : (
                    rows.map((r) => (
                      <tr key={r.id}>
                        <td className="p-1.5">
                          <input
                            type="text"
                            value={r.name}
                            onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, name: e.target.value } : x)))}
                            className="w-full min-w-[120px] h-7 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="text"
                            value={r.grade}
                            onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, grade: e.target.value } : x)))}
                            className="w-full min-w-[90px] h-7 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="text"
                            value={r.school}
                            onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, school: e.target.value } : x)))}
                            className="w-full min-w-[110px] h-7 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="text"
                            value={r.subject}
                            onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, subject: e.target.value } : x)))}
                            className="w-full min-w-[95px] h-7 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={r.copies}
                            onChange={(e) =>
                              setRows((prev) =>
                                prev.map((x) => (x.id === r.id ? { ...x, copies: Math.max(1, Number(e.target.value) || 1) } : x))
                              )
                            }
                            className="w-14 h-7 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] text-center font-bold"
                          />
                        </td>
                        <td className="p-1.5">
                          <button
                            type="button"
                            onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}
                            className="p-1 text-rose-500 cursor-pointer"
                            title="Remove row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Style + Sheet Setup + Live Preview */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4 sticky top-20">
            <h2 className="text-sm font-bold">3. Sticker Style &amp; Sheet Setup</h2>

            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              {(
                [
                  ["clean-white", "Clean White Pill"],
                  ["colourful", "Colourful Gradient"],
                  ["midnight", "Midnight Gold"],
                  ["classic", "Classic Text Only"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setStyle(id)}
                  className={`py-2 px-2 rounded-xl border cursor-pointer ${
                    style === id
                      ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)]"
                      : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex justify-center py-4 bg-[var(--surface-input)] rounded-xl border border-[var(--line-blue)]">
              <StickerCanvas design={buildRowDesign(previewRow)} subjectName={previewRow.subject} widthPx={310} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block text-[var(--muted)] mb-1">Width (mm)</label>
                <input type="number" min={35} max={180} value={widthMm} onChange={(e) => setWidthMm(Math.max(35, Number(e.target.value) || 90))} className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Height (mm)</label>
                <input type="number" min={20} max={120} value={heightMm} onChange={(e) => setHeightMm(Math.max(20, Number(e.target.value) || 56))} className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Margin (mm)</label>
                <input type="number" min={0} max={25} value={marginMm} onChange={(e) => setMarginMm(Math.max(0, Number(e.target.value) || 8))} className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Col Gap</label>
                <input type="number" min={0} max={15} value={colGapMm} onChange={(e) => setColGapMm(Math.max(0, Number(e.target.value) || 4))} className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Row Gap</label>
                <input type="number" min={0} max={15} value={rowGapMm} onChange={(e) => setRowGapMm(Math.max(0, Number(e.target.value) || 4))} className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold" />
              </div>
              <label className="flex items-end pb-1 gap-1.5 font-semibold cursor-pointer">
                <input type="checkbox" checked={showCutMarks} onChange={(e) => setShowCutMarks(e.target.checked)} className="accent-[var(--primary-blue)]" />
                Cut marks
              </label>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <p className="text-[10px] text-[var(--muted)] uppercase font-bold">Stickers</p>
                <p className="text-base font-extrabold">{totalStickers}</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--muted)] uppercase font-bold">Per Page</p>
                <p className="text-base font-extrabold">{grid.perPage}</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--muted)] uppercase font-bold">A4 Pages</p>
                <p className="text-base font-extrabold text-[var(--primary-blue)]">{totalPages}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onSendToA4Print(buildRowDesign(previewRow))}
                className="flex-1 py-2.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Preview 1st Row
              </button>
              <button
                type="button"
                disabled={exporting || rows.length === 0}
                onClick={handleExportPdf}
                className="flex-1 py-2.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting..." : "Save Batch PDF"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
