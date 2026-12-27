"use client";

import React, { useMemo, useState } from "react";
import { computeA4Grid, exportA4StickersPDF, PrintQueueItem } from "@/lib/pdf";
import { A4SheetSettings, StickerDesign } from "@/lib/types";
import { StickerCanvas } from "../StickerCanvas";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Info, Plus, Printer, Trash2 } from "lucide-react";

interface A4PrintStudioScreenProps {
  design: StickerDesign;
  isTrial: boolean;
  onChangeDesign: (next: StickerDesign) => void;
  onBackToEditor: () => void;
  onRequestUpgrade: (reason: string) => void;
}

export function A4PrintStudioScreen({
  design,
  isTrial,
  onChangeDesign,
  onBackToEditor,
  onRequestUpgrade,
}: A4PrintStudioScreenProps) {
  const [sheet, setSheet] = useState<A4SheetSettings>({
    orientation: design.mode === "cover" ? "portrait" : "portrait",
    marginMm: design.mode === "cover" ? 4 : 8,
    gapMm: 4,
    rowGapMm: 4,
    showCutMarks: true,
  });
  const [pageIdx, setPageIdx] = useState(0);
  const [exporting, setExporting] = useState(false);

  const grid = useMemo(
    () => computeA4Grid(design.widthMm, design.heightMm, sheet),
    [design.widthMm, design.heightMm, sheet]
  );

  const queue: PrintQueueItem[] = useMemo(() => {
    if (design.subjects.length === 0) {
      return Array.from({ length: Math.max(1, design.copies) }, () => ({ design }));
    }
    return design.subjects.flatMap((s) => {
      const hasPerSubjectVisual = Boolean(s.artSrc || s.borderColor || s.accentColor || s.bgColor2 || s.pillBg || s.pillBorder);
      const isInkSaverCut = design.borderStyle === "dashed" || design.borderStyle === "none" || design.bgColor === "#ffffff";
      const itemDesign: StickerDesign = hasPerSubjectVisual
        ? {
            ...design,
            id: `${design.id}-${s.id}`,
            borderColor: isInkSaverCut ? design.borderColor : s.borderColor || design.borderColor,
            accentColor: s.accentColor || design.accentColor,
            bgColor2: isInkSaverCut && design.bgFillStyle === "solid" ? design.bgColor2 : s.bgColor2 || design.bgColor2,
            decorations: s.artSrc
              ? design.decorations.length > 0
                ? design.decorations.map((dec, di) => (di === 0 ? { ...dec, src: s.artSrc! } : dec))
                : [{ id: `sub-art-${s.id}`, src: s.artSrc, x: 50, y: 40, size: 72, rotation: 0, zIndex: 1 }]
              : design.decorations,
            fields: {
              ...design.fields,
              subject: {
                ...design.fields.subject,
                color: s.accentColor || design.fields.subject.color,
                pillBg: s.pillBg !== undefined ? s.pillBg : design.fields.subject.pillBg,
                pillBorder: s.pillBorder !== undefined ? s.pillBorder : design.fields.subject.pillBorder,
              },
            },
          }
        : design;
      return Array.from({ length: Math.max(1, s.copies) }, () => ({
        design: itemDesign,
        subjectName: s.name,
        photoUrl: s.photoUrl,
      }));
    });
  }, [design]);

  const totalPages = Math.max(1, Math.ceil(queue.length / grid.perPage));
  const safePage = Math.min(pageIdx, totalPages - 1);
  const pageItems = queue.slice(safePage * grid.perPage, (safePage + 1) * grid.perPage);

  // Preview scale: fit 210mm or 297mm nicely in viewport (e.g. 2.6 px/mm)
  const previewPxPerMm = sheet.orientation === "portrait" ? 2.65 : 2.15;
  const sheetWpx = Math.round(grid.pageW * previewPxPerMm);
  const sheetHpx = Math.round(grid.pageH * previewPxPerMm);

  const handleSavePdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Saving A4 PDF requires Full Access");
      return;
    }
    setExporting(true);
    try {
      await exportA4StickersPDF(queue, sheet, `${(design.title || "stickers").replace(/\s+/g, "_")}-A4.pdf`);
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    if (isTrial) {
      onRequestUpgrade("Printing A4 sheets requires Full Access");
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToEditor}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold hover:bg-[var(--surface-input)] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to editor
          </button>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--brand)]">PRINT AT ACTUAL SIZE</p>
            <p className="text-xs font-bold">
              {grid.cols} across · {grid.rows} rows · {grid.perPage} per page
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 border border-[var(--line-blue)] rounded-xl px-2 py-1 text-xs">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
              className="p-1 disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold px-1">
              Page {safePage + 1} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPageIdx((p) => Math.min(totalPages - 1, p + 1))}
              className="p-1 disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSavePdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting ? "Generating PDF..." : "Save full A4 PDF"}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print A4 sheet
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Live A4 Sheet Preview */}
        <div className="xl:col-span-8 flex flex-col items-center gap-4 overflow-auto">
          <div
            className="bg-white shadow-xl border border-slate-300 relative shrink-0"
            style={{
              width: `${sheetWpx}px`,
              height: `${sheetHpx}px`,
              padding: `${Math.round(sheet.marginMm * previewPxPerMm)}px`,
            }}
          >
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${grid.cols}, ${Math.round(design.widthMm * previewPxPerMm)}px)`,
                columnGap: `${Math.round(grid.colGap * previewPxPerMm)}px`,
                rowGap: `${Math.round(grid.rowGap * previewPxPerMm)}px`,
              }}
            >
              {pageItems.map((item, idx) => (
                <div key={idx} className="relative">
                  {sheet.showCutMarks && (
                    <>
                      <span className="pointer-events-none absolute -top-1 -left-1 w-2 h-2 border-t border-l border-slate-400" />
                      <span className="pointer-events-none absolute -top-1 -right-1 w-2 h-2 border-t border-r border-slate-400" />
                      <span className="pointer-events-none absolute -bottom-1 -left-1 w-2 h-2 border-b border-l border-slate-400" />
                      <span className="pointer-events-none absolute -bottom-1 -right-1 w-2 h-2 border-b border-r border-slate-400" />
                    </>
                  )}
                  <StickerCanvas
                    design={item.design}
                    subjectName={item.subjectName}
                    photoOverride={item.photoUrl}
                    widthPx={Math.round(design.widthMm * previewPxPerMm)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 50 mm Physical Print Ruler Calibration Strip */}
          <div className="no-print text-center text-[11px] text-[var(--muted)] space-y-1">
            <div className="mx-auto h-3 border-x-2 border-b-2 border-[var(--ink)] flex items-end justify-between px-1" style={{ width: `${Math.round(50 * previewPxPerMm)}px` }}>
              <span className="text-[9px] font-mono leading-none">0</span>
              <span className="text-[9px] font-mono leading-none">25mm</span>
              <span className="text-[9px] font-mono leading-none">50mm</span>
            </div>
            <p className="text-[10.5px]">Preview scaled to fit screen · PDF &amp; Print output at exact 1:1 millimeter scale</p>
          </div>

          {/* Hidden exact-mm Print Pages for window.print() */}
          <div className="hidden print:block">
            {Array.from({ length: totalPages }, (_, p) => {
              const items = queue.slice(p * grid.perPage, (p + 1) * grid.perPage);
              return (
                <div
                  key={p}
                  className="print-only-sheet bg-white"
                  style={{
                    width: `${grid.pageW}mm`,
                    height: `${grid.pageH}mm`,
                    padding: `${sheet.marginMm}mm`,
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${grid.cols}, ${design.widthMm}mm)`,
                      columnGap: `${grid.colGap}mm`,
                      rowGap: `${grid.rowGap}mm`,
                    }}
                  >
                    {items.map((item, idx) => (
                      <div key={idx} style={{ width: `${design.widthMm}mm`, height: `${design.heightMm}mm` }}>
                        <StickerCanvas
                          design={item.design}
                          subjectName={item.subjectName}
                          photoOverride={item.photoUrl}
                          widthPx={Math.round(design.widthMm * 3.7795)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sheet Setup */}
        <div className="no-print xl:col-span-4 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
            <h2 className="text-sm font-bold">Sheet setup</h2>

            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSheet({ ...sheet, orientation: "portrait" })}
                className={`py-2 rounded-xl border cursor-pointer ${
                  sheet.orientation === "portrait" ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)]" : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                }`}
              >
                Portrait (210×297)
              </button>
              <button
                type="button"
                onClick={() => setSheet({ ...sheet, orientation: "landscape" })}
                className={`py-2 rounded-xl border cursor-pointer ${
                  sheet.orientation === "landscape" ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)]" : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                }`}
              >
                Landscape (297×210)
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                [60, 30],
                [70, 35],
                [80, 40],
                [90, 45],
                [90, 56],
                [100, 50],
                [63, 64],
              ].map(([w, h]) => (
                <button
                  key={`${w}x${h}`}
                  type="button"
                  onClick={() => onChangeDesign({ ...design, widthMm: w, heightMm: h })}
                  className={`px-2 py-1 rounded-lg border font-mono font-semibold cursor-pointer ${
                    design.widthMm === w && design.heightMm === h
                      ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)]"
                      : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                  }`}
                >
                  {w}×{h}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[var(--muted)] mb-1">Sticker Width (mm)</label>
                <input
                  type="number"
                  min={20}
                  max={200}
                  value={design.widthMm}
                  onChange={(e) =>
                    onChangeDesign({ ...design, widthMm: Math.max(20, Math.min(200, Number(e.target.value) || 90)) })
                  }
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Sticker Height (mm)</label>
                <input
                  type="number"
                  min={15}
                  max={289}
                  value={design.heightMm}
                  onChange={(e) =>
                    onChangeDesign({ ...design, heightMm: Math.max(15, Math.min(289, Number(e.target.value) || 45)) })
                  }
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Margins (mm)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={sheet.marginMm}
                  onChange={(e) => setSheet({ ...sheet, marginMm: Math.max(0, Math.min(30, Number(e.target.value) || 0)) })}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Col Gap (mm)</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={sheet.gapMm}
                  onChange={(e) => setSheet({ ...sheet, gapMm: Math.max(0, Math.min(20, Number(e.target.value) || 0)) })}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Row Gap (mm)</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={sheet.rowGapMm ?? sheet.gapMm}
                  onChange={(e) => setSheet({ ...sheet, rowGapMm: Math.max(0, Math.min(20, Number(e.target.value) || 0)) })}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <label className="col-span-2 inline-flex items-center gap-2 text-xs font-semibold cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={Boolean(sheet.showCutMarks)}
                  onChange={(e) => setSheet({ ...sheet, showCutMarks: e.target.checked })}
                  className="accent-[var(--primary-blue)]"
                />
                Show corner crop / cut marks in PDF &amp; preview
              </label>
            </div>

            {/* Subjects & Copies */}
            <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Subjects & Copies ({queue.length} total)</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDesign({
                      ...design,
                      subjects: [...design.subjects, { id: `sub-${Date.now()}`, name: "New Label", medium: "Auto", copies: 2 }],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary-blue)] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {design.subjects.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[var(--surface-input)] text-xs">
                    <span className="font-semibold truncate">{s.name}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={s.copies}
                        onChange={(e) =>
                          onChangeDesign({
                            ...design,
                            subjects: design.subjects.map((x) =>
                              x.id === s.id ? { ...x, copies: Math.max(1, Number(e.target.value) || 1) } : x
                            ),
                          })
                        }
                        className="w-14 h-7 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] text-center"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChangeDesign({ ...design, subjects: design.subjects.filter((x) => x.id !== s.id) })
                        }
                        className="p-1 text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Print Summary */}
            <div className="p-3.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] space-y-1 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--brand)]">YOUR PRINT SUMMARY</p>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Actual size</span>
                <span className="font-bold">
                  {design.widthMm} × {design.heightMm} mm
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">On this page</span>
                <span className="font-bold">{pageItems.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Page capacity</span>
                <span className="font-bold">{grid.perPage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Total pages</span>
                <span className="font-bold">{totalPages}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-[11px] flex gap-2">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                <strong>Before you print:</strong> Choose A4 paper and set Scale to <strong>100% / Actual size</strong> in
                your printer dialog so every sticker prints at exact millimeter dimensions.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
