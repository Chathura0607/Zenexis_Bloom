"use client";

import React, { useMemo, useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { ENGLISH_FONTS, SINHALA_FONTS } from "@/lib/singlish";
import { CustomPrintDesign } from "@/lib/types";
import { Printer, Save } from "lucide-react";

interface CustomPrintStudioScreenProps {
  savedCustomPrints: CustomPrintDesign[];
  isTrial: boolean;
  onSaveCustomPrint: (c: CustomPrintDesign) => void;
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

export function CustomPrintStudioScreen({
  savedCustomPrints,
  isTrial,
  onSaveCustomPrint,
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

  const handlePrint = () => {
    if (isTrial) {
      onRequestUpgrade("Printing custom stickers requires Full Access");
      return;
    }
    window.print();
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
                <button
                  type="button"
                  onClick={() => setActiveTool(item.tool)}
                  className="w-full py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
                >
                  Open
                </button>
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

            <div className="flex gap-2 pt-2">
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
                <Save className="w-3.5 h-3.5" /> Save Set
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 py-2.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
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
                      className="flex items-center justify-center border-2 font-extrabold text-center p-1"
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
                        <span className="text-sm leading-tight">{it.label}</span>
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
