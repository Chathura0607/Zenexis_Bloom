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

type FramePreset = "Classic" | "Stripes" | "Dots" | "Rounded" | "Minimal" | "No frame";
type ShapeKind = "Circle" | "Square" | "Diamond" | "Star" | "Stripe" | "Dots" | "Triangle";

interface AddedShape {
  id: string;
  kind: ShapeKind;
  x: number;
  y: number;
}

export function SchoolLogoLabelsScreen({ isTrial, onRequestUpgrade, onPreviewA4 }: SchoolLogoLabelsScreenProps) {
  const [templateName, setTemplateName] = useState("Royal College Standard");
  const [savedNames, setSavedNames] = useState<string[]>(["Royal College Standard"]);
  const [frame, setFrame] = useState<FramePreset>("Classic");
  const [logoUrl, setLogoUrl] = useState("");
  const [showLogo, setShowLogo] = useState(true);
  const [logoRight, setLogoRight] = useState(false);
  const [logoSize, setLogoSize] = useState(140);
  const [schoolName, setSchoolName] = useState("ROYAL COLLEGE");
  const [secondLine, setSecondLine] = useState("COLOMBO 07 · SRI LANKA");
  const [titleSize, setTitleSize] = useState(28);
  const [rows, setRows] = useState<string[]>(["Name", "Grade / Class", "Subject"]);
  const [lineStyle, setLineStyle] = useState<"solid" | "dotted" | "dashed" | "none">("dotted");
  const [textSize, setTextSize] = useState(24);
  const [copies, setCopies] = useState(8);

  const [frameColor, setFrameColor] = useState("#1e3a8a");
  const [accentColor, setAccentColor] = useState("#eab308");
  const [detailColor, setDetailColor] = useState("#3b82f6");
  const [textColor, setTextColor] = useState("#0f172a");
  const [paperColor, setPaperColor] = useState("#ffffff");

  const [shapes, setShapes] = useState<AddedShape[]>([]);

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
    templateId: "school-logo",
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
    heightMm: 48,
    bgFillStyle: "solid",
    bgColor: paperColor,
    bgColor2: paperColor,
    borderColor: frameColor,
    borderThicknessMm: frame === "No frame" ? 0 : 1.4,
    borderStyle: frame === "No frame" ? "none" : "solid",
    borderRadiusPx: frame === "Rounded" ? 18 : 8,
    accentColor,
    pattern: frame === "Dots" ? "dots" : frame === "Stripes" ? "stripes" : "none",
    decorations:
      showLogo && logoUrl
        ? [{ id: "sch-logo", src: logoUrl, x: logoRight ? 84 : 16, y: 50, size: Math.min(72, Math.round(logoSize / 4)), rotation: 0, zIndex: 2 }]
        : [],
    subjects: [{ id: "sl-1", name: rows[2] || "Subject", medium: "English", copies }],
    fields: {
      school: createDefaultField("school", "School", schoolName, {
        x: showLogo && !logoRight ? 28 : 8,
        y: 12,
        boxWidth: showLogo ? 64 : 84,
        fontSize: Math.round(titleSize * 0.55),
        color: frameColor,
        align: "center",
      }),
      name: createDefaultField("name", "Row 1", `${rows[0] || "Name"}: __________________`, {
        x: showLogo && !logoRight ? 28 : 8,
        y: 38,
        boxWidth: showLogo ? 64 : 84,
        fontSize: Math.round(textSize * 0.5),
        color: textColor,
      }),
      grade: createDefaultField("grade", "Row 2", `${rows[1] || "Grade"}: __________________`, {
        x: showLogo && !logoRight ? 28 : 8,
        y: 56,
        boxWidth: showLogo ? 64 : 84,
        fontSize: Math.round(textSize * 0.5),
        color: textColor,
      }),
      subject: createDefaultField("subject", "Row 3", `${rows[2] || "Subject"}: __________________`, {
        x: showLogo && !logoRight ? 28 : 8,
        y: 74,
        boxWidth: showLogo ? 64 : 84,
        fontSize: Math.round(textSize * 0.5),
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

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">INSTITUTIONAL BRANDING</p>
          <h1 className="text-xl font-extrabold mt-0.5">School logo labels</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
          >
            {savedNames.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              if (!savedNames.includes(templateName)) setSavedNames([...savedNames, templateName]);
            }}
            className="inline-flex items-center gap-1 px-3 h-9 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save as new
          </button>
          <div className="flex items-center gap-1 text-xs">
            <span>Copies:</span>
            <input
              type="number"
              min={1}
              max={40}
              value={copies}
              onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))}
              className="w-14 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-center font-bold"
            />
          </div>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1 px-3 h-9 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
          <button
            type="button"
            onClick={() => onPreviewA4(buildDesign())}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Preview A4
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 space-y-4">
          {/* Frame & Logo Controls */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
            <div>
              <p className="text-xs font-bold mb-2">Frame preset</p>
              <div className="flex flex-wrap gap-1.5">
                {(["Classic", "Stripes", "Dots", "Rounded", "Minimal", "No frame"] as FramePreset[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFrame(p)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      frame === p ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--surface-input)] border border-[var(--line-blue)]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--brand)] text-white text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload school logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={showLogo} onChange={(e) => setShowLogo(e.target.checked)} />
                Show logo
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={logoRight} onChange={(e) => setLogoRight(e.target.checked)} />
                Right side
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[var(--muted)] mb-1">School name</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Second line</label>
                <input
                  type="text"
                  value={secondLine}
                  onChange={(e) => setSecondLine(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Logo size ({logoSize}px)</label>
                <input
                  type="range"
                  min={60}
                  max={280}
                  value={logoSize}
                  onChange={(e) => setLogoSize(Number(e.target.value))}
                  className="w-full accent-[var(--primary-blue)]"
                />
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Title size ({titleSize}px)</label>
                <input
                  type="range"
                  min={18}
                  max={44}
                  value={titleSize}
                  onChange={(e) => setTitleSize(Number(e.target.value))}
                  className="w-full accent-[var(--primary-blue)]"
                />
              </div>
            </div>

            {/* Editable Write-in Fields */}
            <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Write-in rows</span>
                <button
                  type="button"
                  onClick={() => setRows([...rows, "Class / Year"])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary-blue)]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add field
                </button>
              </div>
              <div className="space-y-1.5">
                {rows.map((r, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={r}
                      onChange={(e) => setRows(rows.map((x, idx) => (idx === i ? e.target.value : x)))}
                      className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 text-xs"
                    />
                    {rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setRows(rows.filter((_, idx) => idx !== i))}
                        className="p-1.5 text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                <select
                  value={lineStyle}
                  onChange={(e) => setLineStyle(e.target.value as typeof lineStyle)}
                  className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  <option value="dotted">Dotted lines</option>
                  <option value="dashed">Dashed lines</option>
                  <option value="solid">Solid lines</option>
                  <option value="none">No lines</option>
                </select>
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-[var(--muted)]">Text size:</span>
                  <input
                    type="range"
                    min={16}
                    max={36}
                    value={textSize}
                    onChange={(e) => setTextSize(Number(e.target.value))}
                    className="flex-1 accent-[var(--primary-blue)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 5 ColorWells & Shapes */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <h3 className="text-sm font-bold">Palette & Shapes</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <ColorWell label="Frame" value={frameColor} onChange={setFrameColor} compact />
              <ColorWell label="Accent" value={accentColor} onChange={setAccentColor} compact />
              <ColorWell label="Detail" value={detailColor} onChange={setDetailColor} compact />
              <ColorWell label="Text" value={textColor} onChange={setTextColor} compact />
              <ColorWell label="Paper" value={paperColor} onChange={setPaperColor} compact />
            </div>

            <div className="border-t border-[var(--line-blue)] pt-3">
              <p className="text-xs font-bold mb-2">Add decorative shapes</p>
              <div className="flex flex-wrap gap-1.5">
                {(["Circle", "Square", "Diamond", "Star", "Stripe", "Dots", "Triangle"] as ShapeKind[]).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() =>
                      setShapes([...shapes, { id: `sh-${Date.now()}`, kind, x: 10 + ((shapes.length * 14) % 75), y: 18 }])
                    }
                    className="px-2.5 py-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs font-semibold cursor-pointer"
                  >
                    + {kind}
                  </button>
                ))}
                {shapes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShapes([])}
                    className="px-2.5 py-1 rounded-lg text-xs text-rose-600 font-semibold"
                  >
                    Clear shapes
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Live Label Canvas */}
        <div className="xl:col-span-6">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 sticky top-20 space-y-3">
            <h2 className="text-sm font-bold">Live School Label Preview (90 × 48 mm)</h2>
            <div
              className="relative p-5 min-h-[220px] flex items-center gap-4 overflow-hidden shadow-sm"
              style={{
                backgroundColor: paperColor,
                borderColor: frameColor,
                borderWidth: frame === "No frame" ? 0 : frame === "Minimal" ? "1.5px" : "4px",
                borderStyle: "solid",
                borderRadius: frame === "Rounded" ? "20px" : "8px",
                flexDirection: logoRight ? "row-reverse" : "row",
              }}
            >
              {shapes.map((sh) => (
                <span
                  key={sh.id}
                  style={{ left: `${sh.x}%`, top: `${sh.y}%`, color: detailColor }}
                  className="absolute text-lg opacity-50 pointer-events-none select-none"
                >
                  {sh.kind === "Star" ? "★" : sh.kind === "Circle" ? "●" : sh.kind === "Diamond" ? "◆" : sh.kind === "Triangle" ? "▲" : "■"}
                </span>
              ))}

              {showLogo && (
                <div
                  className="shrink-0 rounded-xl border border-dashed flex items-center justify-center overflow-hidden bg-white"
                  style={{
                    width: `${Math.round(logoSize * 0.52)}px`,
                    height: `${Math.round(logoSize * 0.52)}px`,
                    borderColor: accentColor,
                  }}
                >
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoUrl} alt="School Logo" className="w-full h-full object-contain p-1" />
                  ) : (
                    <span className="text-[10px] text-slate-400 text-center px-1">School Crest</span>
                  )}
                </div>
              )}

              <div className="flex-1 min-w-0 space-y-2 z-10">
                <div className="text-center border-b pb-1.5" style={{ borderColor: accentColor }}>
                  <p className="font-extrabold tracking-wide leading-tight" style={{ color: frameColor, fontSize: `${Math.round(titleSize * 0.6)}px` }}>
                    {schoolName}
                  </p>
                  {secondLine && (
                    <p className="text-[10px] font-semibold tracking-wider" style={{ color: accentColor }}>
                      {secondLine}
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-1">
                  {rows.map((r, i) => (
                    <div key={i} className="flex items-end gap-2" style={{ color: textColor, fontSize: `${Math.round(textSize * 0.52)}px` }}>
                      <span className="font-bold shrink-0">{r}:</span>
                      {lineStyle !== "none" && (
                        <span
                          className="flex-1 mb-1"
                          style={{
                            borderBottomWidth: "1.5px",
                            borderBottomStyle: lineStyle,
                            borderBottomColor: textColor,
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
