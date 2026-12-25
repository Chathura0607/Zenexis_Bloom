"use client";

import React, { useMemo, useState } from "react";
import { SUBJECT_CATALOG } from "@/lib/subjects";
import { BookOpenCheck, FileText, Lock, Printer, Search } from "lucide-react";

interface PastPapersScreenProps {
  mode: "past-papers" | "grade-6-9";
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

const TERMS = ["1st Term", "2nd Term", "3rd Term", "Model Paper"];
const YEARS = ["2025", "2024", "2023", "2022", "2021"];

export function PastPapersScreen({ mode, isTrial, onRequestUpgrade }: PastPapersScreenProps) {
  const [grade, setGrade] = useState(mode === "grade-6-9" ? "Grade 06" : "G.C.E. O/L");
  const [medium, setMedium] = useState<"Sinhala" | "English" | "Tamil">("Sinhala");
  const [term, setTerm] = useState("1st Term");
  const [query, setQuery] = useState("");
  const [selectedPaper, setSelectedPaper] = useState<{ subject: string; year: string; grade: string } | null>(null);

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

  if (isTrial) {
    return (
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-10 text-center max-w-xl mx-auto my-8 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold">
          {mode === "grade-6-9" ? "Grade 6–9 Papers" : "Past Paper Finder"}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          This module requires Full Access. Activate a license key or sign in with a Pro account to browse and print
          Sri Lankan Past Papers & Term Test Cover Sheets.
        </p>
        <button
          type="button"
          onClick={() => onRequestUpgrade(`${mode === "grade-6-9" ? "Grade 6–9 Papers" : "Past Paper Finder"} requires Full Access`)}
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
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">SRI LANKAN SYLLABUS ARCHIVE</p>
          <h1 className="text-xl font-extrabold mt-0.5">
            {mode === "grade-6-9" ? "Grade 6–9 Term Test Papers" : "Past Paper Finder (O/L & A/L)"}
          </h1>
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
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedPaper({ subject: p.subject, year: p.year, grade: p.grade })}
                className="flex-1 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> Open Exam Cover & Sheet
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedPaper && (
        <div className="print-only-sheet rounded-2xl bg-white text-slate-900 border border-slate-300 p-8 shadow-md space-y-4">
          <div className="no-print flex justify-between items-center border-b pb-3">
            <span className="text-xs font-bold text-slate-500">Printable Exam Cover & Answer Sheet</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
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

          <div className="text-center border-2 border-slate-900 p-6 rounded-xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest">Sri Lanka School Assessment</p>
            <h2 className="text-2xl font-extrabold">{selectedPaper.grade} — {selectedPaper.subject}</h2>
            <p className="text-sm font-semibold">{term} · {selectedPaper.year} · {medium} Medium</p>
            <div className="pt-4 grid grid-cols-2 gap-4 text-left text-xs border-t mt-4">
              <p>Index No / Name: __________________________________</p>
              <p>Time: 2 Hours &nbsp;&nbsp;|&nbsp;&nbsp; Marks: ______ / 100</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
