"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { downloadCanvasPng } from "@/lib/canvasHelpers";
import { SINHALA_FONTS } from "@/lib/singlish";
import { ColorWell } from "../ColorWell";
import { ChevronLeft, ChevronRight, Download, Printer } from "lucide-react";

interface SinhalaHodiyaScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

type HodiyaPrintMode = "grid" | "single" | "one-per-page";

const VOWELS_20 = [
  "අ", "ආ", "ඇ", "ඈ", "ඉ", "ඊ", "උ", "ඌ", "ඍ", "ඎ",
  "ඏ", "ඐ", "එ", "ඒ", "ඓ", "ඔ", "ඕ", "ඖ", "අං", "අඃ",
];

const CONSONANTS_41 = [
  "ක", "ඛ", "ග", "ඝ", "ඞ", "ඟ", "ච", "ඡ", "ජ", "ඣ",
  "ඤ", "ඥ", "ඦ", "ට", "ඨ", "ඩ", "ඪ", "ණ", "ඬ", "ත",
  "ථ", "ද", "ධ", "න", "ඳ", "ප", "ඵ", "බ", "භ", "ම",
  "ඹ", "ය", "ර", "ල", "ව", "ශ", "ෂ", "ස", "හ", "ළ", "ෆ",
];

const PILLI_16 = [
  "ක", "කා", "කැ", "කෑ", "කි", "කී", "කු", "කූ",
  "කෘ", "කෙ", "කේ", "කෛ", "කො", "කෝ", "කෞ", "ක්",
];

const SINHALA_NUMERALS = ["෦", "෧", "෨", "෩", "෪", "෫", "෬", "෭", "෮", "෯"];
const EN_ALPHA = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"];

const SIZE_PRESETS = [
  { id: "auto", label: "Auto-fit A4", w: 0, h: 0 },
  { id: "20x20", label: "20×20 mm", w: 20, h: 20 },
  { id: "30x30", label: "30×30 mm", w: 30, h: 30 },
  { id: "45x45", label: "45×45 mm", w: 45, h: 45 },
  { id: "60x60", label: "60×60 mm", w: 60, h: 60 },
  { id: "card", label: "85×115 mm Card", w: 85, h: 115 },
];

function getSinhalaFontPx(ch: string, boxW: number, boxH: number, scalePct: number): number {
  const visualUnits = Math.max(1, ch.replace(/[\u0DCF-\u0DDF\u0DF2\u0DF3\u0DCA\u200D]/g, "").length);
  const ratio = visualUnits <= 1 ? 0.56 : visualUnits === 2 ? 0.44 : 0.34;
  return Math.min(boxH * ratio, boxW * (ratio * 0.96)) * (scalePct / 100);
}

export function SinhalaHodiyaScreen({ isTrial, onRequestUpgrade }: SinhalaHodiyaScreenProps) {
  const [selected, setSelected] = useState<string[]>([...VOWELS_20, ...CONSONANTS_41, ...PILLI_16]);
  const [customInput, setCustomInput] = useState("");
  const [customLetters, setCustomLetters] = useState<string[]>([]);
  const [includeNumerals, setIncludeNumerals] = useState(false);
  const [includeEnglish, setIncludeEnglish] = useState(false);

  const [printMode, setPrintMode] = useState<HodiyaPrintMode>("grid");
  const [singleLetter, setSingleLetter] = useState("අ");
  const [singleCopies, setSingleCopies] = useState(1);
  const [singleFullPage, setSingleFullPage] = useState(true);

  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [autoFitA4, setAutoFitA4] = useState(true);
  const [widthMm, setWidthMm] = useState(22);
  const [heightMm, setHeightMm] = useState(22);
  const [tileGapMm, setTileGapMm] = useState(3);
  const [letterScalePct, setLetterScalePct] = useState(100);
  const [showHeader, setShowHeader] = useState(true);
  const [showCutMarks, setShowCutMarks] = useState(true);

  const [font, setFont] = useState("Noto Sans Sinhala");
  const [tileShape, setTileShape] = useState<"Rounded" | "Square" | "Circle">("Rounded");
  const [textColor, setTextColor] = useState("#0f172a");
  const [tileBg, setTileBg] = useState("#f8fafc");
  const [borderColor, setBorderColor] = useState("#94a3b8");
  const [tracingMode, setTracingMode] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  const previewRef = useRef<HTMLCanvasElement>(null);
  const renderedPagesRef = useRef<HTMLCanvasElement[]>([]);

  const toggle = (ch: string) => {
    setSelected((prev) => (prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch]));
  };

  const finalLetters = useMemo(() => {
    const base = [...selected, ...customLetters];
    if (includeNumerals) base.push(...SINHALA_NUMERALS);
    if (includeEnglish) base.push(...EN_ALPHA);
    return base;
  }, [selected, customLetters, includeNumerals, includeEnglish]);

  const sheetWMm = orientation === "landscape" ? 297 : 210;
  const sheetHMm = orientation === "landscape" ? 210 : 297;

  const activeLettersList = useMemo(() => {
    if (printMode === "single") {
      const ch = singleLetter.trim() || "අ";
      return Array.from({ length: singleFullPage ? 1 : Math.max(1, singleCopies) }, () => ch);
    }
    return finalLetters;
  }, [printMode, singleLetter, singleFullPage, singleCopies, finalLetters]);

  const renderPages = useCallback(
    async (pxPerMm: number): Promise<HTMLCanvasElement[]> => {
      if (activeLettersList.length === 0) return [];
      if (typeof document !== "undefined" && "fonts" in document) {
        try {
          await document.fonts.load(`700 40px "${font}"`);
          await document.fonts.load(`700 40px "Noto Sans Sinhala"`);
          await document.fonts.ready;
        } catch {
          // fallback safe
        }
      }

      const pageW = Math.round(sheetWMm * pxPerMm);
      const pageH = Math.round(sheetHMm * pxPerMm);
      const marginMm = 10;
      const margin = marginMm * pxPerMm;
      const headerMm = showHeader ? 16 : 0;
      const headerH = headerMm * pxPerMm;
      const gap = Math.max(0, tileGapMm) * pxPerMm;
      const availW = pageW - margin * 2;
      const availH = pageH - margin * 2 - headerH;
      const fontStack = `"${font}", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif`;

      const isFullPageSingle =
        printMode === "one-per-page" || (printMode === "single" && singleFullPage);

      let cols = 1;
      let rows = 1;
      let cellW = availW;
      let cellH = availH;

      if (!isFullPageSingle) {
        if (autoFitA4) {
          // Find balanced grid that packs all selected items cleanly onto 1 A4 page!
          const count = activeLettersList.length;
          let bestScore = -Infinity;
          for (let c = 1; c <= Math.min(count, 16); c++) {
            const r = Math.ceil(count / c);
            const cw = (availW - gap * (c - 1)) / c;
            const ch = (availH - gap * (r - 1)) / r;
            if (cw <= 0 || ch <= 0) continue;
            // Favor larger readable square-ish cells that fit nicely
            const side = Math.min(cw, ch);
            if (side > bestScore) {
              bestScore = side;
              cols = c;
              rows = r;
              cellW = cw;
              cellH = ch;
            }
          }
          // Keep tiles nicely proportioned (not ultra-tall strips)
          const cappedH = Math.min(cellH, cellW * 1.18);
          const cappedW = Math.min(cellW, cellH * 1.18);
          cellW = cappedW;
          cellH = cappedH;
        } else {
          const maxTileW = sheetWMm - marginMm * 2;
          const maxTileH = sheetHMm - marginMm * 2 - headerMm;
          cellW = Math.min(maxTileW, Math.max(10, widthMm)) * pxPerMm;
          cellH = Math.min(maxTileH, Math.max(10, heightMm)) * pxPerMm;
          cols = Math.max(1, Math.floor((availW + gap) / (cellW + gap)));
          rows = Math.max(1, Math.floor((availH + gap) / (cellH + gap)));
        }
      }

      const perPage = isFullPageSingle ? 1 : Math.max(1, cols * rows);
      const totalPages = Math.max(1, Math.ceil(activeLettersList.length / perPage));
      const pages: HTMLCanvasElement[] = [];

      for (let p = 0; p < totalPages; p++) {
        const c = document.createElement("canvas");
        c.width = pageW;
        c.height = pageH;
        const ctx = c.getContext("2d");
        if (!ctx) continue;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, pageW, pageH);

        if (showHeader) {
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.font = `700 ${Math.round(5.4 * pxPerMm)}px ${fontStack}`;
          ctx.fillStyle = "#0f172a";
          const title = tracingMode
            ? "සිංහල හෝඩිය — තිත් අකුරු (Tracing)"
            : isFullPageSingle
            ? "සිංහල හෝඩිය · Sinhala Letter Poster"
            : "සිංහල හෝඩිය · Sinhala Hodiya";
          ctx.fillText(title, pageW / 2, margin + 1.5 * pxPerMm, availW);
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = Math.max(1.5, pxPerMm * 0.28);
          ctx.beginPath();
          ctx.moveTo(margin, margin + headerH - 4 * pxPerMm);
          ctx.lineTo(pageW - margin, margin + headerH - 4 * pxPerMm);
          ctx.stroke();
        }

        const slice = activeLettersList.slice(p * perPage, (p + 1) * perPage);
        const usedCols = isFullPageSingle ? 1 : Math.min(cols, slice.length);
        const usedRows = isFullPageSingle ? 1 : Math.ceil(slice.length / cols);
        const gridW = usedCols * cellW + (usedCols - 1) * gap;
        const gridH = usedRows * cellH + (usedRows - 1) * gap;
        const startX = (pageW - gridW) / 2;
        const startY = margin + headerH + (availH - gridH) / 2;

        slice.forEach((ch, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const x = startX + col * (cellW + gap);
          const y = startY + row * (cellH + gap);

          ctx.save();
          ctx.fillStyle = tracingMode ? "#ffffff" : tileBg;
          ctx.strokeStyle = tracingMode ? "#94a3b8" : borderColor;
          ctx.lineWidth = Math.max(1.6, pxPerMm * (showCutMarks ? 0.32 : 0.45));
          if (tracingMode || showCutMarks) {
            ctx.setLineDash([pxPerMm * 1.8, pxPerMm * 1.3]);
          }
          ctx.beginPath();
          if (tileShape === "Circle") {
            ctx.arc(x + cellW / 2, y + cellH / 2, Math.min(cellW, cellH) / 2, 0, Math.PI * 2);
          } else {
            const rad = tileShape === "Rounded" ? Math.min(cellW, cellH) * 0.14 : Math.max(2, pxPerMm * 0.6);
            ctx.roundRect(x, y, cellW, cellH, rad);
          }
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          // Clip text safely inside tile bounds
          ctx.clip();

          let fontPx = getSinhalaFontPx(ch, cellW, cellH, letterScalePct);
          ctx.font = `700 ${fontPx}px ${fontStack}`;
          const maxTw = cellW * 0.84;
          const measured = ctx.measureText(ch).width;
          if (measured > maxTw) {
            fontPx = Math.max(10, fontPx * (maxTw / measured));
            ctx.font = `700 ${fontPx}px ${fontStack}`;
          }

          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const cx = x + cellW / 2;
          const cy = y + cellH / 2 + fontPx * 0.04;

          if (tracingMode) {
            ctx.fillStyle = "#e2e8f0";
            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = Math.max(1.2, fontPx * 0.025);
            ctx.setLineDash([Math.max(2.5, fontPx * 0.05), Math.max(2.5, fontPx * 0.045)]);
            ctx.fillText(ch, cx, cy, maxTw);
            ctx.strokeText(ch, cx, cy, maxTw);
          } else {
            ctx.fillStyle = textColor;
            ctx.fillText(ch, cx, cy, maxTw);
          }
          ctx.restore();
        });

        if (totalPages > 1 && showHeader) {
          ctx.font = `600 ${Math.round(3.1 * pxPerMm)}px "Inter", Arial, sans-serif`;
          ctx.fillStyle = "#94a3b8";
          ctx.textAlign = "right";
          ctx.textBaseline = "bottom";
          ctx.fillText(`Page ${p + 1} / ${totalPages}`, pageW - margin, pageH - margin * 0.45);
        }

        pages.push(c);
      }

      return pages;
    },
    [
      activeLettersList,
      font,
      sheetWMm,
      sheetHMm,
      showHeader,
      tileGapMm,
      printMode,
      singleFullPage,
      autoFitA4,
      widthMm,
      heightMm,
      tileShape,
      tileBg,
      borderColor,
      textColor,
      tracingMode,
      showCutMarks,
      letterScalePct,
    ]
  );

  // Live debounced canvas preview
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setRendering(true);
      try {
        const pages = await renderPages(3.8);
        if (cancelled) return;
        renderedPagesRef.current = pages;
        setPageCount(pages.length);
        setPageIdx((prev) => {
          const safeIdx = Math.min(prev, Math.max(0, pages.length - 1));
          const dst = previewRef.current;
          if (dst && pages[safeIdx]) {
            dst.width = pages[safeIdx].width;
            dst.height = pages[safeIdx].height;
            const ctx = dst.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, dst.width, dst.height);
              ctx.drawImage(pages[safeIdx], 0, 0);
            }
          } else if (dst) {
            const ctx = dst.getContext("2d");
            ctx?.clearRect(0, 0, dst.width, dst.height);
          }
          return safeIdx;
        });
      } finally {
        if (!cancelled) setRendering(false);
      }
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [renderPages]);

  const goPage = (nextIdx: number) => {
    const pages = renderedPagesRef.current;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    setPageIdx(nextIdx);
    const dst = previewRef.current;
    if (dst && pages[nextIdx]) {
      dst.width = pages[nextIdx].width;
      dst.height = pages[nextIdx].height;
      const ctx = dst.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, dst.width, dst.height);
        ctx.drawImage(pages[nextIdx], 0, 0);
      }
    }
  };

  const handleExportPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Saving Sinhala Hodiya PDF requires Full Access");
      return;
    }
    if (activeLettersList.length === 0) return;
    setExporting(true);
    try {
      const pages = await renderPages(7.87); // 200 DPI A4
      const pdf = new jsPDF({ orientation, unit: "mm", format: "a4" });
      pages.forEach((c, idx) => {
        if (idx > 0) pdf.addPage("a4", orientation);
        pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, sheetWMm, sheetHMm, undefined, "FAST");
      });
      const name =
        printMode === "single"
          ? `sinhala-letter-${singleFullPage ? "poster" : `${widthMm}x${heightMm}mm`}.pdf`
          : printMode === "one-per-page"
          ? "sinhala-hodiya-posters-a4.pdf"
          : `sinhala-hodiya-${autoFitA4 ? "a4" : `${widthMm}x${heightMm}mm`}.pdf`;
      pdf.save(name);
    } finally {
      setExporting(false);
    }
  };

  const handleExportPng = async () => {
    if (isTrial) {
      onRequestUpgrade("Saving Sinhala Hodiya PNG requires Full Access");
      return;
    }
    if (activeLettersList.length === 0) return;
    setExporting(true);
    try {
      const pages = await renderPages(7.87);
      pages.forEach((c, idx) => {
        downloadCanvasPng(c, pages.length > 1 ? `sinhala-hodiya-p${idx + 1}` : "sinhala-hodiya");
      });
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = async () => {
    if (isTrial) {
      onRequestUpgrade("Printing Sinhala Hodiya sheets requires Full Access");
      return;
    }
    if (activeLettersList.length === 0) return;
    setExporting(true);
    try {
      const pages = await renderPages(7.87);
      const win = window.open("", "_blank", "width=1000,height=780");
      if (!win) return;
      const imgs = pages
        .map((c) => `<div class="page"><img src="${c.toDataURL("image/png")}" /></div>`)
        .join("");
      win.document.write(
        `<!doctype html><html><head><title>Print Sinhala Hodiya A4</title><style>@page{size:A4 ${orientation};margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}.page{width:${sheetWMm}mm;height:${sheetHMm}mm;page-break-after:always;overflow:hidden}.page:last-child{page-break-after:auto}img{width:100%;height:100%;display:block}</style></head><body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},220);};</script></body></html>`
      );
      win.document.close();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            AUTO-FIT A4 OR CUSTOM MM · SINGLE / GRID / POSTER BOOK
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">සිංහල හෝඩිය · Sinhala Hodiya</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelected([...VOWELS_20, ...CONSONANTS_41, ...PILLI_16])}
            className="px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            Select all (77)
          </button>
          <button
            type="button"
            onClick={() => setSelected([])}
            className="px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            disabled={exporting || activeLettersList.length === 0}
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> PNG
          </button>
          <button
            type="button"
            disabled={exporting || activeLettersList.length === 0}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting..." : "Save A4 PDF"}
          </button>
          <button
            type="button"
            disabled={exporting || activeLettersList.length === 0}
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" /> Print A4 ({pageCount}p)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Controls */}
        <div className="no-print xl:col-span-6 space-y-4">
          {/* Print Mode Selector */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3 text-xs">
            <p className="font-bold">Print Mode (මුද්‍රණ ක්‍රමය)</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  ["grid", "All Letters Sheet", "Pack selected onto A4"],
                  ["single", "Single Letter", "1 poster or repeated mm tiles"],
                  ["one-per-page", "1 Letter / Page", "Full A4 poster book PDF"],
                ] as const
              ).map(([id, label, desc]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setPrintMode(id);
                    setPageIdx(0);
                  }}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                    printMode === id
                      ? "border-[var(--primary-blue)] bg-[var(--primary-blue)]/10 ring-1 ring-[var(--primary-blue)]"
                      : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                  }`}
                >
                  <p className="font-bold">{label}</p>
                  <p className="text-[10px] text-[var(--muted)]">{desc}</p>
                </button>
              ))}
            </div>

            {printMode === "single" && (
              <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label className="block font-semibold mb-1">Single Letter (තනි අකුර)</label>
                  <input
                    type="text"
                    value={singleLetter}
                    onChange={(e) => setSingleLetter(e.target.value)}
                    className="w-full h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-3 text-base font-bold text-center"
                  />
                </div>
                <label className="inline-flex items-center gap-2 h-9 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={singleFullPage}
                    onChange={(e) => setSingleFullPage(e.target.checked)}
                  />
                  Full A4 Poster
                </label>
                {!singleFullPage && (
                  <div>
                    <label className="block font-semibold mb-1">Repeat Copies</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={singleCopies}
                      onChange={(e) => setSingleCopies(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2.5"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Size & Page Controls */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">Tile Size &amp; A4 Fit (ප්‍රමාණය mm)</p>
              <label className="inline-flex items-center gap-1.5 font-bold text-[var(--primary-blue)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoFitA4}
                  onChange={(e) => setAutoFitA4(e.target.checked)}
                />
                Auto-fit A4 (Default)
              </label>
            </div>

            {printMode !== "one-per-page" && !(printMode === "single" && singleFullPage) && (
              <div className="flex flex-wrap gap-1.5">
                {SIZE_PRESETS.map((pr) => {
                  const active = pr.id === "auto" ? autoFitA4 : !autoFitA4 && widthMm === pr.w && heightMm === pr.h;
                  return (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => {
                        if (pr.id === "auto") {
                          setAutoFitA4(true);
                        } else {
                          setAutoFitA4(false);
                          setWidthMm(pr.w);
                          setHeightMm(pr.h);
                        }
                        setPageIdx(0);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                        active ? "bg-[var(--brand)] text-white" : "bg-[var(--surface-input)] border border-[var(--line-blue)]"
                      }`}
                    >
                      {pr.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[var(--muted)] mb-1">Width (mm)</label>
                <input
                  type="number"
                  min={10}
                  max={260}
                  disabled={autoFitA4 || printMode === "one-per-page" || (printMode === "single" && singleFullPage)}
                  value={widthMm}
                  onChange={(e) => {
                    setAutoFitA4(false);
                    setWidthMm(Math.max(10, Number(e.target.value) || 22));
                  }}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 disabled:opacity-45"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Height (mm)</label>
                <input
                  type="number"
                  min={10}
                  max={260}
                  disabled={autoFitA4 || printMode === "one-per-page" || (printMode === "single" && singleFullPage)}
                  value={heightMm}
                  onChange={(e) => {
                    setAutoFitA4(false);
                    setHeightMm(Math.max(10, Number(e.target.value) || 22));
                  }}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 disabled:opacity-45"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Orientation</label>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  <option value="portrait">A4 Portrait</option>
                  <option value="landscape">A4 Landscape</option>
                </select>
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Letter Scale ({letterScalePct}%)</label>
                <input
                  type="range"
                  min={55}
                  max={135}
                  value={letterScalePct}
                  onChange={(e) => setLetterScalePct(Number(e.target.value))}
                  className="w-full mt-2"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Spacing ({tileGapMm} mm)</label>
                <input
                  type="range"
                  min={0}
                  max={15}
                  step={0.5}
                  value={tileGapMm}
                  onChange={(e) => setTileGapMm(Number(e.target.value))}
                  className="w-full mt-2"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Tile Shape</label>
                <select
                  value={tileShape}
                  onChange={(e) => setTileShape(e.target.value as typeof tileShape)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  <option value="Rounded">Rounded</option>
                  <option value="Square">Square</option>
                  <option value="Circle">Circle</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center pt-1">
              <div className="sm:col-span-2">
                <label className="block text-[var(--muted)] mb-1">Sinhala Font</label>
                <select
                  value={font}
                  onChange={(e) => setFont(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  {SINHALA_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <ColorWell label="Text" value={textColor} onChange={setTextColor} compact />
              <ColorWell label="Fill" value={tileBg} onChange={setTileBg} compact />
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-[var(--primary-blue)]">
                <input type="checkbox" checked={tracingMode} onChange={(e) => setTracingMode(e.target.checked)} />
                Dotted tracing (තිත් අකුරු)
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showHeader} onChange={(e) => setShowHeader(e.target.checked)} />
                Show title header
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showCutMarks} onChange={(e) => setShowCutMarks(e.target.checked)} />
                Dashed cut lines
              </label>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <ColorWell label="Border" value={borderColor} onChange={setBorderColor} compact />
            </div>
          </div>

          {/* Letter Pickers */}
          {[
            { title: "ස්වර අකුරු · Vowels (20)", items: VOWELS_20 },
            { title: "ව්‍යංජන අකුරු · Consonants (41)", items: CONSONANTS_41 },
            { title: "පිලි සහ අකුරු සංයෝජන (16)", items: PILLI_16 },
          ].map((grp) => (
            <div key={grp.title} className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2">
              <p className="text-xs font-bold">
                {grp.title}{" "}
                <span className="font-normal text-[var(--muted)]">
                  {printMode === "single" ? "— click a letter to pick" : "— click to toggle"}
                </span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {grp.items.map((ch, idx) => {
                  const active = printMode === "single" ? singleLetter === ch : selected.includes(ch);
                  return (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      onClick={() => {
                        if (printMode === "single") setSingleLetter(ch);
                        else toggle(ch);
                      }}
                      className={`w-9 h-9 rounded-lg text-sm font-bold border cursor-pointer ${
                        active
                          ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white"
                          : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Custom & Extras */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3 text-xs">
            <div className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Type Sinhala letters (space separated)..."
                className="flex-1 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
              <button
                type="button"
                onClick={() => {
                  const chars = customInput.split(/\s+/).filter(Boolean);
                  setCustomLetters([...customLetters, ...chars]);
                  setCustomInput("");
                }}
                className="px-3 h-9 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={includeNumerals} onChange={(e) => setIncludeNumerals(e.target.checked)} />
                Include Sinhala numerals
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={includeEnglish} onChange={(e) => setIncludeEnglish(e.target.checked)} />
                Include English A–Z and 0–9
              </label>
            </div>
          </div>
        </div>

        {/* Right Sticky Live Canvas Preview (100% Parity with PNG / PDF / Print) */}
        <div className="xl:col-span-6 xl:sticky xl:top-20 space-y-2.5">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-[11px] font-semibold text-[var(--muted)] flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--line-blue)] text-[var(--ink)] font-bold">
                A4 {orientation} · {activeLettersList.length}{" "}
                {activeLettersList.length === 1 ? "item" : "items"}
              </span>
              <span>
                {printMode === "one-per-page" || (printMode === "single" && singleFullPage)
                  ? "Full A4 Poster"
                  : autoFitA4
                  ? "Auto-fit A4"
                  : `${widthMm} × ${heightMm} mm`}
              </span>
            </div>

            {pageCount > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pageIdx === 0}
                  onClick={() => goPage(pageIdx - 1)}
                  className="p-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-bold">
                  Page {pageIdx + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={pageIdx >= pageCount - 1}
                  onClick={() => goPage(pageIdx + 1)}
                  className="p-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-200/70 dark:bg-slate-900/60 border border-[var(--line-blue)] p-3 sm:p-4 flex flex-col items-center relative">
            {rendering && (
              <span className="absolute top-5 right-5 z-10 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                Updating preview...
              </span>
            )}
            <canvas
              ref={previewRef}
              className="w-full max-w-[600px] h-auto rounded-lg shadow-xl bg-white"
              style={{ aspectRatio: `${sheetWMm} / ${sheetHMm}` }}
            />
            <p className="no-print text-[10.5px] text-[var(--muted)] mt-2 text-center">
              Exact A4 {orientation} live canvas preview — downloaded PDF, PNG &amp; Print match 100% ({pageCount}{" "}
              {pageCount === 1 ? "page" : "pages"})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
