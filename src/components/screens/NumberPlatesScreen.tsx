"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  PLATE_AND_CERT_FONTS,
  downloadCanvasOnA4Pdf,
  downloadCanvasPng,
  drawFittedTextLine,
  drawNationalEmblem,
  getNationalEmblemImage,
  printCanvasOnA4,
} from "@/lib/canvasHelpers";
import {
  NUMBER_PLATE_PRESETS,
  PLATE_DEFAULTS,
  NumberPlatePreset,
  createDefaultPlateLines,
} from "@/lib/numberPlatesData";
import { idbDelete, idbGetAll, idbPut } from "@/lib/storage";
import { AppLanguage, CanvasTextLine, NumberPlateDraft } from "@/lib/types";
import {
  Download,
  FileDown,
  FolderOpen,
  ImagePlus,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";

interface NumberPlatesScreenProps {
  language: AppLanguage;
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

const DEFAULT_PRESET = NUMBER_PLATE_PRESETS[0];

function renderPlateToCanvas(
  canvas: HTMLCanvasElement,
  state: {
    vehicleType: "car" | "motorbike";
    presetId: string;
    widthMm: number;
    heightMm: number;
    bgColor: string;
    frameColor: string;
    accentColor: string;
    borderThickness: number;
    showEmblem: boolean;
    logoImg: HTMLImageElement | null;
    logoSize: number;
    logoX: number;
    logoY: number;
    lines: CanvasTextLine[];
    selectedLineId?: string | null;
  },
  onAsyncLoad?: () => void,
  scale = 4
) {
  const w = Math.max(200, Math.round(state.widthMm * scale));
  const h = Math.max(120, Math.round(state.heightMm * scale));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);

  const radius = Math.min(w, h) * 0.08;
  const borderPx = (state.borderThickness / 100) * Math.min(w, h) * 0.35;

  // Rounded background plate
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(borderPx / 2, borderPx / 2, w - borderPx, h - borderPx, radius);
  ctx.fillStyle = state.bgColor;
  ctx.fill();

  if (borderPx > 0) {
    ctx.strokeStyle = state.frameColor;
    ctx.lineWidth = borderPx;
    ctx.stroke();
  }

  // Double inner border for Amber / Vintage presets
  const preset = NUMBER_PLATE_PRESETS.find((p) => p.id === state.presetId);
  if (preset?.doubleBorder && borderPx > 1) {
    const inset = borderPx * 1.65;
    ctx.beginPath();
    ctx.roundRect(inset, inset, w - inset * 2, h - inset * 2, Math.max(2, radius * 0.72));
    ctx.strokeStyle = state.accentColor;
    ctx.lineWidth = Math.max(1.5, borderPx * 0.32);
    ctx.stroke();
  }
  ctx.restore();

  // Emblem or custom logo
  const logoPx = (state.logoSize / 100) * h * 1.25;
  const lx = (state.logoX / 100) * w;
  const ly = (state.logoY / 100) * h;

  if (state.logoImg) {
    const aspect = state.logoImg.naturalWidth / Math.max(1, state.logoImg.naturalHeight);
    let drawW = logoPx;
    let drawH = logoPx;
    if (aspect > 1) drawH = drawW / aspect;
    else drawW = drawH * aspect;
    ctx.drawImage(state.logoImg, lx - drawW / 2, ly - drawH / 2, drawW, drawH);
  } else if (state.showEmblem) {
    drawNationalEmblem(ctx, lx, ly, logoPx, onAsyncLoad);
  }

  // Text lines
  for (const line of state.lines) {
    const x = (line.x / 100) * w;
    const y = (line.y / 100) * h;
    const maxW = (line.widthPct / 100) * w;
    const sizePx = (line.fontSize / 100) * (state.vehicleType === "car" ? h * 0.44 : h * 0.24);
    const box = drawFittedTextLine(ctx, line.text, x, y, maxW, line.font, sizePx, line.color, line.bold);

    if (state.selectedLineId && state.selectedLineId === line.id) {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = "rgba(59,130,246,0.75)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - box.width / 2 - 6, y - box.height / 2 - 4, box.width + 12, box.height + 8);
      ctx.restore();
    }
  }
}

export function NumberPlatesScreen({ language, isTrial, onRequestUpgrade }: NumberPlatesScreenProps) {
  const isSi = language === "si";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const dragRef = useRef<{ target: "logo" | string; startX: number; startY: number; origX: number; origY: number } | null>(null);

  const [vehicleType, setVehicleType] = useState<"car" | "motorbike">("car");
  const [presetId, setPresetId] = useState(DEFAULT_PRESET.id);
  const [widthMm, setWidthMm] = useState(PLATE_DEFAULTS.car.widthMm);
  const [heightMm, setHeightMm] = useState(PLATE_DEFAULTS.car.heightMm);
  const [bgColor, setBgColor] = useState(DEFAULT_PRESET.bgColor);
  const [frameColor, setFrameColor] = useState(DEFAULT_PRESET.frameColor);
  const [accentColor, setAccentColor] = useState(DEFAULT_PRESET.accentColor);
  const [borderThickness, setBorderThickness] = useState(DEFAULT_PRESET.borderThickness);
  const [showEmblem, setShowEmblem] = useState(true);
  const [customLogoUrl, setCustomLogoUrl] = useState<string>("");
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [logoSize, setLogoSize] = useState(PLATE_DEFAULTS.car.logoSize);
  const [logoX, setLogoX] = useState(PLATE_DEFAULTS.car.logoX);
  const [logoY, setLogoY] = useState(PLATE_DEFAULTS.car.logoY);
  const [lines, setLines] = useState<CanvasTextLine[]>(() => createDefaultPlateLines("car", DEFAULT_PRESET.textColor));
  const [selectedLineId, setSelectedLineId] = useState<string>("wp");

  const [drafts, setDrafts] = useState<NumberPlateDraft[]>([]);
  const [draftModalOpen, setDraftModalOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");
  const [emblemTick, setEmblemTick] = useState(0);

  useEffect(() => {
    getNationalEmblemImage(() => setEmblemTick((t) => t + 1));
  }, []);

  useEffect(() => {
    idbGetAll<NumberPlateDraft>("numberPlates").then((all) =>
      setDrafts(all.sort((a, b) => b.updatedAt - a.updatedAt))
    );
  }, []);

  useEffect(() => {
    if (!customLogoUrl) {
      setLogoImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => setLogoImg(img);
    img.src = customLogoUrl;
  }, [customLogoUrl]);

  const drawNow = useCallback(
    (includeSelection = false) => {
      const c = canvasRef.current;
      if (!c) return;
      renderPlateToCanvas(c, {
        vehicleType,
        presetId,
        widthMm,
        heightMm,
        bgColor,
        frameColor,
        accentColor,
        borderThickness,
        showEmblem,
        logoImg,
        logoSize,
        logoX,
        logoY,
        lines,
        selectedLineId: includeSelection ? selectedLineId : null,
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vehicleType, presetId, widthMm, heightMm, bgColor, frameColor, accentColor, borderThickness, showEmblem, logoImg, logoSize, logoX, logoY, lines, selectedLineId, emblemTick]
  );

  useEffect(() => {
    drawNow(false);
  }, [drawNow]);

  const switchVehicleType = (next: "car" | "motorbike") => {
    setVehicleType(next);
    const d = PLATE_DEFAULTS[next];
    setWidthMm(d.widthMm);
    setHeightMm(d.heightMm);
    setLogoSize(d.logoSize);
    setLogoX(d.logoX);
    setLogoY(d.logoY);
    const preset = NUMBER_PLATE_PRESETS.find((p) => p.id === presetId) || DEFAULT_PRESET;
    const nextLines = createDefaultPlateLines(next, preset.textColor);
    setLines(nextLines);
    setSelectedLineId(nextLines[0].id);
  };

  const applyPreset = (p: NumberPlatePreset) => {
    setPresetId(p.id);
    setBgColor(p.bgColor);
    setFrameColor(p.frameColor);
    setAccentColor(p.accentColor);
    setBorderThickness(p.borderThickness);
    setLines((prev) => prev.map((l) => ({ ...l, color: p.textColor })));
  };

  const updateSelectedLine = (patch: Partial<CanvasTextLine>) => {
    setLines((prev) => prev.map((l) => (l.id === selectedLineId ? { ...l, ...patch } : l)));
  };

  const selectedLine = lines.find((l) => l.id === selectedLineId) || lines[0];

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    // Hit test logo first
    if (showEmblem || logoImg) {
      const distLogo = Math.hypot(px - logoX, py - logoY);
      if (distLogo < 10) {
        dragRef.current = { target: "logo", startX: px, startY: py, origX: logoX, origY: logoY };
        c.setPointerCapture(e.pointerId);
        return;
      }
    }

    // Hit test closest text line
    let best: CanvasTextLine | null = null;
    let bestDist = 18;
    for (const l of lines) {
      const d = Math.hypot(px - l.x, py - l.y);
      if (d < bestDist) {
        bestDist = d;
        best = l;
      }
    }
    if (best) {
      setSelectedLineId(best.id);
      dragRef.current = { target: best.id, startX: px, startY: py, origX: best.x, origY: best.y };
      c.setPointerCapture(e.pointerId);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const dx = px - dragRef.current.startX;
    const dy = py - dragRef.current.startY;
    const nx = Math.max(0, Math.min(100, Number((dragRef.current.origX + dx).toFixed(1))));
    const ny = Math.max(0, Math.min(100, Number((dragRef.current.origY + dy).toFixed(1))));

    if (dragRef.current.target === "logo") {
      setLogoX(nx);
      setLogoY(ny);
    } else {
      const id = dragRef.current.target;
      setLines((prev) => prev.map((l) => (l.id === id ? { ...l, x: nx, y: ny } : l)));
    }
  };

  const handleCanvasPointerUp = () => {
    dragRef.current = null;
  };

  const handleSaveDraft = async () => {
    const label = lines.map((l) => l.text).filter(Boolean).join(" ") || "Number Plate";
    const draft: NumberPlateDraft = {
      id: `plate-${Date.now()}`,
      title: `${vehicleType === "car" ? "Car" : "Bike"} · ${label}`,
      vehicleType,
      presetId,
      widthMm,
      heightMm,
      bgColor,
      frameColor,
      accentColor,
      borderThickness,
      showEmblem,
      customLogoUrl: customLogoUrl || undefined,
      logoSize,
      logoX,
      logoY,
      lines,
      updatedAt: Date.now(),
    };
    await idbPut("numberPlates", draft);
    setDrafts((prev) => [draft, ...prev]);
    setSaveNotice(isSi ? "සුරකින ලදී!" : "Draft saved!");
    setTimeout(() => setSaveNotice(""), 2000);
  };

  const loadDraft = (d: NumberPlateDraft) => {
    setVehicleType(d.vehicleType);
    setPresetId(d.presetId);
    setWidthMm(d.widthMm);
    setHeightMm(d.heightMm);
    setBgColor(d.bgColor);
    setFrameColor(d.frameColor);
    setAccentColor(d.accentColor);
    setBorderThickness(d.borderThickness);
    setShowEmblem(d.showEmblem);
    setCustomLogoUrl(d.customLogoUrl || "");
    setLogoSize(d.logoSize);
    setLogoX(d.logoX);
    setLogoY(d.logoY);
    setLines(d.lines);
    if (d.lines[0]) setSelectedLineId(d.lines[0].id);
    setDraftModalOpen(false);
  };

  const handleExport = (kind: "png" | "pdf" | "print") => {
    if (isTrial) {
      onRequestUpgrade("Full access required for Number Plate export & printing");
      return;
    }
    drawNow(false);
    const c = canvasRef.current;
    if (!c) return;
    const baseName = `number-plate-${lines.map((l) => l.text).join("-").replace(/[^A-Za-z0-9-]+/g, "") || vehicleType}`;
    if (kind === "png") downloadCanvasPng(c, baseName);
    else if (kind === "pdf") {
      const ori = widthMm >= heightMm ? "landscape" : "portrait";
      downloadCanvasOnA4Pdf(c, baseName, ori, widthMm, heightMm);
    } else {
      const ori = widthMm >= heightMm ? "landscape" : "portrait";
      printCanvasOnA4(c, ori, widthMm, heightMm);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{isSi ? "අංක තහඩු" : "Number plates"}</h1>
          {saveNotice && <p className="text-xs font-bold text-emerald-600 mt-0.5">{saveNotice}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] p-0.5">
            {(["car", "motorbike"] as const).map((vt) => (
              <button
                key={vt}
                type="button"
                onClick={() => switchVehicleType(vt)}
                className={`px-3.5 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                  vehicleType === vt ? "bg-[var(--primary-blue)] text-white" : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {vt === "car" ? (isSi ? "මෝටර් රථ" : "Car") : isSi ? "යතුරුපැදි" : "Motorbike"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] font-semibold hover:border-[var(--primary-blue)] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> {isSi ? "සුරකින්න" : "Save draft"}
          </button>
          <button
            type="button"
            onClick={() => setDraftModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] font-semibold hover:border-[var(--primary-blue)] cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" /> {isSi ? "විවෘත කරන්න" : "Open draft"}
          </button>
          <button
            type="button"
            onClick={() => handleExport("png")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] font-semibold hover:border-[var(--primary-blue)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> PNG
          </button>
          <button
            type="button"
            onClick={() => handleExport("pdf")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] font-semibold hover:border-[var(--primary-blue)] cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" /> PDF
          </button>
          <button
            type="button"
            onClick={() => handleExport("print")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> {isSi ? "A4 මුද්‍රණය" : "Print A4"}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        {/* Left: Presets + Live Canvas */}
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 sm:p-5 space-y-4">
          {/* 6 Presets Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {NUMBER_PLATE_PRESETS.map((p) => {
              const active = presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`rounded-xl p-2 border transition-all text-center cursor-pointer ${
                    active
                      ? "border-[var(--brand)] ring-2 ring-[var(--brand)]/25 bg-[var(--surface-input)]"
                      : "border-[var(--line-blue)] bg-[var(--surface-input)]/60 hover:border-[var(--primary-blue)]"
                  }`}
                >
                  <div
                    className="w-full rounded-md flex items-center justify-center gap-1 px-1.5 font-extrabold tracking-tight overflow-hidden"
                    style={{
                      height: vehicleType === "car" ? "34px" : "46px",
                      background: p.bgColor,
                      color: p.textColor,
                      border: `2.5px solid ${p.frameColor}`,
                      boxShadow: p.doubleBorder ? `inset 0 0 0 2px ${p.bgColor}, inset 0 0 0 3px ${p.accentColor}` : undefined,
                      fontSize: vehicleType === "car" ? "8px" : "10px",
                      lineHeight: 1.05,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/emblem-lk.svg" alt="" className={vehicleType === "car" ? "w-3.5 h-4 shrink-0 object-contain" : "w-3.5 h-4 shrink-0 object-contain hidden"} />
                    {vehicleType === "car" ? (
                      <span className="truncate">WP ABC - 1234</span>
                    ) : (
                      <div className="flex flex-col items-center">
                        <span className="text-[7px] opacity-90 flex items-center gap-0.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/emblem-lk.svg" alt="" className="w-2.5 h-3 inline-block object-contain" />
                          WP ABC
                        </span>
                        <span className="text-[11px]">1234</span>
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] font-semibold mt-1.5 text-[var(--ink)]">{p.name}</p>
                </button>
              );
            })}
          </div>

          {/* Interactive Canvas Container */}
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-blue)] p-4 flex items-center justify-center overflow-auto min-h-[260px]">
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              className="max-w-full max-h-[420px] h-auto cursor-grab active:cursor-grabbing rounded-lg shadow-md"
              style={{ width: vehicleType === "car" ? "100%" : "auto", maxWidth: vehicleType === "car" ? "860px" : "520px" }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
            <div>
              <p>
                {isSi
                  ? "පදක්කම, ලාංඡනය හෝ පෙළ ඇදලා තැන වෙනස් කරන්න. දිගු පේළි ඉඩ අනුව කුඩා වේ."
                  : "Drag the logo or text to move it. Long lines shrink to fit."}
              </p>
              <p className="font-mono font-semibold text-[var(--ink)] mt-0.5">
                {widthMm} × {heightMm} mm
              </p>
            </div>
            <p className="text-[11px] italic text-amber-700 dark:text-amber-400">
              {isSi
                ? "A4 ප්‍රදර්ශනය සඳහා සැරසිලි ආකෘතියකි. වාහන ලියාපදිංචි අංක තහඩුවක් නොවේ."
                : "Decorative mockup for A4 display. Not a vehicle registration plate."}
            </p>
          </div>
        </div>

        {/* Right Inspector Sidebar */}
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-5 text-xs">
          {/* Plate Size */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold">{isSi ? "තහඩුවේ ප්‍රමාණය" : "Plate size"}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[var(--muted)]">{isSi ? "දිග (mm)" : "Width (mm)"}</label>
                <input
                  type="number"
                  min={50}
                  max={600}
                  step={0.1}
                  value={widthMm}
                  onChange={(e) => setWidthMm(Math.max(50, Math.min(600, Number(e.target.value) || 50)))}
                  className="w-full h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 font-semibold"
                />
                <input
                  type="range"
                  min={50}
                  max={600}
                  step={0.5}
                  value={widthMm}
                  onChange={(e) => setWidthMm(Number(e.target.value))}
                  className="w-full accent-[var(--brand)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[var(--muted)]">{isSi ? "උස (mm)" : "Height (mm)"}</label>
                <input
                  type="number"
                  min={30}
                  max={300}
                  step={0.1}
                  value={heightMm}
                  onChange={(e) => setHeightMm(Math.max(30, Math.min(300, Number(e.target.value) || 30)))}
                  className="w-full h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 font-semibold"
                />
                <input
                  type="range"
                  min={30}
                  max={300}
                  step={0.5}
                  value={heightMm}
                  onChange={(e) => setHeightMm(Number(e.target.value))}
                  className="w-full accent-[var(--brand)]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setWidthMm(PLATE_DEFAULTS[vehicleType].widthMm);
                setHeightMm(PLATE_DEFAULTS[vehicleType].heightMm);
              }}
              className="w-full py-1.5 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold hover:border-[var(--primary-blue)] cursor-pointer"
            >
              {isSi ? "මුල් ප්‍රමාණය" : "Default size"} · {PLATE_DEFAULTS[vehicleType].widthMm} × {PLATE_DEFAULTS[vehicleType].heightMm} mm
            </button>
          </div>

          {/* Edit Text */}
          <div className="border-t border-[var(--line-blue)] pt-4 space-y-3">
            <h2 className="text-sm font-bold">{isSi ? "පෙළ සකසන්න" : "Edit text"}</h2>
            <div className="grid grid-cols-2 gap-2">
              {lines.map((line) => (
                <div key={line.id}>
                  <label className="block text-[10.5px] text-[var(--muted)] mb-0.5 truncate">{line.label}</label>
                  <input
                    type="text"
                    value={line.text}
                    onFocus={() => setSelectedLineId(line.id)}
                    onChange={(e) =>
                      setLines((prev) => prev.map((l) => (l.id === line.id ? { ...l, text: e.target.value } : l)))
                    }
                    className={`w-full h-9 rounded-lg border px-2.5 font-semibold outline-none ${
                      selectedLineId === line.id
                        ? "border-[var(--brand)] bg-[var(--surface-input)]"
                        : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                    }`}
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const id = `line-${Date.now()}`;
                  const preset = NUMBER_PLATE_PRESETS.find((p) => p.id === presetId) || DEFAULT_PRESET;
                  setLines((prev) => [
                    ...prev,
                    { id, label: "New line", text: "TEXT", font: "Arial", color: preset.textColor, bold: true, fontSize: 70, widthPct: 40, x: 50, y: 85 },
                  ]);
                  setSelectedLineId(id);
                }}
                className="flex-1 py-1.5 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> {isSi ? "පේළියක්" : "Add line"}
              </button>
              <button
                type="button"
                disabled={lines.length <= 1}
                onClick={() => {
                  const remaining = lines.filter((l) => l.id !== selectedLineId);
                  setLines(remaining);
                  if (remaining[0]) setSelectedLineId(remaining[0].id);
                }}
                className="flex-1 py-1.5 rounded-lg border border-rose-300/60 text-rose-600 dark:text-rose-400 font-semibold cursor-pointer disabled:opacity-40"
              >
                {isSi ? "ඉවත් කරන්න" : "Remove line"}
              </button>
            </div>

            {selectedLine && (
              <div className="space-y-2.5 pt-1 rounded-xl bg-[var(--surface-input)]/70 p-3 border border-[var(--line-blue)]">
                <div className="flex items-center gap-2">
                  <select
                    value={selectedLine.font}
                    onChange={(e) => updateSelectedLine({ font: e.target.value })}
                    className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2 font-medium"
                  >
                    {PLATE_AND_CERT_FONTS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  <input
                    type="color"
                    value={selectedLine.color}
                    onChange={(e) => updateSelectedLine({ color: e.target.value })}
                    className="w-8 h-8 rounded border border-[var(--line-blue)] cursor-pointer bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => updateSelectedLine({ bold: !selectedLine.bold })}
                    className={`w-8 h-8 rounded-lg border font-extrabold cursor-pointer ${
                      selectedLine.bold
                        ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)]"
                        : "border-[var(--line-blue)] bg-[var(--surface)]"
                    }`}
                  >
                    B
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-0.5">
                    <span>{isSi ? "අකුරු ප්‍රමාණය" : "Font size"}</span>
                    <span className="font-mono">{selectedLine.fontSize}</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={420}
                    value={selectedLine.fontSize}
                    onChange={(e) => updateSelectedLine({ fontSize: Number(e.target.value) })}
                    className="w-full accent-[var(--brand)]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-0.5">
                    <span>{isSi ? "පෙළ පළල" : "Text width"}</span>
                    <span className="font-mono">{selectedLine.widthPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={selectedLine.widthPct}
                    onChange={(e) => updateSelectedLine({ widthPct: Number(e.target.value) })}
                    className="w-full accent-[var(--brand)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>X</span>
                      <span className="font-mono">{selectedLine.x}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.5}
                      value={selectedLine.x}
                      onChange={(e) => updateSelectedLine({ x: Number(e.target.value) })}
                      className="w-full accent-[var(--brand)]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Y</span>
                      <span className="font-mono">{selectedLine.y}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.5}
                      value={selectedLine.y}
                      onChange={(e) => updateSelectedLine({ y: Number(e.target.value) })}
                      className="w-full accent-[var(--brand)]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Logo & Frame */}
          <div className="border-t border-[var(--line-blue)] pt-4 space-y-3">
            <h2 className="text-sm font-bold">{isSi ? "ලාංඡනය සහ රාමුව" : "Logo & frame"}</h2>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showEmblem}
                onChange={(e) => setShowEmblem(e.target.checked)}
                className="accent-[var(--brand)]"
              />
              <span className="font-semibold">{isSi ? "ශ්‍රී ලංකා රාජ්‍ය ලාංඡනය" : "Sri Lankan national emblem"}</span>
            </label>

            <div className="flex gap-2">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setCustomLogoUrl(String(reader.result || ""));
                  reader.readAsDataURL(file);
                }}
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex-1 py-1.5 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" /> {isSi ? "ලාංඡනයක් එක් කරන්න" : "Upload logo"}
              </button>
              {customLogoUrl && (
                <button
                  type="button"
                  onClick={() => setCustomLogoUrl("")}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-300 text-rose-500 cursor-pointer"
                  title="Remove custom logo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span>{isSi ? "ලාංඡනයේ ප්‍රමාණය" : "Logo size"}</span>
                <span className="font-mono">{logoSize}</span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={logoSize}
                onChange={(e) => setLogoSize(Number(e.target.value))}
                className="w-full accent-[var(--brand)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span>Logo X</span>
                    <span className="font-mono">{logoX}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={logoX}
                    onChange={(e) => setLogoX(Number(e.target.value))}
                    className="w-full accent-[var(--brand)]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span>Logo Y</span>
                    <span className="font-mono">{logoY}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={logoY}
                    onChange={(e) => setLogoY(Number(e.target.value))}
                    className="w-full accent-[var(--brand)]"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setLogoX(vehicleType === "car" ? 8 : 14)}
                  className="px-2.5 py-1 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] cursor-pointer"
                >
                  {isSi ? "වම" : "Left"}
                </button>
                <button
                  type="button"
                  onClick={() => setLogoX(50)}
                  className="px-2.5 py-1 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] cursor-pointer"
                >
                  {isSi ? "මැද" : "Centre"}
                </button>
                <button
                  type="button"
                  onClick={() => setLogoX(vehicleType === "car" ? 92 : 86)}
                  className="px-2.5 py-1 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] cursor-pointer"
                >
                  {isSi ? "දකුණ" : "Right"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const d = PLATE_DEFAULTS[vehicleType];
                    setLogoSize(d.logoSize);
                    setLogoX(d.logoX);
                    setLogoY(d.logoY);
                  }}
                  className="px-2.5 py-1 rounded border border-[var(--line-blue)] bg-[var(--surface-input)] cursor-pointer"
                >
                  {isSi ? "මුල් තැනට" : "Reset logo"}
                </button>
              </div>
            </div>

            {/* Frame colours */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {[
                { label: isSi ? "පසුබිම" : "Paper", val: bgColor, set: setBgColor },
                { label: isSi ? "රාමුව" : "Frame", val: frameColor, set: setFrameColor },
                { label: isSi ? "සැරසිලි" : "Accent", val: accentColor, set: setAccentColor },
              ].map((c) => (
                <label key={c.label} className="space-y-1 text-center">
                  <span className="block text-[10.5px] text-[var(--muted)]">{c.label}</span>
                  <input
                    type="color"
                    value={c.val}
                    onChange={(e) => c.set(e.target.value)}
                    className="w-full h-8 rounded-lg border border-[var(--line-blue)] cursor-pointer bg-transparent"
                  />
                </label>
              ))}
            </div>

            <div>
              <div className="flex justify-between text-[11px]">
                <span>{isSi ? "රාමු ඝනකම" : "Border"}</span>
                <span className="font-mono">{borderThickness}</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                value={borderThickness}
                onChange={(e) => setBorderThickness(Number(e.target.value))}
                className="w-full accent-[var(--brand)]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const p = NUMBER_PLATE_PRESETS.find((x) => x.id === presetId) || DEFAULT_PRESET;
                applyPreset(p);
                switchVehicleType(vehicleType);
                setShowEmblem(true);
                setCustomLogoUrl("");
              }}
              className="w-full py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {isSi ? "මුල් සැකිල්ලට යන්න" : "Reset template"}
            </button>
          </div>
        </div>
      </div>

      {/* Saved Drafts Modal */}
      {draftModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">{isSi ? "සුරකින ලද අංක තහඩු" : "Saved Number Plate Drafts"}</h3>
              <button type="button" onClick={() => setDraftModalOpen(false)} className="p-1 rounded-lg hover:bg-[var(--surface-input)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {drafts.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-6 text-center">No saved drafts yet.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {drafts.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs"
                  >
                    <button type="button" onClick={() => loadDraft(d)} className="text-left flex-1 cursor-pointer">
                      <p className="font-bold">{d.title}</p>
                      <p className="text-[11px] text-[var(--muted)]">
                        {d.widthMm} × {d.heightMm} mm · {new Date(d.updatedAt).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await idbDelete("numberPlates", d.id);
                        setDrafts((prev) => prev.filter((x) => x.id !== d.id));
                      }}
                      className="p-1.5 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
