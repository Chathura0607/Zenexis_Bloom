"use client";

import React, { useEffect, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { downloadCanvasPng, printCanvasOnA4 } from "@/lib/canvasHelpers";
import {
  ENV_GRADES,
  EnvSheetGrade,
  EnvSheetItem,
  EnvironmentSheetDef,
} from "@/lib/environmentSheetsData";
import { Download, Plus, Printer, Trash2, Upload } from "lucide-react";

interface CustomEnvSheetBuilderProps {
  bwMode: boolean;
  showLabels: boolean;
  showCutGuides: boolean;
  onChangeBw: (v: boolean) => void;
  onChangeLabels: (v: boolean) => void;
  onChangeCut: (v: boolean) => void;
  renderSheetCanvas: (sheet: EnvironmentSheetDef) => Promise<HTMLCanvasElement>;
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

const GRID_PRESETS: { label: string; cols: 2 | 3; count: number }[] = [
  { label: "2×2 (4)", cols: 2, count: 4 },
  { label: "3×2 (6)", cols: 3, count: 6 },
  { label: "3×3 (9)", cols: 3, count: 9 },
  { label: "3×4 (12)", cols: 3, count: 12 },
  { label: "3×5 (15)", cols: 3, count: 15 },
];

export function CustomEnvSheetBuilder({
  bwMode,
  showLabels,
  showCutGuides,
  onChangeBw,
  onChangeLabels,
  onChangeCut,
  renderSheetCanvas,
  isTrial,
  onRequestUpgrade,
}: CustomEnvSheetBuilderProps) {
  const [grade, setGrade] = useState<EnvSheetGrade>("Grade 1");
  const [themeNo, setThemeNo] = useState("1 තේමාව");
  const [lessonSi, setLessonSi] = useState("අපේ පරිසරය");
  const [lessonEn, setLessonEn] = useState("Environment Studies");
  const [titleSi, setTitleSi] = useState("මගේ පින්තූර කොළය");
  const [titleEn, setTitleEn] = useState("My Picture Sheet");
  const [cols, setCols] = useState<2 | 3>(3);
  const [maxSlots, setMaxSlots] = useState(9);
  const [items, setItems] = useState<EnvSheetItem[]>([
    { emoji: "🐶", labelSi: "බල්ලා", labelEn: "Dog" },
    { emoji: "🐱", labelSi: "පූසා", labelEn: "Cat" },
    { emoji: "🐰", imageSrc: "/art/gingham-bunny.png", labelSi: "හාවා", labelEn: "Rabbit" },
  ]);

  const previewRef = useRef<HTMLCanvasElement>(null);
  const [rendering, setRendering] = useState(false);

  const sheetDef: EnvironmentSheetDef = React.useMemo(
    () => ({
      id: "custom-env-sheet",
      grade,
      themeNo,
      lessonSi,
      lessonEn,
      titleSi,
      titleEn,
      layout: "grid",
      cols,
      accent: "#1d4ed8",
      items: items.slice(0, maxSlots),
    }),
    [grade, themeNo, lessonSi, lessonEn, titleSi, titleEn, cols, items, maxSlots]
  );

  useEffect(() => {
    let cancelled = false;
    const t = window.setTimeout(async () => {
      setRendering(true);
      try {
        const rendered = await renderSheetCanvas(sheetDef);
        if (cancelled || !previewRef.current) return;
        const dst = previewRef.current;
        dst.width = rendered.width;
        dst.height = rendered.height;
        const ctx = dst.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, dst.width, dst.height);
          ctx.drawImage(rendered, 0, 0);
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [renderSheetCanvas, sheetDef]);

  const handleMultiUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
        setItems((prev) =>
          prev.length >= 15
            ? prev
            : [
                ...prev,
                {
                  emoji: "🖼️",
                  imageSrc: String(reader.result || ""),
                  labelSi: baseName || "පින්තූරය",
                  labelEn: baseName || "Picture",
                },
              ]
        );
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const replacePhoto = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result || "");
      setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, imageSrc: src } : it)));
    };
    reader.readAsDataURL(file);
  };

  const handleExport = async (mode: "png" | "pdf" | "print") => {
    if (isTrial) {
      onRequestUpgrade("Exporting Custom Environment Picture Sheet requires Full Access");
      return;
    }
    const c = await renderSheetCanvas(sheetDef);
    if (mode === "png") {
      downloadCanvasPng(c, `picture-sheet-${titleEn.replace(/[^a-zA-Z0-9_-]/g, "_") || "custom"}`);
    } else if (mode === "pdf") {
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      pdf.save(`picture-sheet-${titleEn.replace(/[^a-zA-Z0-9_-]/g, "_") || "custom"}.pdf`);
    } else {
      printCanvasOnA4(c, "portrait");
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div className="xl:col-span-6 space-y-4 text-xs">
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold">මගේ රූප කොළය සාදන්න · Custom Sheet Builder</h2>
              <p className="text-[11px] text-[var(--muted)]">
                Upload 4–15 photos from your phone or PC to make an instant A4 Sri Lankan පරිසරය cut-and-paste sheet.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--primary-blue)] text-white font-bold cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Add Photos
              <input
                id="custom-sheet-multi-upload"
                type="file"
                multiple
                accept="image/*"
                onChange={handleMultiUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="cs-grade" className="block text-[var(--muted)] mb-1">Grade</label>
              <select
                id="cs-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value as EnvSheetGrade)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
              >
                {ENV_GRADES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cs-theme" className="block text-[var(--muted)] mb-1">Theme No</label>
              <input
                id="cs-theme"
                type="text"
                value={themeNo}
                onChange={(e) => setThemeNo(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
              />
            </div>
            <div>
              <label htmlFor="cs-grid" className="block text-[var(--muted)] mb-1">Grid Size</label>
              <select
                id="cs-grid"
                value={`${cols}-${maxSlots}`}
                onChange={(e) => {
                  const [c, m] = e.target.value.split("-").map(Number);
                  setCols(c as 2 | 3);
                  setMaxSlots(m);
                }}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
              >
                {GRID_PRESETS.map((p) => (
                  <option key={p.label} value={`${p.cols}-${p.count}`}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="cs-lesson-si" className="block text-[var(--muted)] mb-1">Lesson (Sinhala)</label>
              <input
                id="cs-lesson-si"
                type="text"
                value={lessonSi}
                onChange={(e) => setLessonSi(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
              />
            </div>
            <div>
              <label htmlFor="cs-lesson-en" className="block text-[var(--muted)] mb-1">Lesson (English)</label>
              <input
                id="cs-lesson-en"
                type="text"
                value={lessonEn}
                onChange={(e) => setLessonEn(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
              />
            </div>
            <div>
              <label htmlFor="cs-title-si" className="block text-[var(--muted)] mb-1">Sheet Title (Sinhala)</label>
              <input
                id="cs-title-si"
                type="text"
                value={titleSi}
                onChange={(e) => setTitleSi(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
              />
            </div>
            <div>
              <label htmlFor="cs-title-en" className="block text-[var(--muted)] mb-1">Sheet Title (English)</label>
              <input
                id="cs-title-en"
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1 font-semibold">
            <label htmlFor="cs-bw" className="inline-flex items-center gap-1.5 cursor-pointer">
              <input id="cs-bw" type="checkbox" checked={bwMode} onChange={(e) => onChangeBw(e.target.checked)} />
              B&amp;W Outline
            </label>
            <label htmlFor="cs-labels" className="inline-flex items-center gap-1.5 cursor-pointer">
              <input id="cs-labels" type="checkbox" checked={showLabels} onChange={(e) => onChangeLabels(e.target.checked)} />
              Show labels
            </label>
            <label htmlFor="cs-cut" className="inline-flex items-center gap-1.5 cursor-pointer">
              <input id="cs-cut" type="checkbox" checked={showCutGuides} onChange={(e) => onChangeCut(e.target.checked)} />
              Dashed cut lines
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="font-bold">Pictures ({items.length} / {maxSlots} shown on page)</p>
            <button
              type="button"
              onClick={() =>
                setItems((prev) =>
                  prev.length >= 15
                    ? prev
                    : [...prev, { emoji: "⭐", labelSi: "අලුත් පින්තූරය", labelEn: "New Picture" }]
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-blue)] font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add box
            </button>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]"
              >
                <label className="w-11 h-11 rounded-lg border border-[var(--line-blue)] bg-white flex items-center justify-center shrink-0 cursor-pointer overflow-hidden" title="Upload or replace photo">
                  {it.imageSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.imageSrc} alt={it.labelEn} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-2xl">{it.emoji}</span>
                  )}
                  <input type="file" accept="image/*" onChange={(e) => replacePhoto(idx, e)} className="sr-only" />
                </label>
                <input
                  type="text"
                  aria-label={`Sinhala label ${idx + 1}`}
                  placeholder="සිංහල නම"
                  value={it.labelSi}
                  onChange={(e) =>
                    setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, labelSi: e.target.value } : x)))
                  }
                  className="flex-1 min-w-[100px] h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                />
                <input
                  type="text"
                  aria-label={`English label ${idx + 1}`}
                  placeholder="English name"
                  value={it.labelEn}
                  onChange={(e) =>
                    setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, labelEn: e.target.value } : x)))
                  }
                  className="flex-1 min-w-[100px] h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                />
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove item"
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="xl:col-span-6 xl:sticky xl:top-20 space-y-2.5">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="text-xs font-bold">Live A4 රූප කොළය Preview</span>
          <div className="flex gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handleExport("png")}
              className="px-3 py-1.5 rounded-xl border border-[var(--line-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> PNG
            </button>
            <button
              type="button"
              onClick={() => handleExport("pdf")}
              className="px-3 py-1.5 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Save A4 PDF
            </button>
            <button
              type="button"
              onClick={() => handleExport("print")}
              className="px-3.5 py-1.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print A4
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface-input)] border border-[var(--line-blue)] p-3 sm:p-4 flex flex-col items-center relative">
          {rendering && (
            <span className="absolute top-5 right-5 z-10 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
              Updating...
            </span>
          )}
          <canvas
            ref={previewRef}
            className="w-full max-w-[560px] h-auto rounded-lg shadow-xl bg-white"
            style={{ aspectRatio: "210 / 297" }}
          />
          <p className="text-[11px] font-medium text-[var(--muted)] mt-2 text-center">
            Tip: Upload real photos from Google/phone directly into any box above — zero watermark, exact A4 cut lines.
          </p>
        </div>
      </div>
    </div>
  );
}
