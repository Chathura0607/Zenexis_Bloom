"use client";

import React, { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { printCanvasOnA4 } from "@/lib/canvasHelpers";
import { SUBJECT_CATALOG } from "@/lib/subjects";
import { BookOpenCheck, Download, FileText, Lock, Plus, Printer, Search, Trash2 } from "lucide-react";

interface PastPapersScreenProps {
  mode: "past-papers" | "grade-6-9";
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

interface QuestionItem {
  id: string;
  text: string;
  marks: number;
  lines: number;
}

const TERMS = ["1st Term", "2nd Term", "3rd Term", "Model Paper"];
const YEARS = ["2026", "2025", "2024", "2023"];

export function PastPapersScreen({ mode, isTrial, onRequestUpgrade }: PastPapersScreenProps) {
  const [grade, setGrade] = useState(mode === "grade-6-9" ? "Grade 06" : "G.C.E. O/L");
  const [medium, setMedium] = useState<"Sinhala" | "English" | "Tamil">("Sinhala");
  const [term, setTerm] = useState("1st Term");
  const [schoolName, setSchoolName] = useState("Zenexis Model Vidyalaya");
  const [duration, setDuration] = useState("2 Hours");
  const [query, setQuery] = useState("");
  const [selectedPaper, setSelectedPaper] = useState<{ subject: string; subjectEn: string; year: string; grade: string } | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([
    { id: "q-1", text: "1. Write two key facts related to the first lesson.", marks: 10, lines: 3 },
    { id: "q-2", text: "2. Explain briefly with one clear example.", marks: 15, lines: 4 },
    { id: "q-3", text: "3. Solve the following problem and show your working.", marks: 20, lines: 5 },
  ]);

  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);

  const grades =
    mode === "grade-6-9"
      ? ["Grade 06", "Grade 07", "Grade 08", "Grade 09"]
      : ["Grade 10", "Grade 11", "G.C.E. O/L", "G.C.E. A/L"];

  const papers = useMemo(() => {
    const subjects =
      mode === "grade-6-9"
        ? SUBJECT_CATALOG.filter((s) => s.category === "Grades 6-11" || s.category === "Grades 1-5").slice(0, 12)
        : SUBJECT_CATALOG.filter((s) => s.category !== "Additional books").slice(0, 18);

    const list = subjects.flatMap((s) =>
      YEARS.slice(0, 3).map((y) => ({
        id: `${s.id}-${y}`,
        subject: medium === "Sinhala" ? s.si : medium === "Tamil" ? s.ta : s.en,
        subjectEn: s.en,
        year: y,
        grade,
        term,
        medium,
      }))
    );

    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter((p) => p.subject.toLowerCase().includes(q) || p.subjectEn.toLowerCase().includes(q) || p.year.includes(q));
  }, [mode, grade, medium, term, query]);

  const buildExamCanvasPages = async (): Promise<HTMLCanvasElement[]> => {
    if (!selectedPaper) return [];
    if (typeof document !== "undefined" && "fonts" in document) {
      await document.fonts.ready;
    }
    const wPx = 1240;
    const hPx = 1754;
    const pad = 74;
    const pages: HTMLCanvasElement[] = [];

    const makePage = () => {
      const c = document.createElement("canvas");
      c.width = wPx;
      c.height = hPx;
      const ctx = c.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, wPx, hPx);
      pages.push(c);
      return ctx;
    };

    let ctx = makePage();
    if (!ctx) return [];
    const fontStack = `"Noto Sans Sinhala", "Noto Sans Tamil", "Inter", Arial, sans-serif`;

    // Formal exam header box
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, wPx - pad * 2, 225);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad + 8, pad + 8, wPx - (pad + 8) * 2, 209);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#334155";
    ctx.font = `700 22px ${fontStack}`;
    ctx.fillText(schoolName.toUpperCase(), wPx / 2, pad + 26, wPx - pad * 2 - 40);

    ctx.fillStyle = "#0f172a";
    ctx.font = `700 34px ${fontStack}`;
    ctx.fillText(`${selectedPaper.grade} — ${selectedPaper.subject}`, wPx / 2, pad + 64, wPx - pad * 2 - 40);

    ctx.font = `600 22px ${fontStack}`;
    ctx.fillStyle = "#334155";
    ctx.fillText(`${term}  ·  ${selectedPaper.year}  ·  ${medium} Medium`, wPx / 2, pad + 118);

    ctx.textAlign = "left";
    ctx.font = `600 20px ${fontStack}`;
    ctx.fillText("Name / Index No: ____________________________", pad + 28, pad + 174);
    ctx.textAlign = "right";
    ctx.fillText(`Time: ${duration}   |   Marks: ____ / ${totalMarks}`, wPx - pad - 28, pad + 174);

    let y = pad + 268;
    const maxW = wPx - pad * 2;
    for (const q of questions) {
      const neededH = 56 + q.lines * 42;
      if (y + neededH > hPx - pad) {
        ctx = makePage();
        if (!ctx) break;
        y = pad;
      }
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#0f172a";
      ctx.font = `700 23px ${fontStack}`;
      ctx.fillText(q.text, pad, y, maxW - 120);
      ctx.textAlign = "right";
      ctx.fillStyle = "#475569";
      ctx.font = `600 18px ${fontStack}`;
      ctx.fillText(`[${q.marks} marks]`, wPx - pad, y + 3);
      y += 46;

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      for (let ln = 0; ln < q.lines; ln++) {
        ctx.beginPath();
        ctx.moveTo(pad, y + 26);
        ctx.lineTo(wPx - pad, y + 26);
        ctx.stroke();
        y += 42;
      }
      ctx.setLineDash([]);
      y += 18;
    }
    return pages;
  };

  const handleExportPdf = async () => {
    if (!selectedPaper) return;
    const pages = await buildExamCanvasPages();
    if (pages.length === 0) return;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    pages.forEach((c, idx) => {
      if (idx > 0) pdf.addPage("a4", "portrait");
      pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
    });
    pdf.save(`${selectedPaper.grade}-${selectedPaper.subjectEn}-Exam-Paper.pdf`.replace(/\s+/g, "_"));
  };

  const handlePrintPaper = async () => {
    const pages = await buildExamCanvasPages();
    if (pages.length === 1) {
      printCanvasOnA4(pages[0], "portrait");
    } else if (pages.length > 1) {
      const win = window.open("", "_blank", "width=1000,height=780");
      if (!win) return;
      const imgs = pages.map((c) => `<div class="page"><img src="${c.toDataURL("image/png")}" /></div>`).join("");
      win.document.write(
        `<!doctype html><html><head><title>Print Exam Paper</title><style>@page{size:A4 portrait;margin:0}body{margin:0}.page{width:210mm;height:297mm;page-break-after:always}.page:last-child{page-break-after:auto}img{width:100%;height:100%;display:block}</style></head><body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},220);};</script></body></html>`
      );
      win.document.close();
    }
  };

  if (isTrial) {
    return (
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-10 text-center max-w-xl mx-auto my-8 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold">
          {mode === "grade-6-9" ? "Grade 6–9 Exam Paper Builder" : "Exam Cover & Question Paper Builder"}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          This module requires Full Access. Activate a license key to build and export formatted Sri Lankan Exam Cover
          &amp; Question Papers as A4 PDFs.
        </p>
        <button
          type="button"
          onClick={() => onRequestUpgrade("Exam Paper Builder requires Full Access")}
          className="px-6 py-2.5 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
        >
          Unlock Full Access
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">PRINTABLE A4 EXAM BUILDER</p>
          <h1 className="text-xl font-extrabold mt-0.5">
            {mode === "grade-6-9" ? "Grade 6–9 Exam Paper Builder" : "Exam Cover & Question Paper Builder"}
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Create formatted school term test cover sheets &amp; structured question papers with ruled answer lines.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 font-semibold"
          >
            {grades.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            value={medium}
            onChange={(e) => setMedium(e.target.value as typeof medium)}
            className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 font-semibold"
          >
            <option value="Sinhala">Sinhala Medium</option>
            <option value="English">English Medium</option>
            <option value="Tamil">Tamil Medium</option>
          </select>
          <select
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 font-semibold"
          >
            {TERMS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="no-print relative max-w-md">
        <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subject or year..."
          className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] pl-9 pr-3 text-xs"
        />
      </div>

      <div className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {papers.map((p) => (
          <div key={p.id} className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-block px-2 py-0.5 rounded bg-[var(--brand-soft)] text-[var(--brand-dark)] text-[10px] font-bold">
                  {p.grade} · {p.year}
                </span>
                <h3 className="text-sm font-bold mt-1.5">{p.subject}</h3>
                <p className="text-xs text-[var(--muted)]">
                  {p.term} · {p.medium} Medium
                </p>
              </div>
              <BookOpenCheck className="w-5 h-5 text-[var(--brand)] shrink-0" />
            </div>
            <button
              type="button"
              onClick={() => setSelectedPaper({ subject: p.subject, subjectEn: p.subjectEn, year: p.year, grade: p.grade })}
              className="w-full py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> Build Exam Paper
            </button>
          </div>
        ))}
      </div>

      {selectedPaper && (
        <div className="print-only-sheet rounded-2xl bg-white text-slate-900 border border-slate-300 p-6 sm:p-8 shadow-md space-y-5">
          <div className="no-print flex flex-wrap justify-between items-center gap-2 border-b pb-3">
            <span className="text-xs font-bold text-slate-500">Live Editable Exam Paper ({totalMarks} total marks)</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportPdf}
                className="px-4 py-1.5 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Save A4 PDF
              </button>
              <button
                type="button"
                onClick={handlePrintPaper}
                className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print A4
              </button>
              <button
                type="button"
                onClick={() => setSelectedPaper(null)}
                className="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          <div className="no-print grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="School / Institute name"
              className="h-9 rounded-xl border border-slate-300 px-3 font-semibold"
            />
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Duration (e.g. 2 Hours)"
              className="h-9 rounded-xl border border-slate-300 px-3 font-semibold"
            />
          </div>

          <div className="text-center border-2 border-slate-900 p-5 rounded-xl space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-600">{schoolName}</p>
            <h2 className="text-xl font-extrabold">{selectedPaper.grade} — {selectedPaper.subject}</h2>
            <p className="text-sm font-semibold">{term} · {selectedPaper.year} · {medium} Medium</p>
            <div className="pt-3 grid grid-cols-2 gap-4 text-left text-xs border-t mt-3">
              <p>Index No / Name: ______________________________</p>
              <p className="text-right">Time: {duration} &nbsp;|&nbsp; Marks: _____ / {totalMarks}</p>
            </div>
          </div>

          <div className="space-y-3">
            {questions.map((q) => (
              <div key={q.id} className="p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="no-print flex flex-wrap gap-2 items-center text-xs">
                  <input
                    type="text"
                    value={q.text}
                    onChange={(e) =>
                      setQuestions((prev) => prev.map((x) => (x.id === q.id ? { ...x, text: e.target.value } : x)))
                    }
                    className="flex-1 min-w-[200px] h-8 rounded-lg border border-slate-300 px-2.5 font-semibold"
                  />
                  <label className="flex items-center gap-1">
                    Marks:
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={q.marks}
                      onChange={(e) =>
                        setQuestions((prev) => prev.map((x) => (x.id === q.id ? { ...x, marks: Number(e.target.value) || 0 } : x)))
                      }
                      className="w-14 h-8 rounded-lg border border-slate-300 text-center"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    Lines:
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={q.lines}
                      onChange={(e) =>
                        setQuestions((prev) => prev.map((x) => (x.id === q.id ? { ...x, lines: Number(e.target.value) || 1 } : x)))
                      }
                      className="w-14 h-8 rounded-lg border border-slate-300 text-center"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setQuestions((prev) => prev.filter((x) => x.id !== q.id))}
                    className="p-1.5 text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="hidden print:block text-sm font-bold">
                  {q.text} <span className="float-right font-normal text-xs">[{q.marks} marks]</span>
                </p>
                {Array.from({ length: q.lines }, (_, li) => (
                  <div key={li} className="border-b border-dotted border-slate-400 h-5" />
                ))}
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setQuestions((prev) => [
                  ...prev,
                  { id: `q-${Date.now()}`, text: `${prev.length + 1}. Enter your question here.`, marks: 10, lines: 3 },
                ])
              }
              className="no-print px-3.5 py-2 rounded-xl border border-dashed border-slate-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50"
            >
              <Plus className="w-3.5 h-3.5" /> Add Question
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
