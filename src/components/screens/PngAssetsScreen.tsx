"use client";

import React, { useMemo, useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { ArtAsset } from "@/lib/types";
import { Plus, Search, Trash2, Upload } from "lucide-react";

interface PngAssetsScreenProps {
  customAssets: ArtAsset[];
  onAddCustomAsset: (asset: ArtAsset) => void;
  onDeleteCustomAsset: (id: string) => void;
  onAddToSticker: (asset: ArtAsset, pos: { x: number; y: number }) => void;
}

const CATEGORIES = ["All art", "Cartoon", "Flowers", "Animals", "Nature", "School", "Sports", "Space", "Vehicles", "Subjects", "Custom"];

const POSITIONS = [
  { label: "Top Left", x: 14, y: 22 },
  { label: "Top Right", x: 86, y: 22 },
  { label: "Bottom Left", x: 14, y: 78 },
  { label: "Bottom Right", x: 86, y: 78 },
  { label: "Top Centre", x: 50, y: 20 },
  { label: "Bottom Centre", x: 50, y: 80 },
  { label: "Centre", x: 50, y: 50 },
];

export function PngAssetsScreen({
  customAssets,
  onAddCustomAsset,
  onDeleteCustomAsset,
  onAddToSticker,
}: PngAssetsScreenProps) {
  const [cat, setCat] = useState("All art");
  const [query, setQuery] = useState("");
  const [placedMsg, setPlacedMsg] = useState("");

  const combined = useMemo(() => [...customAssets, ...BUILT_IN_ASSETS], [customAssets]);

  const filtered = useMemo(() => {
    let list = combined;
    if (cat !== "All art") {
      list = list.filter((a) => a.category === cat);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((a) => a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q));
    }
    return list;
  }, [combined, cat, query]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onAddCustomAsset({
        id: `custom-art-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, ""),
        category: "Custom",
        src: reader.result as string,
        builtIn: false,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">YOUR PERSONAL ART DRAWER</p>
          <h1 className="text-xl font-extrabold mt-0.5">PNG assets</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {combined.length} transparent illustrations · click any position to place straight onto your active sticker
          </p>
        </div>

        <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          Upload artwork
          <input type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
        </label>
      </div>

      {placedMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {placedMsg}
        </div>
      )}

      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search art..."
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-9 pr-3 text-xs outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                cat === c ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--surface-input)] text-[var(--muted)]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((asset) => (
          <div
            key={asset.id}
            className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3"
          >
            <div className="checkerboard-bg h-28 rounded-xl flex items-center justify-center p-2 relative border border-[var(--line-blue)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset.src} alt={asset.name} className="max-h-20 max-w-full object-contain" />
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-semibold">
                {asset.builtIn ? asset.category : "Custom"}
              </span>
              {!asset.builtIn && (
                <button
                  type="button"
                  onClick={() => onDeleteCustomAsset(asset.id)}
                  className="absolute top-2 right-2 p-1 rounded bg-white/90 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div>
              <p className="text-xs font-bold truncate">{asset.name}</p>
            </div>

            <div className="flex flex-wrap gap-1">
              {POSITIONS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    onAddToSticker(asset, { x: p.x, y: p.y });
                    setPlacedMsg(`Added "${asset.name}" to ${p.label} of your active sticker!`);
                  }}
                  className="px-2 py-0.5 rounded bg-[var(--surface-input)] border border-[var(--line-blue)] hover:border-[var(--primary-blue)] text-[10px] font-medium cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToSticker(asset, { x: 15, y: 50 });
                setPlacedMsg(`Added "${asset.name}" to your active sticker!`);
              }}
              className="w-full py-1.5 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-dark)] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add to sticker
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
