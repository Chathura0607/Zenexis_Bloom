"use client";

import React, { useMemo, useState } from "react";
import { SINHALA_FONTS } from "@/lib/singlish";
import { ColorWell } from "../ColorWell";
import { Printer } from "lucide-react";

interface SinhalaHodiyaScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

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

export function SinhalaHodiyaScreen({ isTrial, onRequestUpgrade }: SinhalaHodiyaScreenProps) {
  const [selected, setSelected] = useState<string[]>([...VOWELS_20, ...CONSONANTS_41, ...PILLI_16]);
  const [customInput, setCustomInput] = useState("");
  const [customLetters, setCustomLetters] = useState<string[]>([]);
  const [includeNumerals, setIncludeNumerals] = useState(false);
  const [includeEnglish, setIncludeEnglish] = useState(false);
  const [font, setFont] = useState("Noto Sans Sinhala");
  const [fontSize, setFontSize] = useState(28);
  const [tileShape, setTileShape] = useState<"Rounded" | "Square" | "Circle">("Rounded");
  const [textColor, setTextColor] = useState("#1e293b");
  const [tileBg, setTileBg] = useState("#f8fafc");
  const [cols, setCols] = useState(8);
  const [tileGapMm, setTileGapMm] = useState(4);
  const [tileSizeMm, setTileSizeMm] = useState(18);

  const toggle = (ch: string) => {
    setSelected((prev) => (prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch]));
  };

  const finalLetters = useMemo(() => {
    const base = [...selected, ...customLetters];
    if (includeNumerals) base.push(...SINHALA_NUMERALS);
    if (includeEnglish) base.push(...EN_ALPHA);
    return base;
  }, [selected, customLetters, includeNumerals, includeEnglish]);

  const handlePrint = () => {
    if (isTrial) {
      onRequestUpgrade("Printing Sinhala Hodiya sheets requires Full Access");
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">77 LETTERS + PILLI</p>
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
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print selected ({finalLetters.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="no-print xl:col-span-6 space-y-4">
          {[
            { title: "ස්වර අකුරු · Vowels (20)", items: VOWELS_20 },
            { title: "ව්‍යංජන අකුරු · Consonants (41)", items: CONSONANTS_41 },
            { title: "පිලි සහ අකුරු සංයෝජන (16)", items: PILLI_16 },
          ].map((grp) => (
            <div key={grp.title} className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2.5">
              <p className="text-xs font-bold">{grp.title}</p>
              <div className="flex flex-wrap gap-1.5">
                {grp.items.map((ch, idx) => {
                  const active = selected.includes(ch);
                  return (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      onClick={() => toggle(ch)}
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
                Add typed letters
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

          {/* Layout & Style Controls */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 grid grid-cols-2 gap-3 text-xs">
            <div>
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
            <div>
              <label className="block text-[var(--muted)] mb-1">Font size ({fontSize}px)</label>
              <input type="range" min={12} max={56} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="block text-[var(--muted)] mb-1">Columns ({cols})</label>
              <input type="range" min={2} max={12} value={cols} onChange={(e) => setCols(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="block text-[var(--muted)] mb-1">Tile size ({tileSizeMm}mm)</label>
              <input type="range" min={10} max={30} value={tileSizeMm} onChange={(e) => setTileSizeMm(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="block text-[var(--muted)] mb-1">Spacing ({tileGapMm}mm)</label>
              <input type="range" min={1} max={15} value={tileGapMm} onChange={(e) => setTileGapMm(Number(e.target.value))} className="w-full" />
            </div>
            <ColorWell label="Text colour" value={textColor} onChange={setTextColor} compact />
            <ColorWell label="Tile fill" value={tileBg} onChange={setTileBg} compact />
          </div>
        </div>

        {/* Live A4 Worksheet Preview */}
        <div className="xl:col-span-6">
          <div className="print-only-sheet rounded-2xl bg-white text-slate-900 border border-slate-300 p-6 shadow-md">
            <div className="border-b pb-2 mb-4 flex justify-between items-center">
              <h2 className="text-base font-extrabold">සිංහල හෝඩිය · Sinhala Hodiya</h2>
              <span className="text-xs text-slate-500">{finalLetters.length} letters</span>
            </div>
            <div
              className="grid justify-center"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                gap: `${tileGapMm * 2.5}px`,
              }}
            >
              {finalLetters.map((ch, i) => (
                <div
                  key={`${ch}-${i}`}
                  className="flex items-center justify-center border border-slate-300 font-bold"
                  style={{
                    fontFamily: `"${font}", "Noto Sans Sinhala", sans-serif`,
                    fontSize: `${fontSize}px`,
                    color: textColor,
                    backgroundColor: tileBg,
                    minHeight: `${tileSizeMm * 2.4}px`,
                    borderRadius: tileShape === "Circle" ? "9999px" : tileShape === "Rounded" ? "10px" : "2px",
                  }}
                >
                  {ch}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
