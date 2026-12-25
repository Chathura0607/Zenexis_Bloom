"use client";

import React, { useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { exportA4StickersPDF } from "@/lib/pdf";
import { SUBJECT_CATALOG } from "@/lib/subjects";
import { createDefaultField } from "@/lib/templates";
import { DesignLanguage, StickerDesign } from "@/lib/types";
import { Download, Printer } from "lucide-react";

interface SubjectOnlyScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
  onSendToA4Print: (design: StickerDesign) => void;
}

const CORE_SUBJECT_ASSETS: Record<string, string> = {
  buddhism: "subj-buddhism",
  sinhala: "subj-sinhala",
  mathematics: "subj-maths",
  science: "subj-science",
  history: "subj-history",
  english: "subj-english",
};

export function SubjectOnlyScreen({ isTrial, onRequestUpgrade, onSendToA4Print }: SubjectOnlyScreenProps) {
  const [lang, setLang] = useState<DesignLanguage>("English");
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "buddhism",
    "sinhala",
    "mathematics",
    "science",
    "history",
    "english",
  ]);
  const [copiesEach, setCopiesEach] = useState(2);

  const items = SUBJECT_CATALOG.filter((s) =>
    ["buddhism", "sinhala", "mathematics", "science", "history", "english", "environment", "ict", "art", "health", "geography", "civic"].includes(s.id)
  );

  const getLabel = (sub: (typeof items)[number]) => {
    if (lang === "Sinhala") return sub.si;
    if (lang === "Tamil") return sub.ta;
    if (lang === "Sinhala + English") return `${sub.si} · ${sub.en}`;
    return sub.en;
  };

  const getAssetSrc = (id: string) => {
    const mapped = CORE_SUBJECT_ASSETS[id] || "open-book";
    return BUILT_IN_ASSETS.find((a) => a.id === mapped)?.src || "";
  };

  const buildSetDesign = (illustrated: boolean): StickerDesign => {
    const chosen = items.filter((s) => selectedIds.includes(s.id));
    return {
      id: `subject-only-${Date.now()}`,
      title: illustrated ? "Illustrated Subject Set" : "Classic Subject Set",
      mode: "sticker",
      templateId: "subject-only",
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
      bgColor: illustrated ? "#f0fdf4" : "#ffffff",
      bgColor2: illustrated ? "#dbeafe" : "#ffffff",
      borderColor: illustrated ? "#0d9488" : "#1e293b",
      borderThicknessMm: 1.2,
      borderStyle: "solid",
      borderRadiusPx: 14,
      accentColor: "#0d9488",
      pattern: illustrated ? "dots" : "none",
      decorations: illustrated
        ? [
            {
              id: "sub-art",
              src: BUILT_IN_ASSETS.find((a) => a.id === "open-book")?.src || "",
              x: 50,
              y: 36,
              size: 46,
              rotation: 0,
              zIndex: 1,
            },
          ]
        : [],
      subjects: chosen.map((c) => ({ id: c.id, name: getLabel(c), medium: "Auto", copies: copiesEach })),
      fields: {
        name: createDefaultField("name", "Name", "", { visible: false }),
        subject: createDefaultField("subject", "Subject", chosen[0] ? getLabel(chosen[0]) : "Mathematics", {
          visible: true,
          x: 8,
          y: illustrated ? 68 : 38,
          boxWidth: 84,
          align: "center",
          fontSize: 18,
          color: "#0f172a",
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
    const d = buildSetDesign(illustrated);
    const queue = d.subjects.flatMap((s) => Array.from({ length: s.copies }, () => ({ design: d, subjectName: s.name })));
    await exportA4StickersPDF(queue, { orientation: "portrait", marginMm: 8, gapMm: 4 }, "subject-only-stickers-a4.pdf");
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">SUBJECT BADGES</p>
          <h1 className="text-xl font-extrabold mt-0.5">Subject-only stickers</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">Illustrated & classic subject badges (63 × 64 mm)</p>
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
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                active
                  ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white"
                  : "bg-[var(--surface-input)] border-[var(--line-blue)]"
              }`}
            >
              {getLabel(sub)}
            </button>
          );
        })}
      </div>

      {/* Illustrated Set & Classic Set */}
      {[
        { title: "Illustrated subject set", illustrated: true },
        { title: "Classic subject set", illustrated: false },
      ].map((set) => (
        <section key={set.title} className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">{set.title}</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleExportPdf(set.illustrated)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save A4 PDF
              </button>
              <button
                type="button"
                onClick={() => onSendToA4Print(buildSetDesign(set.illustrated))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Preview and print set
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {items
              .filter((s) => selectedIds.includes(s.id))
              .map((sub) => (
                <div
                  key={sub.id}
                  className="p-3.5 rounded-2xl border text-center flex flex-col items-center justify-center gap-2"
                  style={{
                    background: set.illustrated ? `linear-gradient(135deg, #ffffff, ${sub.color}18)` : "#ffffff",
                    borderColor: set.illustrated ? sub.color : "#1e293b",
                    borderWidth: "2px",
                  }}
                >
                  {set.illustrated && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getAssetSrc(sub.id)} alt={sub.en} className="w-12 h-12 object-contain" />
                  )}
                  <p className="text-xs font-extrabold text-slate-900">{getLabel(sub)}</p>
                  <p className="text-[10px] text-slate-500">63 × 64 mm · ×{copiesEach}</p>
                </div>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
