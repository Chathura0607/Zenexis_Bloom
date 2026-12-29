"use client";

import React, { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { downloadCanvasPng, printCanvasOnA4 } from "@/lib/canvasHelpers";
import { ENGLISH_FONTS, SINHALA_FONTS } from "@/lib/singlish";
import { CustomPrintDesign } from "@/lib/types";
import { Download, Printer, Save, Trash2 } from "lucide-react";

interface CustomPrintStudioScreenProps {
  savedCustomPrints: CustomPrintDesign[];
  isTrial: boolean;
  onSaveCustomPrint: (c: CustomPrintDesign) => void;
  onDeleteCustomPrint?: (id: string) => void;
  onRequestUpgrade: (reason: string) => void;
}

const PALETTES: Record<string, string[]> = {
  "School colours": ["#1d4ed8", "#dc2626", "#16a34a", "#d97706", "#7c3aed"],
  Rainbow: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7"],
  Pastel: ["#fda4af", "#fdba74", "#fde047", "#86efac", "#93c5fd", "#d8b4fe"],
  Monochrome: ["#0f172a", "#334155", "#475569", "#64748b"],
};

const SINHALA_NUM_WORDS = ["බිංදුව", "එක", "දෙක", "තුන", "හතර", "පහ", "හය", "හත", "අට", "නවය", "දහය"];
const EN_NUM_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

const REWARDS = ["Excellent! ⭐", "Well Done! 👍", "Super Star! 🌟", "Great Job! 🏆", "ඉතා හොඳයි! ⭐", "නියමයි! 🏆", "Keep Going! 💪", "Neat Work! ✨"];

function getProportionalFontPx(label: string, boxW: number, boxH: number): number {
  const len = [...(label || "").trim()].length;
  if (len <= 1) return Math.min(boxH * 0.62, boxW * 0.58);
  if (len === 2) return Math.min(boxH * 0.52, boxW * 0.46);
  if (len === 3) return Math.min(boxH * 0.42, boxW * 0.36);
  if (len <= 6) return Math.min(boxH * 0.30, boxW * 0.24);
  return Math.min(boxH * 0.22, boxW * 0.17);
}

export function CustomPrintStudioScreen({
  savedCustomPrints,
  isTrial,
  onSaveCustomPrint,
  onDeleteCustomPrint,
  onRequestUpgrade,
}: CustomPrintStudioScreenProps) {
  const [activeTool, setActiveTool] = useState<CustomPrintDesign["tool"] | "saved" | null>(null);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(20);
  const [numStyle, setNumStyle] = useState<"digits" | "en" | "si">("digits");
  const [font, setFont] = useState("Fredoka");
  const [shape, setShape] = useState<CustomPrintDesign["shape"]>("circle");
  const [widthMm, setWidthMm] = useState(25);
  const [heightMm, setHeightMm] = useState(25);
  const [paletteName, setPaletteName] = useState("School colours");
  const [copies, setCopies] = useState(1);
  const [customWords, setCustomWords] = useState("Red, Blue, Green, Yellow, Pink, Purple");

  const colors = PALETTES[paletteName] || PALETTES["School colours"];

  const generatedItems = useMemo(() => {
    if (activeTool === "numbers") {
      const count = Math.min(200, Math.max(1, rangeEnd - rangeStart + 1));
      return Array.from({ length: count }, (_, idx) => {
        const n = rangeStart + idx;
        const label =
          numStyle === "en"
            ? EN_NUM_WORDS[n] || String(n)
            : numStyle === "si"
              ? SINHALA_NUM_WORDS[n] || String(n)
              : String(n);
        return { label, color: colors[idx % colors.length], bg: `${colors[idx % colors.length]}15` };
      });
    }
    if (activeTool === "alphabet") {
      return [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((ch, i) => ({
        label: ch,
        color: colors[i % colors.length],
        bg: `${colors[i % colors.length]}15`,
      }));
    }
    if (activeTool === "rewards") {
      return REWARDS.map((r, i) => ({
        label: r,
        color: colors[i % colors.length],
        bg: `${colors[i % colors.length]}18`,
      }));
    }
    if (activeTool === "shapes" || activeTool === "bulk") {
      return customWords
        .split(",")
        .map((w) => w.trim())
        .filter(Boolean)
        .map((label, i) => ({
          label,
          color: colors[i % colors.length],
          bg: `${colors[i % colors.length]}20`,
        }));
    }
    if (activeTool === "mini-art") {
      return BUILT_IN_ASSETS.slice(0, 18).map((a, i) => ({
        label: a.name,
        src: a.src,
        color: colors[i % colors.length],
        bg: "#ffffff",
      }));
    }
    return [];
  }, [activeTool, rangeStart, rangeEnd, numStyle, colors, customWords]);

  const tools = [
    { id: "numbers" as const, title: "Number Sticker Maker", desc: "Generate number stickers 1–5,000 in digits, English, or Sinhala words." },
    { id: "alphabet" as const, title: "Alphabet & Letter Maker", desc: "A–Z crisp learning tiles & alphabet stickers." },
    { id: "mini-art" as const, title: "Mini Picture & Art Maker", desc: "Compact reward & book-corner art stickers." },
    { id: "shapes" as const, title: "Colour & Shape Sticker Maker", desc: "Circle, star, heart, triangle, and colour labels." },
    { id: "rewards" as const, title: "Reward Label Maker", desc: "Friendly teacher praise stickers in English & Sinhala." },
    { id: "bulk" as const, title: "Bulk A4 Print Builder", desc: "Turn comma-separated labels into true-mm A4 sheets." },
    { id: "saved" as const, title: "Saved Custom Designs", desc: `Reopen & print saved sets (${savedCustomPrints.length}).` },
  ];

  const [exporting, setExporting] = useState(false);

  const renderCustomPrintPages = async (): Promise<HTMLCanvasElement[]> => {
    if (typeof document !== "undefined" && "fonts" in document) {
      await document.fonts.ready;
    }
    const pxPerMm = 7.87; // 200 DPI A4
    const pageW = Math.round(210 * pxPerMm);
    const pageH = Math.round(297 * pxPerMm);
    const margin = Math.round(10 * pxPerMm);
    const gap = Math.round(3 * pxPerMm);
    const cellW = Math.round(widthMm * pxPerMm);
    const cellH = Math.round(heightMm * pxPerMm);
    const cols = Math.max(1, Math.floor((pageW - margin * 2 + gap) / (cellW + gap)));
    const rows = Math.max(1, Math.floor((pageH - margin * 2 + gap) / (cellH + gap)));
    const perPage = cols * rows;

    const expanded = generatedItems.flatMap((it) =>
      Array.from({ length: copies }, () => it)
    );
    const imgCache = new Map<string, HTMLImageElement | null>();
    const uniqueSrcs = Array.from(
      new Set(
        expanded
          .map((it) => ("src" in it && typeof it.src === "string" ? it.src : ""))
          .filter(Boolean)
      )
    );
    await Promise.all(
      uniqueSrcs.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
              imgCache.set(src, img);
              resolve();
            };
            img.onerror = () => {
              imgCache.set(src, null);
              resolve();
            };
            img.src = src;
          })
      )
    );

    const pages: HTMLCanvasElement[] = [];
    const totalPages = Math.max(1, Math.ceil(expanded.length / perPage));
    const fontStack = `"${font}", "Noto Sans Sinhala", "Noto Sans Tamil", Arial, sans-serif`;

    for (let p = 0; p < totalPages; p++) {
      const c = document.createElement("canvas");
      c.width = pageW;
      c.height = pageH;
      const ctx = c.getContext("2d");
      if (!ctx) continue;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageW, pageH);

      const slice = expanded.slice(p * perPage, (p + 1) * perPage);
      slice.forEach((it, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = margin + col * (cellW + gap);
        const y = margin + row * (cellH + gap);

        ctx.save();
        ctx.fillStyle = it.bg || "#ffffff";
        ctx.strokeStyle = it.color || "#1d4ed8";
        ctx.lineWidth = Math.max(3, pxPerMm * 0.65);
        ctx.beginPath();
        if (shape === "circle") {
          ctx.arc(x + cellW / 2, y + cellH / 2, Math.min(cellW, cellH) / 2 - 2, 0, Math.PI * 2);
        } else if (shape === "rounded") {
          ctx.roundRect(x, y, cellW, cellH, Math.min(cellW, cellH) * 0.18);
        } else {
          ctx.rect(x, y, cellW, cellH);
        }
        ctx.fill();
        ctx.stroke();

        const src = "src" in it && typeof it.src === "string" ? it.src : "";
        const img = src ? imgCache.get(src) : null;
        if (img) {
          const pad = Math.min(cellW, cellH) * 0.14;
          const mw = cellW - pad * 2;
          const mh = cellH - pad * 2;
          const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
          let dw = mw;
          let dh = dw / aspect;
          if (dh > mh) {
            dh = mh;
            dw = dh * aspect;
          }
          ctx.drawImage(img, x + (cellW - dw) / 2, y + (cellH - dh) / 2, dw, dh);
        } else {
          let fontSize = getProportionalFontPx(it.label, cellW, cellH);
          ctx.font = `800 ${fontSize}px ${fontStack}`;
          const maxTw = cellW * 0.84;
          const measured = ctx.measureText(it.label).width;
          if (measured > maxTw) {
            fontSize = Math.max(12, fontSize * (maxTw / measured));
            ctx.font = `800 ${fontSize}px ${fontStack}`;
          }
          ctx.fillStyle = it.color || "#0f172a";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(it.label, x + cellW / 2, y + cellH / 2 + 1, maxTw);
        }
        ctx.restore();
      });

      pages.push(c);
    }
    return pages;
  };

  const handleDownloadPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Downloading custom print PDF requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const pages = await renderCustomPrintPages();
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      pages.forEach((c, idx) => {
        if (idx > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      });
      pdf.save(`custom-${activeTool || "sheet"}-A4.pdf`);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPng = async () => {
    if (isTrial) {
      onRequestUpgrade("Downloading custom print PNG requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const pages = await renderCustomPrintPages();
      pages.forEach((c, idx) => {
        downloadCanvasPng(c, pages.length > 1 ? `custom-${activeTool}-p${idx + 1}` : `custom-${activeTool}`);
      });
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = async () => {
    if (isTrial) {
      onRequestUpgrade("Printing custom stickers requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const pages = await renderCustomPrintPages();
      if (pages.length === 1) {
        printCanvasOnA4(pages[0], "portrait");
      } else {
        const win = window.open("", "_blank", "width=1000,height=780");
        if (!win) return;
        const imgs = pages.map((c) => `<div class="page"><img src="${c.toDataURL("image/png")}" /></div>`).join("");
        win.document.write(
          `<!doctype html><html><head><title>Print A4</title><style>@page{size:A4 portrait;margin:0}body{margin:0}.page{width:210mm;height:297mm;page-break-after:always}.page:last-child{page-break-after:auto}img{width:100%;height:100%;display:block}</style></head><body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},220);};</script></body></html>`
        );
        win.document.close();
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">LOCAL DESIGN · TRUE PRINT SIZE</p>
          <h1 className="text-xl font-extrabold mt-0.5">Custom Print Studio</h1>
        </div>
        {activeTool && (
          <button
            type="button"
            onClick={() => setActiveTool(null)}
            className="px-3.5 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            ← Back to 7 tools
          </button>
        )}
      </div>

      {!activeTool ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] hover:border-[var(--primary-blue)] text-left flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div>
                <h2 className="text-sm font-bold">{t.title}</h2>
                <p className="text-xs text-[var(--muted)] mt-1">{t.desc}</p>
              </div>
              <span className="text-xs font-bold text-[var(--primary-blue)]">Open tool →</span>
            </button>
          ))}
        </div>
      ) : activeTool === "saved" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedCustomPrints.length === 0 ? (
            <div className="col-span-full rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--line-blue)] p-10 text-center text-xs text-[var(--muted)]">
              No custom print sets saved yet.
            </div>
          ) : (
            savedCustomPrints.map((item) => (
              <div key={item.id} className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2">
                <p className="text-sm font-bold">{item.title}</p>
                <p className="text-xs text-[var(--muted)]">
                  {item.items.length} stickers · {item.widthMm} × {item.heightMm} mm
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTool(item.tool);
                      setShape(item.shape);
                      setWidthMm(item.widthMm);
                      setHeightMm(item.heightMm);
                      setFont(item.font);
                      setCopies(item.copies);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
                  >
                    Open
                  </button>
                  {onDeleteCustomPrint && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomPrint(item.id)}
                      className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 cursor-pointer"
                      title="Delete set"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="no-print xl:col-span-5 rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4 text-xs">
            <h2 className="text-sm font-bold capitalize">{activeTool.replace("-", " ")} Setup</h2>

            {activeTool === "numbers" && (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[var(--muted)] mb-1">From</label>
                  <input
                    type="number"
                    min={0}
                    max={5000}
                    value={rangeStart}
                    onChange={(e) => setRangeStart(Number(e.target.value) || 0)}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">To</label>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    value={rangeEnd}
                    onChange={(e) => setRangeEnd(Number(e.target.value) || 10)}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">Format</label>
                  <select
                    value={numStyle}
                    onChange={(e) => setNumStyle(e.target.value as typeof numStyle)}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  >
                    <option value="digits">Digits</option>
                    <option value="en">English words</option>
                    <option value="si">Sinhala words</option>
                  </select>
                </div>
              </div>
            )}

            {(activeTool === "shapes" || activeTool === "bulk") && (
              <div>
                <label className="block text-[var(--muted)] mb-1">Labels (comma separated)</label>
                <textarea
                  rows={3}
                  value={customWords}
                  onChange={(e) => setCustomWords(e.target.value)}
                  className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-2.5"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[var(--muted)] mb-1">Font</label>
                <select
                  value={font}
                  onChange={(e) => setFont(e.target.value)}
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
                <label className="block text-[var(--muted)] mb-1">Shape</label>
                <select
                  value={shape}
                  onChange={(e) => setShape(e.target.value as CustomPrintDesign["shape"])}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  <option value="circle">Circle</option>
                  <option value="square">Square</option>
                  <option value="rounded">Rounded</option>
                  <option value="rectangle">Rectangle</option>
                  <option value="star">Star</option>
                  <option value="heart">Heart</option>
                </select>
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Width (mm)</label>
                <input
                  type="number"
                  min={12}
                  max={100}
                  value={widthMm}
                  onChange={(e) => setWidthMm(Number(e.target.value) || 25)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Height (mm)</label>
                <input
                  type="number"
                  min={12}
                  max={100}
                  value={heightMm}
                  onChange={(e) => setHeightMm(Number(e.target.value) || 25)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Palette</label>
                <select
                  value={paletteName}
                  onChange={(e) => setPaletteName(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  {Object.keys(PALETTES).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Copies per sticker</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={copies}
                  onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() =>
                  onSaveCustomPrint({
                    id: `cp-${Date.now()}`,
                    tool: activeTool,
                    title: `${activeTool} (${generatedItems.length} items)`,
                    items: generatedItems.map((g) => ({ label: g.label, color: g.color, bg: g.bg })),
                    shape,
                    widthMm,
                    heightMm,
                    font,
                    copies,
                    updatedAt: Date.now(),
                  })
                }
                className="flex-1 py-2.5 rounded-xl bg-[var(--brand)] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownloadPng}
                className="px-3 py-2.5 rounded-xl border border-[var(--line-blue)] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" /> PNG
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownloadPdf}
                className="px-3 py-2.5 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" /> {exporting ? "..." : "PDF"}
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={handlePrint}
                className="flex-1 py-2.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Printer className="w-3.5 h-3.5" /> Print A4
              </button>
            </div>
          </div>

          {/* Live A4 Sheet */}
          <div className="xl:col-span-7">
            <div className="print-only-sheet rounded-2xl bg-white text-slate-900 border border-slate-300 p-6 shadow-md">
              <div className="no-print flex justify-between items-center mb-3 text-xs text-slate-500">
                <span>
                  {generatedItems.length * copies} stickers · {widthMm} × {heightMm} mm each
                </span>
                <span>100% True-size A4 ready</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {generatedItems.flatMap((it, idx) =>
                  Array.from({ length: copies }, (_, cIdx) => (
                    <div
                      key={`${idx}-${cIdx}`}
                      className="flex items-center justify-center border-2 font-extrabold text-center p-1 overflow-hidden"
                      style={{
                        width: `${widthMm * 2.8}px`,
                        height: `${heightMm * 2.8}px`,
                        borderColor: it.color,
                        backgroundColor: it.bg,
                        color: it.color,
                        fontFamily: `"${font}", "Noto Sans Sinhala", sans-serif`,
                        borderRadius: shape === "circle" ? "9999px" : shape === "rounded" ? "12px" : "2px",
                      }}
                    >
                      {"src" in it && it.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={it.src as string} alt={it.label} className="w-3/4 h-3/4 object-contain" />
                      ) : (
                        <span
                          className="leading-none font-extrabold break-words px-0.5"
                          style={{
                            fontSize: `${Math.max(11, Math.round(getProportionalFontPx(it.label, widthMm * 2.8, heightMm * 2.8)))}px`,
                          }}
                        >
                          {it.label}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
