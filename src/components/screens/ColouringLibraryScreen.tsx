"use client";

import React, { useCallback, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { downloadCanvasPng, printCanvasOnA4 } from "@/lib/canvasHelpers";
import {
  ENV_GRADES,
  ENVIRONMENT_SHEETS,
  EnvironmentSheetDef,
} from "@/lib/environmentSheetsData";
import { Download, Eye, Image as ImageIcon, Palette, Printer, Search, Upload, X } from "lucide-react";

interface ColouringLibraryScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

interface LineArtSheet {
  id: string;
  title: string;
  titleSi: string;
  lesson: string;
  svgDataUrl: string;
}

function makeLineArtSvg(body: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220" fill="none" stroke="#111827" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect width="300" height="220" fill="#ffffff"/>${body}</svg>`
  )}`;
}

const LINE_ART_SHEETS: LineArtSheet[] = [
  { id: "la-house", lesson: "Our home", title: "Village House & Garden", titleSi: "අපේ නිවස", svgDataUrl: makeLineArtSvg(`<path d="M55 110 L150 40 L245 110 Z"/><rect x="75" y="110" width="150" height="85"/><rect x="130" y="140" width="40" height="55"/><rect x="92" y="132" width="26" height="24"/><rect x="182" y="132" width="26" height="24"/><circle cx="245" cy="48" r="20"/>`) },
  { id: "la-bag", lesson: "School", title: "School Bag & Books", titleSi: "පාසල් බෑගය", svgDataUrl: makeLineArtSvg(`<rect x="85" y="65" width="130" height="125" rx="22"/><path d="M120 65 V45 C120 32 180 32 180 45 V65"/><rect x="108" y="115" width="84" height="50" rx="8"/><path d="M85 95 H215"/>`) },
  { id: "la-butterfly", lesson: "Animals", title: "Garden Butterfly", titleSi: "සමනලයා", svgDataUrl: makeLineArtSvg(`<ellipse cx="150" cy="115" rx="10" ry="52"/><circle cx="150" cy="54" r="11"/><path d="M144 45 L130 24 M156 45 L170 24"/><path d="M140 85 C85 40 48 88 92 120 C58 145 96 188 140 140"/><path d="M160 85 C215 40 252 88 208 120 C242 145 204 188 160 140"/><circle cx="102" cy="92" r="12"/><circle cx="198" cy="92" r="12"/>`) },
  { id: "la-flower", lesson: "Plants", title: "Blooming Flower Pot", titleSi: "මල් පෝච්චිය", svgDataUrl: makeLineArtSvg(`<polygon points="105,135 195,135 180,195 120,195"/><path d="M150 135 V78"/><circle cx="150" cy="64" r="14"/><circle cx="150" cy="36" r="14"/><circle cx="176" cy="56" r="14"/><circle cx="166" cy="84" r="14"/><circle cx="134" cy="84" r="14"/><circle cx="124" cy="56" r="14"/><path d="M150 118 Q182 106 186 122 Q165 130 150 118"/>`) },
  { id: "la-boat", lesson: "Water", title: "Paper Boat on Waves", titleSi: "කඩදාසි බෝට්ටුව", svgDataUrl: makeLineArtSvg(`<polygon points="60,125 240,125 210,168 90,168"/><polygon points="150,42 150,125 88,125"/><polygon points="150,55 212,125 150,125"/><path d="M30 185 Q65 170 100 185 T170 185 T240 185 T280 185"/>`) },
  { id: "la-bus", lesson: "Transport", title: "School Bus", titleSi: "පාසල් බස් රථය", svgDataUrl: makeLineArtSvg(`<rect x="40" y="65" width="220" height="95" rx="16"/><rect x="60" y="82" width="40" height="32" rx="4"/><rect x="112" y="82" width="40" height="32" rx="4"/><rect x="164" y="82" width="40" height="32" rx="4"/><rect x="216" y="82" width="32" height="44" rx="4"/><circle cx="90" cy="164" r="20"/><circle cx="210" cy="164" r="20"/>`) },
  { id: "la-fruit", lesson: "Food", title: "Fresh Fruit Basket", titleSi: "පළතුරු කූඩය", svgDataUrl: makeLineArtSvg(`<path d="M65 115 H235 L212 182 H88 Z"/><path d="M90 115 C90 55 210 55 210 115"/><circle cx="120" cy="100" r="22"/><circle cx="165" cy="96" r="24"/><circle cx="195" cy="104" r="18"/>`) },
  { id: "la-rainbow", lesson: "Sky", title: "Sun, Clouds & Rainbow", titleSi: "හිරු සහ දේදුන්න", svgDataUrl: makeLineArtSvg(`<path d="M55 165 A95 95 0 0 1 245 165"/><path d="M78 165 A72 72 0 0 1 222 165"/><circle cx="235" cy="54" r="22"/><path d="M50 165 C35 165 30 142 50 138 C55 120 85 122 92 138 C110 140 110 165 92 165 Z"/>`) },
];

export function ColouringLibraryScreen({
  isTrial,
  onRequestUpgrade,
}: ColouringLibraryScreenProps) {
  const [tab, setTab] = useState<"env" | "line-art" | "converter">("env");
  const [gradeFilter, setGradeFilter] = useState<string>("All sheets");
  const [query, setQuery] = useState("");
  const [bwMode, setBwMode] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showCutGuides, setShowCutGuides] = useState(true);

  const [previewEnv, setPreviewEnv] = useState<EnvironmentSheetDef | null>(null);
  const [previewLine, setPreviewLine] = useState<LineArtSheet | null>(null);
  const [customSourceUrl, setCustomSourceUrl] = useState("");
  const [customOutlineUrl, setCustomOutlineUrl] = useState("");
  const [edgeThreshold, setEdgeThreshold] = useState(38);

  const filteredEnvSheets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENVIRONMENT_SHEETS.filter((s) => {
      if (gradeFilter !== "All sheets" && s.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        s.titleEn.toLowerCase().includes(q) ||
        s.titleSi.includes(query) ||
        s.lessonEn.toLowerCase().includes(q) ||
        s.lessonSi.includes(query) ||
        s.items.some((it) => it.labelEn.toLowerCase().includes(q) || it.labelSi.includes(query))
      );
    });
  }, [gradeFilter, query]);

  const renderEnvSheetCanvas = useCallback(
    async (sheet: EnvironmentSheetDef): Promise<HTMLCanvasElement> => {
      if (typeof document !== "undefined" && "fonts" in document) {
        try {
          await document.fonts.load('700 28px "Noto Sans Sinhala"');
          await document.fonts.ready;
        } catch {
          // safe fallback
        }
      }
      const wPx = 1240;
      const hPx = 1754;
      const c = document.createElement("canvas");
      c.width = wPx;
      c.height = hPx;
      const ctx = c.getContext("2d");
      if (!ctx) return c;

      const fontStack = '"Noto Sans Sinhala", "Inter", Arial, sans-serif';
      const pad = 64;
      const accent = bwMode ? "#0f172a" : sheet.accent;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, wPx, hPx);

      // Header Band
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(pad, pad, wPx - pad * 2, 138);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = `700 20px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(`${sheet.grade}  ·  ${sheet.lessonSi} (${sheet.lessonEn})`, wPx / 2, pad + 20, wPx - pad * 2 - 40);
      ctx.font = `800 36px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(`${sheet.titleSi} — ${sheet.titleEn}`, wPx / 2, pad + 56, wPx - pad * 2 - 40);
      ctx.font = `500 18px ${fontStack}`;
      ctx.fillStyle = "#475569";
      ctx.fillText("Name: ___________________________   Grade / Date: _______________", wPx / 2, pad + 106);

      // Cutout Collage Grid
      const cols = sheet.cols || 3;
      const rows = Math.ceil(sheet.items.length / cols);
      const startY = pad + 178;
      const availW = wPx - pad * 2;
      const availH = hPx - startY - pad - 44;
      const gap = 22;
      const cellW = (availW - gap * (cols - 1)) / cols;
      const cellH = Math.min(360, (availH - gap * (rows - 1)) / rows);
      const totalGridH = rows * cellH + (rows - 1) * gap;
      const gridTop = startY + (availH - totalGridH) / 2;

      sheet.items.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = pad + col * (cellW + gap);
        const y = gridTop + row * (cellH + gap);

        ctx.save();
        ctx.fillStyle = bwMode ? "#ffffff" : "#f8fafc";
        ctx.strokeStyle = showCutGuides ? "#64748b" : accent;
        ctx.lineWidth = showCutGuides ? 3 : 3.5;
        if (showCutGuides) ctx.setLineDash([12, 9]);
        ctx.beginPath();
        ctx.roundRect(x, y, cellW, cellH, 18);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        const emojiPx = Math.min(cellW * 0.48, cellH * (showLabels ? 0.5 : 0.65));
        ctx.save();
        if (bwMode) ctx.filter = "grayscale(100%) contrast(1.25)";
        ctx.font = `${Math.round(emojiPx)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.emoji, x + cellW / 2, y + cellH * (showLabels ? 0.41 : 0.5));
        ctx.restore();

        if (showLabels) {
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.font = `700 22px ${fontStack}`;
          ctx.fillStyle = "#0f172a";
          ctx.fillText(item.labelSi, x + cellW / 2, y + cellH * 0.72, cellW - 22);
          ctx.font = `600 17px ${fontStack}`;
          ctx.fillStyle = "#475569";
          ctx.fillText(item.labelEn, x + cellW / 2, y + cellH * 0.84, cellW - 22);
        }
        ctx.restore();
      });

      ctx.font = `500 16px ${fontStack}`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.fillText("Cut along dashed lines to paste in your Environment book  ·  A4 Print Ready", wPx / 2, hPx - 34);
      return c;
    },
    [bwMode, showLabels, showCutGuides]
  );

  const exportEnvPdf = async (sheet: EnvironmentSheetDef) => {
    if (isTrial) {
      onRequestUpgrade("Saving Environment Picture Sheet PDF requires Full Access");
      return;
    }
    const c = await renderEnvSheetCanvas(sheet);
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
    pdf.save(`${sheet.id}.pdf`);
  };

  const exportEnvPng = async (sheet: EnvironmentSheetDef) => {
    if (isTrial) {
      onRequestUpgrade("Saving Environment Picture Sheet PNG requires Full Access");
      return;
    }
    const c = await renderEnvSheetCanvas(sheet);
    downloadCanvasPng(c, sheet.id);
  };

  const printEnvSheet = async (sheet: EnvironmentSheetDef) => {
    if (isTrial) {
      onRequestUpgrade("Printing Environment Picture Sheet requires Full Access");
      return;
    }
    const c = await renderEnvSheetCanvas(sheet);
    printCanvasOnA4(c, "portrait");
  };

  const convertToLineArt = (src: string, thresh: number) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(60, Math.round(img.width * scale));
      const h = Math.max(60, Math.round(img.height * scale));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const srcData = ctx.getImageData(0, 0, w, h).data;
      const gray = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        gray[i] = 0.299 * srcData[i * 4] + 0.587 * srcData[i * 4 + 1] + 0.114 * srcData[i * 4 + 2];
      }
      const out = ctx.createImageData(w, h);
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          const gx =
            -gray[(y - 1) * w + (x - 1)] + gray[(y - 1) * w + (x + 1)] -
            2 * gray[y * w + (x - 1)] + 2 * gray[y * w + (x + 1)] -
            gray[(y + 1) * w + (x - 1)] + gray[(y + 1) * w + (x + 1)];
          const gy =
            -gray[(y - 1) * w + (x - 1)] - 2 * gray[(y - 1) * w + x] - gray[(y - 1) * w + (x + 1)] +
            gray[(y + 1) * w + (x - 1)] + 2 * gray[(y + 1) * w + x] + gray[(y + 1) * w + (x + 1)];
          const v = Math.sqrt(gx * gx + gy * gy) > thresh ? 22 : 255;
          const o = idx * 4;
          out.data[o] = v;
          out.data[o + 1] = v;
          out.data[o + 2] = v;
          out.data[o + 3] = 255;
        }
      }
      ctx.putImageData(out, 0, 0);
      setCustomOutlineUrl(c.toDataURL("image/png"));
    };
    img.src = src;
  };

  const renderAndPrintImage = (imgUrl: string, title: string, downloadPdf = false) => {
    if (isTrial) {
      onRequestUpgrade("Exporting colouring sheets requires Full Access");
      return;
    }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 1240;
      c.height = 1754;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.font = '700 32px "Noto Sans Sinhala", "Inter", Arial, sans-serif';
      ctx.fillText(title, c.width / 2, 90);
      ctx.font = '500 20px "Inter", Arial, sans-serif';
      ctx.fillStyle = "#475569";
      ctx.fillText("Name: ___________________________   Grade / Date: _______________", c.width / 2, 148);
      const maxW = 1080;
      const maxH = 1420;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      let dw = maxW;
      let dh = dw / aspect;
      if (dh > maxH) {
        dh = maxH;
        dw = dh * aspect;
      }
      ctx.drawImage(img, (c.width - dw) / 2, 200, dw, dh);
      if (downloadPdf) {
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
        pdf.save(`${title.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`);
      } else {
        printCanvasOnA4(c, "portrait");
      }
    };
    img.src = imgUrl;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            පරිසරය පින්තූර පත්‍ර · GRADE 1–4 &amp; COLOURING
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">වර්ණ පින්තූර පුස්තකාලය · Picture Library</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {ENVIRONMENT_SHEETS.length} unique Sri Lankan Environment cutout sheets + line-art colouring pages + Photo → Outline converter
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-bold">
          {(
            [
              ["env", `Environment Sheets (${ENVIRONMENT_SHEETS.length})`, ImageIcon],
              ["line-art", `Line-Art Colouring (${LINE_ART_SHEETS.length})`, Palette],
              ["converter", "Photo → Outline", Upload],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl cursor-pointer ${
                tab === id
                  ? "bg-[var(--primary-blue)] text-white"
                  : "bg-[var(--surface-input)] border border-[var(--line-blue)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Sri Lankan Environment Picture Cutout Sheets */}
      {tab === "env" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search lesson or topic (සතුන්, පලතුරු, School, Water)..."
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-9 pr-3 text-xs outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="checkbox" checked={bwMode} onChange={(e) => setBwMode(e.target.checked)} />
                  B&amp;W Colouring mode
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} />
                  Show Sinhala/EN labels
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="checkbox" checked={showCutGuides} onChange={(e) => setShowCutGuides(e.target.checked)} />
                  Dashed cut lines
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["All sheets", ...ENV_GRADES].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                    gradeFilter === g
                      ? "bg-[var(--primary-blue)] text-white"
                      : "bg-[var(--surface-input)] text-[var(--muted)]"
                  }`}
                >
                  {g} (
                  {g === "All sheets"
                    ? ENVIRONMENT_SHEETS.length
                    : ENVIRONMENT_SHEETS.filter((s) => s.grade === g).length}
                  )
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEnvSheets.map((sheet) => (
              <div
                key={sheet.id}
                className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-col gap-3"
              >
                <div
                  className={`rounded-xl border bg-white p-2.5 grid grid-cols-3 gap-1.5 ${
                    showCutGuides ? "border-dashed border-slate-400" : "border-slate-200"
                  }`}
                >
                  {sheet.items.slice(0, 6).map((it, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg bg-slate-50 border border-slate-200/80 py-2 text-center"
                    >
                      <span
                        className={`text-2xl leading-none block ${bwMode ? "grayscale contrast-125" : ""}`}
                      >
                        {it.emoji}
                      </span>
                      {showLabels && (
                        <span className="block text-[9px] font-bold text-slate-700 truncate px-1 mt-0.5">
                          {it.labelSi}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex-1">
                  <span
                    className="inline-block px-2 py-0.5 rounded text-[10px] font-bold text-white"
                    style={{ backgroundColor: sheet.accent }}
                  >
                    {sheet.grade} · {sheet.lessonSi}
                  </span>
                  <h3 className="text-sm font-extrabold mt-1">{sheet.titleSi}</h3>
                  <p className="text-[11px] text-[var(--muted)]">
                    {sheet.titleEn} · {sheet.items.length} pictures
                  </p>
                </div>

                <div className="flex gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewEnv(sheet)}
                    className="flex-1 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => exportEnvPdf(sheet)}
                    className="px-2.5 py-1.5 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] font-bold cursor-pointer"
                    title="Download A4 PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => printEnvSheet(sheet)}
                    className="flex-1 py-1.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Classic Black & White Line-Art Colouring Pages */}
      {tab === "line-art" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LINE_ART_SHEETS.map((sheet) => (
            <div
              key={sheet.id}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3"
            >
              <div className="bg-white rounded-xl border border-slate-200 p-2 h-36 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sheet.svgDataUrl} alt={sheet.title} className="max-h-full max-w-full object-contain" />
              </div>
              <div>
                <span className="inline-block px-2 py-0.5 rounded bg-[var(--brand-soft)] text-[var(--brand-dark)] text-[10px] font-bold">
                  {sheet.lesson}
                </span>
                <p className="text-xs font-bold mt-1">{sheet.title}</p>
                <p className="text-[11px] text-[var(--muted)]">{sheet.titleSi}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewLine(sheet)}
                  className="flex-1 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
                <button
                  type="button"
                  onClick={() => renderAndPrintImage(sheet.svgDataUrl, sheet.title, false)}
                  className="flex-1 py-1.5 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: On-Device Photo -> Colouring Outline Converter */}
      {tab === "converter" && (
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold">Photo → Colouring Page Outline Converter</h2>
              <p className="text-xs text-[var(--muted)]">
                Upload any cartoon, animal, or photo — converts cleanly on-device into printable black-and-white line art.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Upload photo
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const url = String(reader.result || "");
                    setCustomSourceUrl(url);
                    convertToLineArt(url, edgeThreshold);
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>

          {customSourceUrl ? (
            <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-4 items-center">
              <div className="grid grid-cols-2 gap-3 bg-white rounded-xl p-3 border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={customSourceUrl} alt="Original" className="max-h-64 mx-auto object-contain rounded" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {customOutlineUrl && <img src={customOutlineUrl} alt="Outline" className="max-h-64 mx-auto object-contain rounded border border-slate-100" />}
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold">Line detail threshold</span>
                    <span className="font-mono">{edgeThreshold}</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={95}
                    value={edgeThreshold}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setEdgeThreshold(v);
                      convertToLineArt(customSourceUrl, v);
                    }}
                    className="w-full accent-[var(--primary-blue)]"
                  />
                </div>
                {customOutlineUrl && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => renderAndPrintImage(customOutlineUrl, "custom-colouring-page", true)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Save A4 PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => renderAndPrintImage(customOutlineUrl, "custom-colouring-page", false)}
                      className="w-full py-2.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print A4 Sheet
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-12 rounded-xl border border-dashed border-[var(--line-blue)] text-center text-xs text-[var(--muted)]">
              Click &ldquo;Upload photo&rdquo; above to turn any picture into a printable colouring page.
            </div>
          )}
        </div>
      )}

      {/* Environment Sheet Preview Modal */}
      {previewEnv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white text-slate-900 p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setPreviewEnv(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="border-b pb-3 mb-4">
              <p className="text-xs font-bold uppercase" style={{ color: previewEnv.accent }}>
                {previewEnv.grade} · {previewEnv.lessonSi} ({previewEnv.lessonEn})
              </p>
              <h3 className="text-lg font-extrabold">
                {previewEnv.titleSi} — {previewEnv.titleEn}
              </h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-2">
              {previewEnv.items.map((it, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl bg-slate-50 border p-4 text-center ${
                    showCutGuides ? "border-dashed border-slate-400" : "border-slate-200"
                  }`}
                >
                  <span className={`text-5xl block ${bwMode ? "grayscale contrast-125" : ""}`}>{it.emoji}</span>
                  {showLabels && (
                    <>
                      <p className="text-xs font-bold mt-2">{it.labelSi}</p>
                      <p className="text-[11px] text-slate-500">{it.labelEn}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-end gap-2 mt-5 pt-3 border-t">
              <button
                type="button"
                onClick={() => exportEnvPng(previewEnv)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> PNG
              </button>
              <button
                type="button"
                onClick={() => exportEnvPdf(previewEnv)}
                className="px-4 py-2 rounded-xl border border-blue-600 text-blue-600 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Save A4 PDF
              </button>
              <button
                type="button"
                onClick={() => printEnvSheet(previewEnv)}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print A4 Sheet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Line-Art Preview Modal */}
      {previewLine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white text-slate-900 p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setPreviewLine(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="border-b pb-3 mb-4">
              <p className="text-xs font-bold uppercase text-emerald-700">{previewLine.lesson}</p>
              <h3 className="text-lg font-extrabold">
                {previewLine.title} ({previewLine.titleSi})
              </h3>
            </div>
            <div className="flex justify-center py-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewLine.svgDataUrl} alt={previewLine.title} className="w-full max-h-[420px] object-contain" />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => renderAndPrintImage(previewLine.svgDataUrl, previewLine.title, true)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Save A4 PDF
              </button>
              <button
                type="button"
                onClick={() => renderAndPrintImage(previewLine.svgDataUrl, previewLine.title, false)}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print A4 Sheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
