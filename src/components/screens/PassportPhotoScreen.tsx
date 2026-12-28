"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { downloadCanvasPng } from "@/lib/canvasHelpers";
import { Camera, Download, Printer, Scissors, Upload } from "lucide-react";

interface PassportPhotoScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

const PHOTO_PRESETS = [
  { id: "sl-passport", label: "SL Passport / Visa", wMm: 35, hMm: 45, note: "Sri Lanka / UK / EU standard" },
  { id: "nic-dl", label: "NIC / Driving License", wMm: 35, hMm: 45, note: "DRP & DMT Sri Lanka" },
  { id: "us-visa", label: "US / India Visa (2×2\")", wMm: 50.8, hMm: 50.8, note: "Square 51 × 51 mm" },
  { id: "stamp", label: "Stamp Size", wMm: 20, hMm: 25, note: "Forms & School cards" },
  { id: "school-id", label: "School / Office ID", wMm: 25, hMm: 32, note: "Compact badge portrait" },
] as const;

const SHEET_SIZES = [
  { id: "4x6", label: "4×6\" Photo Paper", wMm: 101.6, hMm: 152.4, orient: "landscape" as const },
  { id: "5x7", label: "5×7\" Photo Paper", wMm: 127, hMm: 177.8, orient: "landscape" as const },
  { id: "a4", label: "A4 Sheet", wMm: 210, hMm: 297, orient: "portrait" as const },
] as const;

const DEMO_PHOTOS = [
  { id: "male", label: "Demo Male", src: "/art/cv-sample-male.jpg" },
  { id: "female", label: "Demo Female", src: "/art/cv-sample-female.jpg" },
];

export function PassportPhotoScreen({ isTrial, onRequestUpgrade }: PassportPhotoScreenProps) {
  const [photoSrc, setPhotoSrc] = useState<string>("/art/cv-sample-male.jpg");
  const [presetId, setPresetId] = useState<string>("sl-passport");
  const [sheetId, setSheetId] = useState<string>("4x6");
  const [zoom, setZoom] = useState<number>(1.08);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [brightness, setBrightness] = useState<number>(102);
  const [contrast, setContrast] = useState<number>(104);
  const [gapMm, setGapMm] = useState<number>(2);
  const [showCutMarks, setShowCutMarks] = useState<boolean>(true);
  const [copyMode, setCopyMode] = useState<string>("auto");
  const [exporting, setExporting] = useState(false);

  const previewRef = useRef<HTMLCanvasElement>(null);

  const preset = useMemo(
    () => PHOTO_PRESETS.find((p) => p.id === presetId) || PHOTO_PRESETS[0],
    [presetId]
  );
  const sheet = useMemo(
    () => SHEET_SIZES.find((s) => s.id === sheetId) || SHEET_SIZES[0],
    [sheetId]
  );

  const sheetW = sheet.orient === "landscape" ? Math.max(sheet.wMm, sheet.hMm) : sheet.wMm;
  const sheetH = sheet.orient === "landscape" ? Math.min(sheet.wMm, sheet.hMm) : sheet.hMm;
  const marginMm = sheet.id === "a4" ? 8 : 2.5;

  const layoutMetrics = useMemo(() => {
    const cols = Math.max(1, Math.floor((sheetW - marginMm * 2 + gapMm) / (preset.wMm + gapMm)));
    const rows = Math.max(1, Math.floor((sheetH - marginMm * 2 + gapMm) / (preset.hMm + gapMm)));
    const maxSlots = cols * rows;
    const requested = copyMode === "auto" ? maxSlots : Math.min(maxSlots, Number(copyMode) || maxSlots);
    return { cols, rows, maxSlots, count: requested };
  }, [sheetW, sheetH, marginMm, gapMm, preset.wMm, preset.hMm, copyMode]);

  const drawSheet = async (dpi: number): Promise<HTMLCanvasElement | null> => {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      if (!photoSrc) return resolve(null);
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.onload = () => resolve(i);
      i.onerror = () => resolve(null);
      i.src = photoSrc;
    });

    const pxPerMm = dpi / 25.4;
    const c = document.createElement("canvas");
    c.width = Math.round(sheetW * pxPerMm);
    c.height = Math.round(sheetH * pxPerMm);
    const ctx = c.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);

    const cellW = preset.wMm * pxPerMm;
    const cellH = preset.hMm * pxPerMm;
    const gap = gapMm * pxPerMm;
    const { cols, rows, count } = layoutMetrics;

    const totalGridW = cols * cellW + (cols - 1) * gap;
    const usedRows = Math.ceil(count / cols);
    const totalGridH = Math.min(rows, usedRows) * cellH + Math.max(0, Math.min(rows, usedRows) - 1) * gap;
    const startX = (c.width - totalGridW) / 2;
    const startY = (c.height - totalGridH) / 2;

    for (let idx = 0; idx < count; idx++) {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cellW + gap);
      const y = startY + row * (cellH + gap);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, cellW, cellH);
      ctx.clip();

      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(x, y, cellW, cellH);

      if (img) {
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
        const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        let dw = cellW;
        let dh = cellH;
        if (aspect > cellW / cellH) dw = cellH * aspect;
        else dh = cellW / aspect;
        dw *= zoom;
        dh *= zoom;
        const rawDx = x + (cellW - dw) / 2 + (offsetX / 100) * cellW;
        const rawDy = y + (cellH - dh) / 2 + (offsetY / 100) * cellH;
        // Clamp image strictly to fill 100% of frame edge-to-edge (no blank gap at borders)
        const dx = Math.min(x, Math.max(x + cellW - dw, rawDx));
        const dy = Math.min(y, Math.max(y + cellH - dh, rawDy));
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.filter = "none";
      }
      ctx.restore();

      // Subtle print border & scissor guides
      ctx.save();
      ctx.strokeStyle = showCutMarks ? "#64748b" : "#cbd5e1";
      ctx.lineWidth = Math.max(1, pxPerMm * 0.16);
      if (showCutMarks) ctx.setLineDash([pxPerMm * 1.6, pxPerMm * 1.1]);
      ctx.strokeRect(x, y, cellW, cellH);
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Tiny subtle header label on A4 sheet only
    if (sheet.id === "a4") {
      ctx.font = `600 ${Math.round(pxPerMm * 2.8)}px "Inter", Arial, sans-serif`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.fillText(
        `${preset.label} (${preset.wMm} × ${preset.hMm} mm) · Print at 100% / Actual Size`,
        c.width / 2,
        Math.max(pxPerMm * 5, startY - pxPerMm * 3)
      );
    }

    return c;
  };

  useEffect(() => {
    let cancelled = false;
    drawSheet(120).then((c) => {
      if (cancelled || !c || !previewRef.current) return;
      const dst = previewRef.current;
      dst.width = c.width;
      dst.height = c.height;
      const ctx = dst.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, dst.width, dst.height);
        ctx.drawImage(c, 0, 0);
      }
    });
    return () => {
      cancelled = true;
    };
  });

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoSrc(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleExportPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Exporting Passport Photo Sheet PDF requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const c = await drawSheet(300);
      if (!c) return;
      const pdf = new jsPDF({
        orientation: sheet.orient,
        unit: "mm",
        format: [sheetW, sheetH],
      });
      pdf.addImage(c.toDataURL("image/jpeg", 0.96), "JPEG", 0, 0, sheetW, sheetH, undefined, "FAST");
      pdf.save(`passport-photos-${preset.id}-${sheet.id}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  const handleExportPng = async () => {
    if (isTrial) {
      onRequestUpgrade("Exporting Passport Photo Sheet PNG requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const c = await drawSheet(300);
      if (c) downloadCanvasPng(c, `passport-photos-${preset.id}-${sheet.id}`);
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = async () => {
    if (isTrial) {
      onRequestUpgrade("Printing Passport Photo Sheet requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const c = await drawSheet(300);
      if (!c) return;
      const win = window.open("", "_blank", "width=1000,height=720");
      if (!win) return;
      win.document.write(`
        <!doctype html><html><head><title>Print Passport Photos</title>
        <style>
          @page { size: ${sheetW}mm ${sheetH}mm; margin: 0; }
          html, body { margin: 0; padding: 0; width: ${sheetW}mm; height: ${sheetH}mm; }
          img { width: ${sheetW}mm; height: ${sheetH}mm; display: block; }
        </style></head>
        <body><img src="${c.toDataURL("image/png")}" onload="setTimeout(function(){window.print();},200);" /></body></html>
      `);
      win.document.close();
    } finally {
      setExporting(false);
    }
  };

  const isDemo = photoSrc.startsWith("/art/cv-sample-");

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            300 DPI · EXACT MILLIMETRE CUTTING GUIDES
          </p>
          <h1 className="text-xl font-extrabold mt-0.5 flex items-center gap-2">
            <Camera className="w-5 h-5 text-[var(--primary-blue)]" /> Passport &amp; ID Photo Sheet Maker
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Upload 1 portrait → auto-pack SL Passport, NIC, Visa, or Stamp photos onto 4×6&quot;, 5×7&quot;, or A4 sheets.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> PNG
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting..." : "300 DPI PDF"}
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handlePrint}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" /> Print Exact Size
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-5 rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4 text-xs">
          <div className="space-y-2">
            <p className="font-bold">1. Upload Customer Portrait</p>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload Photo
                <input type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
              </label>
              {DEMO_PHOTOS.map((dp) => (
                <button
                  key={dp.id}
                  type="button"
                  onClick={() => setPhotoSrc(dp.src)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={dp.src} alt="" className="w-5 h-5 rounded-full object-cover object-top" />
                  {dp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[var(--line-blue)] pt-3">
            <div>
              <label className="block font-bold mb-1">Photo Size Preset</label>
              <select
                value={presetId}
                onChange={(e) => setPresetId(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
              >
                {PHOTO_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} ({p.wMm}×{p.hMm}mm)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1">Paper Sheet Size</label>
              <select
                value={sheetId}
                onChange={(e) => setSheetId(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
              >
                {SHEET_SIZES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1">Photos on Sheet ({layoutMetrics.count} / {layoutMetrics.maxSlots} max)</label>
              <select
                value={copyMode}
                onChange={(e) => setCopyMode(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
              >
                <option value="auto">Auto-fill ({layoutMetrics.maxSlots} photos)</option>
                <option value="4">4 Photos</option>
                <option value="6">6 Photos</option>
                <option value="8">8 Photos</option>
                <option value="12">12 Photos</option>
                <option value="16">16 Photos</option>
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1">Cut Gap ({gapMm} mm)</label>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={gapMm}
                onChange={(e) => setGapMm(Number(e.target.value))}
                className="w-full mt-2"
              />
            </div>
          </div>

          <div className="border-t border-[var(--line-blue)] pt-3 space-y-2.5">
            <p className="font-bold">2. Framing &amp; Lighting</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[var(--muted)] mb-1">Zoom ({zoom.toFixed(2)}×)</label>
                <input type="range" min={1} max={2.4} step={0.04} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Vertical Pan ({offsetY}%)</label>
                <input type="range" min={-35} max={35} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Horizontal Pan ({offsetX}%)</label>
                <input type="range" min={-35} max={35} value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Brightness ({brightness}%)</label>
                <input type="range" min={80} max={130} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Contrast ({contrast}%)</label>
                <input type="range" min={80} max={130} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full" />
              </div>
              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer self-center">
                <input type="checkbox" checked={showCutMarks} onChange={(e) => setShowCutMarks(e.target.checked)} />
                <Scissors className="w-3.5 h-3.5" /> Dashed cut guides
              </label>
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 rounded-2xl bg-slate-200/70 dark:bg-slate-900/60 border border-[var(--line-blue)] p-4 flex flex-col items-center">
          <canvas
            ref={previewRef}
            className="w-full max-w-[620px] h-auto rounded-lg shadow-xl bg-white"
            style={{ aspectRatio: `${sheetW} / ${sheetH}` }}
          />
          {isDemo && (
            <p className="mt-2.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200 text-[11px] font-semibold">
              Demo portrait shown — upload the customer&apos;s photo before printing!
            </p>
          )}
          <p className="text-[11px] text-[var(--muted)] mt-2 text-center">
            {sheet.label} ({sheetW.toFixed(1)} × {sheetH.toFixed(1)} mm) · {layoutMetrics.count} × {preset.label} ({preset.wMm} × {preset.hMm} mm)
          </p>
        </div>
      </div>
    </div>
  );
}
