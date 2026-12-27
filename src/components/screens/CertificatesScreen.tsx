"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  PLATE_AND_CERT_FONTS,
  downloadCanvasOnA4Pdf,
  downloadCanvasPng,
  getNationalEmblemImage,
  printCanvasOnA4,
} from "@/lib/canvasHelpers";
import { renderCertificateToCanvas } from "@/lib/certificateRenderer";
import {
  CERTIFICATE_TEMPLATES,
  CERT_CATEGORIES,
  CertificateCategory,
  CertificateTemplate,
  createDefaultCertificateLines,
  getCertificateLayoutDefaults,
} from "@/lib/certificatesData";
import { idbDelete, idbGetAll, idbPut } from "@/lib/storage";
import { AppLanguage, CanvasTextLine, CertificateDraft } from "@/lib/types";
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

interface CertificatesScreenProps {
  language: AppLanguage;
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

function CertThumb({ tpl, lang, fontReady }: { tpl: CertificateTemplate; lang: "en" | "si"; fontReady: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const defs = getCertificateLayoutDefaults(tpl);
    renderCertificateToCanvas(
      c,
      {
        template: tpl,
        bgColor: tpl.bgColor,
        frameColor: tpl.frameColor,
        accentColor: tpl.accentColor,
        borderThickness: tpl.borderThickness,
        showRibbonBadge: defs.showRibbonBadge,
        ribbonColor: tpl.ribbonColor || "#b41c32",
        badgeText: "★",
        badgeSize: defs.badgeSize,
        badgeX: defs.badgeX,
        badgeY: defs.badgeY,
        showEmblem: defs.showEmblem,
        logoImg: null,
        logoSize: defs.logoSize,
        logoX: defs.logoX,
        logoY: defs.logoY,
        showSignature: defs.showSignature,
        showQr: defs.showQr,
        lines: createDefaultCertificateLines(tpl, lang),
      },
      320,
      226
    );
  }, [tpl, lang, fontReady]);
  return <canvas ref={ref} className="w-full h-auto rounded-md block" />;
}

export function CertificatesScreen({ language, isTrial, onRequestUpgrade }: CertificatesScreenProps) {
  const isSi = language === "si";
  const certLang: "en" | "si" = isSi ? "si" : "en";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const dragRef = useRef<{ target: "badge" | "logo" | string; startX: number; startY: number; origX: number; origY: number } | null>(null);

  const [category, setCategory] = useState<CertificateCategory>("All");
  const [activeTpl, setActiveTpl] = useState<CertificateTemplate>(CERTIFICATE_TEMPLATES[0]);
  const [bgColor, setBgColor] = useState(CERTIFICATE_TEMPLATES[0].bgColor);
  const [frameColor, setFrameColor] = useState(CERTIFICATE_TEMPLATES[0].frameColor);
  const [accentColor, setAccentColor] = useState(CERTIFICATE_TEMPLATES[0].accentColor);
  const [borderThickness, setBorderThickness] = useState(CERTIFICATE_TEMPLATES[0].borderThickness);

  const initialDefs = getCertificateLayoutDefaults(CERTIFICATE_TEMPLATES[0]);
  const [showRibbonBadge, setShowRibbonBadge] = useState(initialDefs.showRibbonBadge);
  const [ribbonColor, setRibbonColor] = useState(CERTIFICATE_TEMPLATES[0].ribbonColor || "#b41c32");
  const [badgeText, setBadgeText] = useState("★");
  const [badgeSize, setBadgeSize] = useState(initialDefs.badgeSize);
  const [badgeX, setBadgeX] = useState(initialDefs.badgeX);
  const [badgeY, setBadgeY] = useState(initialDefs.badgeY);

  const [showEmblem, setShowEmblem] = useState(initialDefs.showEmblem);
  const [customLogoUrl, setCustomLogoUrl] = useState("");
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [logoSize, setLogoSize] = useState(initialDefs.logoSize);
  const [logoX, setLogoX] = useState(initialDefs.logoX);
  const [logoY, setLogoY] = useState(initialDefs.logoY);
  const [showSignature, setShowSignature] = useState(initialDefs.showSignature);
  const [showQr, setShowQr] = useState(initialDefs.showQr);

  const [lines, setLines] = useState<CanvasTextLine[]>(() =>
    createDefaultCertificateLines(CERTIFICATE_TEMPLATES[0], certLang)
  );
  const [selectedLineId, setSelectedLineId] = useState("org");

  const [drafts, setDrafts] = useState<CertificateDraft[]>([]);
  const [draftModalOpen, setDraftModalOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");
  const [emblemTick, setEmblemTick] = useState(0);
  const [showGuides, setShowGuides] = useState(false);

  useEffect(() => {
    getNationalEmblemImage(() => setEmblemTick((t) => t + 1));
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => setEmblemTick((t) => t + 1));
    }
  }, []);

  useEffect(() => {
    idbGetAll<CertificateDraft>("certificates").then((all) =>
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

  const filteredTemplates = useMemo(() => {
    if (category === "All") return CERTIFICATE_TEMPLATES;
    return CERTIFICATE_TEMPLATES.filter((t) => t.category === category);
  }, [category]);

  const drawNow = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    renderCertificateToCanvas(
      c,
      {
        template: activeTpl,
        bgColor,
        frameColor,
        accentColor,
        borderThickness,
        showRibbonBadge,
        ribbonColor,
        badgeText,
        badgeSize,
        badgeX,
        badgeY,
        showEmblem,
        logoImg,
        logoSize,
        logoX,
        logoY,
        showSignature,
        showQr,
        lines,
        showGuides,
      },
      1120,
      792
    );
  },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [activeTpl, bgColor, frameColor, accentColor, borderThickness, showRibbonBadge, ribbonColor, badgeText, badgeSize, badgeX, badgeY, showEmblem, logoImg, logoSize, logoX, logoY, showSignature, showQr, lines, emblemTick, showGuides]);

  useEffect(() => {
    drawNow();
  }, [drawNow]);

  const applyTemplate = (tpl: CertificateTemplate) => {
    const defs = getCertificateLayoutDefaults(tpl);
    setActiveTpl(tpl);
    setBgColor(tpl.bgColor);
    setFrameColor(tpl.frameColor);
    setAccentColor(tpl.accentColor);
    setBorderThickness(tpl.borderThickness);
    setShowRibbonBadge(defs.showRibbonBadge);
    setBadgeSize(defs.badgeSize);
    setBadgeX(defs.badgeX);
    setBadgeY(defs.badgeY);
    setShowEmblem(defs.showEmblem);
    setLogoSize(defs.logoSize);
    setLogoX(defs.logoX);
    setLogoY(defs.logoY);
    setShowSignature(defs.showSignature);
    setShowQr(defs.showQr);
    if (tpl.ribbonColor) setRibbonColor(tpl.ribbonColor);
    const nextLines = createDefaultCertificateLines(tpl, tpl.category === "English" ? "en" : certLang);
    setLines(nextLines);
    setSelectedLineId(nextLines[0].id);
  };

  const selectedLine = lines.find((l) => l.id === selectedLineId) || lines[0];

  const updateSelectedLine = (patch: Partial<CanvasTextLine>) => {
    setLines((prev) => prev.map((l) => (l.id === selectedLineId ? { ...l, ...patch } : l)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    if (showRibbonBadge && Math.hypot(px - badgeX, py - badgeY) < 8) {
      dragRef.current = { target: "badge", startX: px, startY: py, origX: badgeX, origY: badgeY };
      c.setPointerCapture(e.pointerId);
      return;
    }
    if ((showEmblem || logoImg) && Math.hypot(px - logoX, py - logoY) < 8) {
      dragRef.current = { target: "logo", startX: px, startY: py, origX: logoX, origY: logoY };
      c.setPointerCapture(e.pointerId);
      return;
    }
    let best: CanvasTextLine | null = null;
    let bestDist = 12;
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

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const nx = Math.max(0, Math.min(100, Number((dragRef.current.origX + (px - dragRef.current.startX)).toFixed(1))));
    const ny = Math.max(0, Math.min(100, Number((dragRef.current.origY + (py - dragRef.current.startY)).toFixed(1))));

    if (dragRef.current.target === "badge") {
      setBadgeX(nx);
      setBadgeY(ny);
    } else if (dragRef.current.target === "logo") {
      setLogoX(nx);
      setLogoY(ny);
    } else {
      const id = dragRef.current.target;
      setLines((prev) => prev.map((l) => (l.id === id ? { ...l, x: nx, y: ny } : l)));
    }
  };

  const handleSaveDraft = async () => {
    const recName = lines.find((l) => l.id === "recipient")?.text || activeTpl.name;
    const draft: CertificateDraft = {
      id: `cert-${Date.now()}`,
      title: `${activeTpl.name} — ${recName}`,
      templateId: activeTpl.id,
      language: certLang,
      bgColor,
      frameColor,
      accentColor,
      borderThickness,
      showRibbonBadge,
      ribbonColor,
      badgeText,
      badgeSize,
      badgeX,
      badgeY,
      showEmblem,
      customLogoUrl: customLogoUrl || undefined,
      logoSize,
      logoX,
      logoY,
      showSignature,
      showQr,
      lines,
      updatedAt: Date.now(),
    };
    await idbPut("certificates", draft);
    setDrafts((prev) => [draft, ...prev]);
    setSaveNotice(isSi ? "සුරකින ලදී!" : "Draft saved!");
    setTimeout(() => setSaveNotice(""), 2000);
  };

  const loadDraft = (d: CertificateDraft) => {
    const tpl = CERTIFICATE_TEMPLATES.find((t) => t.id === d.templateId) || CERTIFICATE_TEMPLATES[0];
    setActiveTpl(tpl);
    setBgColor(d.bgColor);
    setFrameColor(d.frameColor);
    setAccentColor(d.accentColor);
    setBorderThickness(d.borderThickness);
    setShowRibbonBadge(d.showRibbonBadge);
    setRibbonColor(d.ribbonColor);
    setBadgeText(d.badgeText);
    setBadgeSize(d.badgeSize);
    setBadgeX(d.badgeX);
    setBadgeY(d.badgeY);
    setShowEmblem(d.showEmblem);
    setCustomLogoUrl(d.customLogoUrl || "");
    setLogoSize(d.logoSize);
    setLogoX(d.logoX);
    setLogoY(d.logoY);
    setShowSignature(d.showSignature ?? true);
    setShowQr(Boolean(d.showQr));
    setLines(d.lines);
    if (d.lines[0]) setSelectedLineId(d.lines[0].id);
    setDraftModalOpen(false);
  };

  const handleExport = (kind: "png" | "pdf" | "print") => {
    if (isTrial) {
      onRequestUpgrade("Full access required for Certificate export & printing");
      return;
    }
    // Render a crisp 2240 × 1584 (300 DPI print-ready) offscreen canvas without guide lines
    const hiRes = document.createElement("canvas");
    renderCertificateToCanvas(
      hiRes,
      {
        template: activeTpl,
        bgColor,
        frameColor,
        accentColor,
        borderThickness,
        showRibbonBadge,
        ribbonColor,
        badgeText,
        badgeSize,
        badgeX,
        badgeY,
        showEmblem,
        logoImg,
        logoSize,
        logoX,
        logoY,
        showSignature,
        showQr,
        lines,
        showGuides: false,
      },
      2240,
      1584
    );
    const baseName = `certificate-${activeTpl.id}-300dpi`;
    if (kind === "png") downloadCanvasPng(hiRes, baseName);
    else if (kind === "pdf") downloadCanvasOnA4Pdf(hiRes, baseName, "landscape");
    else printCanvasOnA4(hiRes, "landscape");
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{isSi ? "සහතික පත්‍ර" : "Certificates"}</h1>
          {saveNotice && <p className="text-xs font-bold text-emerald-600 mt-0.5">{saveNotice}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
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
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 sm:p-5 space-y-4">
          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-1.5">
            {CERT_CATEGORIES.map((cat) => {
              const count =
                cat.id === "All"
                  ? CERTIFICATE_TEMPLATES.length
                  : CERTIFICATE_TEMPLATES.filter((t) => t.category === cat.id).length;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? "bg-[var(--primary-blue)] text-white"
                      : "bg-[var(--surface-input)] border border-[var(--line-blue)] text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {isSi ? cat.si : cat.en} · {count}
                </button>
              );
            })}
          </div>

          {/* Scrollable Thumbnail Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
            {filteredTemplates.map((tpl) => {
              const active = activeTpl.id === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className={`p-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                    active
                      ? "border-[var(--brand)] ring-2 ring-[var(--brand)]/25 bg-[var(--surface-input)]"
                      : "border-[var(--line-blue)] bg-[var(--surface-input)]/60 hover:border-[var(--primary-blue)]"
                  }`}
                >
                  <CertThumb tpl={tpl} lang={tpl.category === "English" ? "en" : certLang} fontReady={emblemTick} />
                  <p className="text-[11px] font-semibold mt-1 truncate text-[var(--ink)]">
                    {isSi ? tpl.nameSi : tpl.name}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Live Certificate Canvas */}
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-blue)] p-3 sm:p-4 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={() => (dragRef.current = null)}
              onPointerCancel={() => (dragRef.current = null)}
              className="w-full h-auto max-w-[920px] rounded-md shadow-lg cursor-grab active:cursor-grabbing"
            />
          </div>

          <p className="text-xs text-[var(--muted)] flex flex-wrap items-center justify-between gap-2">
            <span>
              {isSi
                ? "පදක්කම, ලාංඡනය හෝ පෙළ ඇදලා තැන වෙනස් කරන්න. දිගු පේළි ඉඩ අනුව කුඩා වේ."
                : "Drag the badge, logo or text to move it. Exports at 2240 × 1584 px (300 DPI print-ready)."}{" "}
              <span className="font-mono font-semibold text-[var(--ink)]">A4 Landscape · 297 × 210 mm</span>
            </span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-[var(--ink)]">
              <input
                type="checkbox"
                checked={showGuides}
                onChange={(e) => setShowGuides(e.target.checked)}
                className="accent-[var(--primary-blue)]"
              />
              {isSi ? "මුද්‍රණ සීමා රේඛාව (Safe Margin)" : "Safe print margin guide"}
            </label>
          </p>
        </div>

        {/* Right Controls Inspector */}
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-4 text-xs">
          {/* Ribbon Badge */}
          <div className="rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)]/60 p-3 space-y-2.5">
            <label className="inline-flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={showRibbonBadge}
                onChange={(e) => setShowRibbonBadge(e.target.checked)}
                className="accent-[var(--brand)]"
              />
              {isSi ? "රිබන් පදක්කම" : "Ribbon badge"}
            </label>

            {showRibbonBadge && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={ribbonColor}
                    onChange={(e) => setRibbonColor(e.target.value)}
                    className="w-10 h-9 rounded-lg border border-[var(--line-blue)] bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    maxLength={5}
                    placeholder="★"
                    className="flex-1 h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2.5 font-semibold"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span>{isSi ? "පදක්කමේ ප්‍රමාණය" : "Badge size"}</span>
                    <span className="font-mono">{badgeSize}</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={32}
                    value={badgeSize}
                    onChange={(e) => setBadgeSize(Number(e.target.value))}
                    className="w-full accent-[var(--brand)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>X</span>
                      <span className="font-mono">{badgeX}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.5}
                      value={badgeX}
                      onChange={(e) => setBadgeX(Number(e.target.value))}
                      className="w-full accent-[var(--brand)]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Y</span>
                      <span className="font-mono">{badgeY}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.5}
                      value={badgeY}
                      onChange={(e) => setBadgeY(Number(e.target.value))}
                      className="w-full accent-[var(--brand)]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRibbonBadge(false)}
                  className="w-full py-1.5 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] font-semibold cursor-pointer"
                >
                  {isSi ? "පදක්කම ඉවත් කරන්න" : "Remove badge"}
                </button>
              </div>
            )}
          </div>

          {/* Edit Text */}
          <div className="space-y-2.5 border-t border-[var(--line-blue)] pt-3">
            <h2 className="text-sm font-bold">{isSi ? "පෙළ සකසන්න" : "Edit text"}</h2>
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
              {lines.map((line) => (
                <input
                  key={line.id}
                  type="text"
                  value={line.text}
                  onFocus={() => setSelectedLineId(line.id)}
                  onChange={(e) =>
                    setLines((prev) => prev.map((l) => (l.id === line.id ? { ...l, text: e.target.value } : l)))
                  }
                  placeholder={line.label}
                  className={`w-full h-9 rounded-lg border px-2.5 font-medium outline-none ${
                    selectedLineId === line.id
                      ? "border-[var(--brand)] bg-[var(--surface-input)]"
                      : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const id = `line-${Date.now()}`;
                  setLines((prev) => [
                    ...prev,
                    { id, label: "Custom", text: "Awarded by Principal", font: certLang === "si" ? "Noto Sans Sinhala" : "Georgia", color: frameColor, bold: false, fontSize: 22, widthPct: 60, x: 50, y: 74 },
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
                  const next = lines.filter((l) => l.id !== selectedLineId);
                  setLines(next);
                  if (next[0]) setSelectedLineId(next[0].id);
                }}
                className="flex-1 py-1.5 rounded-lg border border-rose-300/60 text-rose-600 dark:text-rose-400 font-semibold cursor-pointer disabled:opacity-40"
              >
                {isSi ? "ඉවත් කරන්න" : "Remove line"}
              </button>
            </div>

            {selectedLine && (
              <div className="space-y-2 rounded-xl bg-[var(--surface-input)]/70 p-3 border border-[var(--line-blue)]">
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
                    className="w-8 h-8 rounded border border-[var(--line-blue)] bg-transparent cursor-pointer"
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
                  <button
                    type="button"
                    onClick={() => updateSelectedLine({ italic: !selectedLine.italic })}
                    className={`w-8 h-8 rounded-lg border italic font-serif font-bold cursor-pointer ${
                      selectedLine.italic
                        ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)]"
                        : "border-[var(--line-blue)] bg-[var(--surface)]"
                    }`}
                  >
                    I
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {(["left", "center", "right"] as const).map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => updateSelectedLine({ align: al })}
                      className={`py-1 rounded-lg border text-[10.5px] font-bold capitalize cursor-pointer ${
                        (selectedLine.align ?? "center") === al
                          ? "bg-[var(--primary-blue)] text-white border-[var(--primary-blue)]"
                          : "border-[var(--line-blue)] bg-[var(--surface)] text-[var(--muted)]"
                      }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="flex justify-between text-[11px]">
                    <span>{isSi ? "අකුරු ප්‍රමාණය" : "Font size"}</span>
                    <span className="font-mono">{selectedLine.fontSize}</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={140}
                    value={selectedLine.fontSize}
                    onChange={(e) => updateSelectedLine({ fontSize: Number(e.target.value) })}
                    className="w-full accent-[var(--brand)]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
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
          <div className="border-t border-[var(--line-blue)] pt-3 space-y-2.5">
            <h2 className="text-sm font-bold">{isSi ? "ලාංඡනය සහ රාමුව" : "Logo & frame"}</h2>
            <div className="flex flex-col gap-1.5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  id="cert-show-emblem"
                  name="showEmblem"
                  type="checkbox"
                  checked={showEmblem}
                  onChange={(e) => setShowEmblem(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                <span className="font-semibold">{isSi ? "ශ්‍රී ලංකා රාජ්‍ය ලාංඡනය" : "Sri Lankan national emblem"}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  id="cert-show-signature"
                  name="showSignature"
                  type="checkbox"
                  checked={showSignature}
                  onChange={(e) => setShowSignature(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                <span className="font-semibold">{isSi ? "අත්සන් රේඛාව (Sample ink signature)" : "Sample ink signature"}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  id="cert-show-qr"
                  name="showQr"
                  type="checkbox"
                  checked={showQr}
                  onChange={(e) => setShowQr(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                <span className="font-semibold">{isSi ? "QR තහවුරු මුද්‍රාව" : "QR verification stamp"}</span>
              </label>
            </div>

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
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {(showEmblem || customLogoUrl) && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span>Logo size</span>
                  <span className="font-mono">{logoSize}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={30}
                  value={logoSize}
                  onChange={(e) => setLogoSize(Number(e.target.value))}
                  className="w-full accent-[var(--brand)]"
                />
              </div>
            )}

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
                applyTemplate(activeTpl);
                setShowEmblem(false);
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
              <h3 className="text-sm font-extrabold">{isSi ? "සුරකින ලද සහතික පත්‍ර" : "Saved Certificate Drafts"}</h3>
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
                      <p className="text-[11px] text-[var(--muted)]">{new Date(d.updatedAt).toLocaleDateString()}</p>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await idbDelete("certificates", d.id);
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
