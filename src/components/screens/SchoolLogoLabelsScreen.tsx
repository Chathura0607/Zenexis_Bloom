"use client";

import React, { useState } from "react";
import { exportA4StickersPDF } from "@/lib/pdf";
import { createDefaultField } from "@/lib/templates";
import { StickerDesign } from "@/lib/types";
import { ColorWell } from "../ColorWell";
import { Download, Plus, Printer, Save, Trash2, Upload } from "lucide-react";

interface SchoolLogoLabelsScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
  onPreviewA4: (design: StickerDesign) => void;
}

type FramePreset = "Classic" | "Stripes" | "Dots" | "Rounded" | "Minimal" | "Academy Gold" | "Heritage Gold" | "No frame";

const PRESET_STYLES: Record<
  FramePreset,
  { paper: string; frame: string; accent: string; detail: string; text: string; dark?: boolean }
> = {
  Classic: { paper: "#ffffff", frame: "#0f4c5c", accent: "#c89b3c", detail: "#7f1d32", text: "#0f172a" },
  Stripes: { paper: "#fffef8", frame: "#1e3a8a", accent: "#eab308", detail: "#1d4ed8", text: "#0f172a" },
  Dots: { paper: "#fdf4ff", frame: "#6b21a8", accent: "#d946ef", detail: "#7e22ce", text: "#1e1b4b" },
  Rounded: { paper: "#f0fdf4", frame: "#065f46", accent: "#10b981", detail: "#047857", text: "#064e3b" },
  Minimal: { paper: "#ffffff", frame: "#111827", accent: "#475569", detail: "#111827", text: "#111827" },
  "Academy Gold": { paper: "#0f2140", frame: "#d9a940", accent: "#f3d27a", detail: "#f3d27a", text: "#f8fafc", dark: true },
  "Heritage Gold": { paper: "#3d1832", frame: "#d9a940", accent: "#f3d27a", detail: "#f3d27a", text: "#fff7fb", dark: true },
  "No frame": { paper: "#ffffff", frame: "#1e3a8a", accent: "#eab308", detail: "#3b82f6", text: "#0f172a" },
};

function DefaultSchoolCrest({
  frameColor,
  accentColor,
  detailColor,
  className = "w-24 h-24",
}: {
  frameColor: string;
  accentColor: string;
  detailColor: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 120 130" className={className} aria-hidden="true">
      {/* Crown */}
      <path d="M30 28 L34 10 L49 20 L60 6 L71 20 L86 10 L90 28 Z" fill={accentColor} />
      {/* Outer Shield */}
      <path d="M22 32 H98 V68 C98 92 78 106 60 114 C42 106 22 92 22 68 Z" fill="#ffffff" stroke={frameColor} strokeWidth="6" />
      <path d="M30 40 H90 V66 C90 85 74 96 60 103 C46 96 30 85 30 66 Z" fill="none" stroke={accentColor} strokeWidth="1.8" />
      {/* Flame / Leaf */}
      <path d="M60 44 C66 52 67 62 60 69 C53 62 54 52 60 44 Z" fill={detailColor} />
      {/* Open Book */}
      <path d="M38 72 C48 69 56 71 60 76 C64 71 72 69 82 72 V88 C72 85 64 87 60 92 C56 87 48 85 38 88 Z" fill={frameColor} />
      <path d="M41 75 C49 73 55 74 59 78 V88 C55 85 49 84 41 86 Z" fill="#ffffff" />
      <path d="M79 75 C71 73 65 74 61 78 V88 C65 85 71 84 79 86 Z" fill="#ffffff" />
      {/* Bottom Ribbon */}
      <path d="M18 99 Q60 120 102 99 L96 113 Q60 132 24 113 Z" fill={detailColor} />
    </svg>
  );
}

export function SchoolLogoLabelsScreen({ isTrial, onRequestUpgrade, onPreviewA4 }: SchoolLogoLabelsScreenProps) {
  const [templateName, setTemplateName] = useState("Royal College Standard");
  const [savedNames, setSavedNames] = useState<string[]>(["Royal College Standard"]);
  const [frame, setFrame] = useState<FramePreset>("Classic");
  const [logoUrl, setLogoUrl] = useState("");
  const [showLogo, setShowLogo] = useState(true);
  const [logoRight, setLogoRight] = useState(false);
  const [logoSize, setLogoSize] = useState(145);
  const [schoolName, setSchoolName] = useState("SCHOOL NAME");
  const [secondLine, setSecondLine] = useState("TOWN · SRI LANKA");
  const [titleSize, setTitleSize] = useState(28);
  const [rows, setRows] = useState<string[]>(["Name", "Grade / Class", "Subject"]);
  const [lineStyle, setLineStyle] = useState<"solid" | "dotted" | "dashed" | "none">("solid");
  const [textSize, setTextSize] = useState(23);
  const [copies, setCopies] = useState(8);

  const [showOuterBorder, setShowOuterBorder] = useState(true);
  const [showInnerBorder, setShowInnerBorder] = useState(true);
  const [showCorners, setShowCorners] = useState(true);
  const [showDivider, setShowDivider] = useState(true);

  const [frameColor, setFrameColor] = useState(PRESET_STYLES.Classic.frame);
  const [accentColor, setAccentColor] = useState(PRESET_STYLES.Classic.accent);
  const [detailColor, setDetailColor] = useState(PRESET_STYLES.Classic.detail);
  const [textColor, setTextColor] = useState(PRESET_STYLES.Classic.text);
  const [paperColor, setPaperColor] = useState(PRESET_STYLES.Classic.paper);

  const applyPreset = (p: FramePreset) => {
    setFrame(p);
    const s = PRESET_STYLES[p];
    setFrameColor(s.frame);
    setAccentColor(s.accent);
    setDetailColor(s.detail);
    setTextColor(s.text);
    setPaperColor(s.paper);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const buildDesign = (): StickerDesign => ({
    id: `school-logo-${Date.now()}`,
    title: templateName,
    mode: "sticker",
    templateId: `school-logo-${frame.toLowerCase().replace(/\s+/g, "-")}`,
    language: "English",
    studentName: rows[0] || "Name",
    studentNameEn: "",
    schoolName,
    schoolNameEn: schoolName,
    grade: rows[1] || "Grade / Class",
    classDivision: "No class",
    gradeFormat: "Grade 05 - A",
    showClassDivision: false,
    copies,
    widthMm: 90,
    heightMm: 50,
    bgFillStyle: "solid",
    bgColor: paperColor,
    bgColor2: paperColor,
    borderColor: frameColor,
    borderThicknessMm: frame === "No frame" || !showOuterBorder ? 0 : 1.4,
    borderStyle: frame === "No frame" || !showOuterBorder ? "none" : "solid",
    borderRadiusPx: frame === "Rounded" ? 18 : 8,
    accentColor,
    pattern: frame === "Dots" ? "dots" : frame === "Stripes" ? "stripes" : "none",
    decorations:
      showLogo && logoUrl
        ? [{ id: "sch-logo", src: logoUrl, x: logoRight ? 84 : 18, y: 50, size: Math.min(72, Math.round(logoSize / 3.2)), rotation: 0, zIndex: 2 }]
        : [],
    subjects: [{ id: "sl-1", name: rows[2] || "Subject", medium: "English", copies }],
    fields: {
      school: createDefaultField("school", "School", schoolName, {
        x: showLogo && !logoRight ? 34 : 8,
        y: 12,
        boxWidth: showLogo ? 60 : 84,
        fontSize: Math.round(titleSize * 0.55),
        color: frameColor,
        align: "center",
      }),
      name: createDefaultField("name", "Row 1", `${rows[0] || "Name"}: __________________`, {
        x: showLogo && !logoRight ? 34 : 8,
        y: 38,
        boxWidth: showLogo ? 60 : 84,
        fontSize: Math.round(textSize * 0.48),
        color: textColor,
      }),
      grade: createDefaultField("grade", "Row 2", `${rows[1] || "Grade"}: __________________`, {
        x: showLogo && !logoRight ? 34 : 8,
        y: 56,
        boxWidth: showLogo ? 60 : 84,
        fontSize: Math.round(textSize * 0.48),
        color: textColor,
      }),
      subject: createDefaultField("subject", "Row 3", `${rows[2] || "Subject"}: __________________`, {
        x: showLogo && !logoRight ? 34 : 8,
        y: 74,
        boxWidth: showLogo ? 60 : 84,
        fontSize: Math.round(textSize * 0.48),
        color: textColor,
      }),
      extra1: createDefaultField("extra1", "Extra", "", { visible: false }),
      extra2: createDefaultField("extra2", "Extra", "", { visible: false }),
      extra3: createDefaultField("extra3", "Extra", "", { visible: false }),
    },
    updatedAt: Date.now(),
  });

  const handleExportPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("PDF export requires Full Access");
      return;
    }
    const d = buildDesign();
    const queue = Array.from({ length: copies }, () => ({ design: d }));
    await exportA4StickersPDF(queue, { orientation: "portrait", marginMm: 10, gapMm: 4 }, `${templateName.replace(/\s+/g, "_")}.pdf`);
  };

  const renderLabelPreview = (
    pName: FramePreset,
    colors: { paper: string; frame: string; accent: string; detail: string; text: string },
    compact = false
  ) => (
    <div
      className={`relative overflow-hidden flex items-center gap-3 ${compact ? "p-2.5 h-[88px]" : "p-5 min-h-[224px]"}`}
      style={{
        backgroundColor: colors.paper,
        backgroundImage:
          pName === "Dots"
            ? `radial-gradient(${colors.accent}44 1.5px, transparent 1.5px)`
            : pName === "Stripes"
              ? `repeating-linear-gradient(0deg, ${colors.accent}22, ${colors.accent}22 4px, transparent 4px, transparent 14px)`
              : undefined,
        backgroundSize: pName === "Dots" ? "12px 12px" : undefined,
        borderColor: colors.frame,
        borderWidth: pName === "No frame" || (!compact && !showOuterBorder) ? 0 : compact ? "2.5px" : pName === "Minimal" ? "1.5px" : "4px",
        borderStyle: "solid",
        borderRadius: pName === "Rounded" ? "18px" : "10px",
        boxShadow: compact
          ? "0 3px 10px -4px rgba(15,23,42,0.22)"
          : "0 0 0 3px #fff, 0 10px 26px -8px rgba(15,23,42,0.25)",
        flexDirection: logoRight && !compact ? "row-reverse" : "row",
      }}
    >
      {/* Inner hairline border */}
      {pName !== "No frame" && (compact || showInnerBorder) && (
        <div
          className="pointer-events-none absolute inset-[5px] rounded-[6px]"
          style={{ border: `1px solid ${colors.detail}80` }}
        />
      )}

      {/* Gold corner lines (Classic / Academy / Heritage) */}
      {(pName === "Classic" || pName === "Academy Gold" || pName === "Heritage Gold") && (compact || showCorners) && (
        <>
          <div className="pointer-events-none absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2" style={{ borderColor: colors.accent }} />
          <div className="pointer-events-none absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2" style={{ borderColor: colors.accent }} />
          <div className="pointer-events-none absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2" style={{ borderColor: colors.accent }} />
          <div className="pointer-events-none absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2" style={{ borderColor: colors.accent }} />
        </>
      )}

      {showLogo && (
        <div className="shrink-0 flex items-center justify-center relative z-10">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="School Logo"
              className={compact ? "w-11 h-11 object-contain" : "object-contain"}
              style={compact ? undefined : { width: `${Math.round(logoSize * 0.65)}px`, height: `${Math.round(logoSize * 0.65)}px` }}
            />
          ) : (
            <DefaultSchoolCrest
              frameColor={colors.frame}
              accentColor={colors.accent}
              detailColor={colors.detail}
              className={compact ? "w-11 h-12" : "w-28 h-30"}
            />
          )}
        </div>
      )}

      <div className="flex-1 min-w-0 z-10 space-y-1.5">
        <div className="text-center">
          <p
            className="font-extrabold tracking-wide leading-tight truncate"
            style={{ color: colors.frame, fontSize: compact ? "8px" : `${Math.round(titleSize * 0.62)}px`, fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {schoolName}
          </p>
          {secondLine && (
            <p className={compact ? "text-[5.5px] font-bold" : "text-[11px] font-bold tracking-widest"} style={{ color: colors.detail }}>
              {secondLine}
            </p>
          )}
          {(compact || showDivider) && (
            <div className="flex items-center gap-1.5 justify-center mt-0.5">
              <span className="h-[1px] flex-1 max-w-[40px]" style={{ background: colors.accent }} />
              <span className={compact ? "text-[5px]" : "text-[9px]"} style={{ color: colors.accent }}>◆</span>
              <span className="h-[1px] flex-1 max-w-[40px]" style={{ background: colors.accent }} />
            </div>
          )}
        </div>

        <div className={compact ? "space-y-1 pt-0.5" : "space-y-2.5 pt-1"}>
          {rows.slice(0, compact ? 3 : rows.length).map((r, i) => {
            const isGoldPill = (pName === "Academy Gold" || pName === "Heritage Gold") && i === rows.length - 1;
            if (isGoldPill) {
              return (
                <div
                  key={i}
                  className={`rounded-full text-center font-extrabold ${compact ? "py-0.5 text-[6px]" : "py-1 text-xs"}`}
                  style={{ background: colors.accent, color: colors.paper }}
                >
                  {r}
                </div>
              );
            }
            return (
              <div
                key={i}
                className="flex items-end gap-1.5"
                style={{ color: colors.text, fontSize: compact ? "6px" : `${Math.round(textSize * 0.54)}px` }}
              >
                <span className="font-bold shrink-0">{r}:</span>
                {lineStyle !== "none" && (
                  <span
                    className="flex-1 mb-0.5"
                    style={{
                      borderBottomWidth: "1px",
                      borderBottomStyle: lineStyle,
                      borderBottomColor: colors.text,
                      opacity: 0.7,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            INSTITUTIONAL CREST &amp; GOLD FOIL
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">School logo labels · පාසල් ලාංඡන ස්ටිකර්</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
          >
            {savedNames.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => !savedNames.includes(templateName) && setSavedNames([...savedNames, templateName])}
            className="inline-flex items-center gap-1 px-3 h-9 rounded-xl border border-[var(--line-blue)] font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <input
            type="number"
            min={1}
            max={40}
            value={copies}
            onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))}
            className="w-14 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-center font-bold"
          />
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1 px-3 h-9 rounded-xl border border-[var(--line-blue)] font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
          <button
            type="button"
            onClick={() => onPreviewA4(buildDesign())}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-[var(--primary-blue)] text-white font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Preview A4
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Live Hero Preview + 8 Visual Frame Presets */}
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <h2 className="text-sm font-bold">Live Label Preview · {frame} (90 × 50 mm)</h2>
            {renderLabelPreview(frame, { paper: paperColor, frame: frameColor, accent: accentColor, detail: detailColor, text: textColor })}
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <h3 className="text-xs font-bold">Frame Styles · 8</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(Object.keys(PRESET_STYLES) as FramePreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`rounded-xl p-1 text-center cursor-pointer transition-all ${
                    frame === p ? "ring-2 ring-blue-500 ring-offset-2 ring-offset-[var(--surface)]" : "hover:scale-[1.02]"
                  }`}
                >
                  {renderLabelPreview(p, PRESET_STYLES[p], true)}
                  <p className="text-[10.5px] font-bold mt-1 truncate">{p}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="xl:col-span-5 space-y-4 text-xs">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload crest / logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showLogo} onChange={(e) => setShowLogo(e.target.checked)} /> Show crest
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={logoRight} onChange={(e) => setLogoRight(e.target.checked)} /> Right side
              </label>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showOuterBorder} onChange={(e) => setShowOuterBorder(e.target.checked)} /> Outer border
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showInnerBorder} onChange={(e) => setShowInnerBorder(e.target.checked)} /> Inner border
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showCorners} onChange={(e) => setShowCorners(e.target.checked)} /> Corners
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showDivider} onChange={(e) => setShowDivider(e.target.checked)} /> Title divider
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[var(--muted)] mb-1">School name</label>
                <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Town / Second line</label>
                <input type="text" value={secondLine} onChange={(e) => setSecondLine(e.target.value)} className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Logo size</label>
                <input type="range" min={80} max={210} value={logoSize} onChange={(e) => setLogoSize(Number(e.target.value))} className="w-full accent-[var(--primary-blue)]" />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Title size</label>
                <input type="range" min={18} max={38} value={titleSize} onChange={(e) => setTitleSize(Number(e.target.value))} className="w-full accent-[var(--primary-blue)]" />
              </div>
            </div>

            <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold">Label rows</span>
                <button
                  type="button"
                  onClick={() => setRows([...rows, "Class Teacher"])}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--surface-input)] border border-[var(--line-blue)] font-semibold cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add row
                </button>
              </div>
              {rows.map((r, i) => (
                <div key={i} className="flex gap-1.5">
                  <input
                    type="text"
                    value={r}
                    onChange={(e) => setRows(rows.map((old, idx) => (idx === i ? e.target.value : old)))}
                    className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setRows(rows.filter((_, idx) => idx !== i))}
                      className="p-1.5 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex items-center gap-2">
                <select
                  value={lineStyle}
                  onChange={(e) => setLineStyle(e.target.value as typeof lineStyle)}
                  className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  <option value="solid">Solid lines</option>
                  <option value="dotted">Dotted lines</option>
                  <option value="dashed">Dashed lines</option>
                  <option value="none">No lines</option>
                </select>
                <input
                  type="range"
                  min={16}
                  max={34}
                  value={textSize}
                  onChange={(e) => setTextSize(Number(e.target.value))}
                  className="flex-1 accent-[var(--primary-blue)]"
                />
              </div>
            </div>

            <div className="border-t border-[var(--line-blue)] pt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <ColorWell label="Frame" value={frameColor} onChange={setFrameColor} compact />
              <ColorWell label="Accent" value={accentColor} onChange={setAccentColor} compact />
              <ColorWell label="Detail" value={detailColor} onChange={setDetailColor} compact />
              <ColorWell label="Text" value={textColor} onChange={setTextColor} compact />
              <ColorWell label="Paper" value={paperColor} onChange={setPaperColor} compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
