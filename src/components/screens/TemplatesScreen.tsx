"use client";

import React, { useMemo, useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { ALL_TEMPLATES, FEATURED_TEMPLATES } from "@/lib/templates";
import { StickerTemplate } from "@/lib/types";
import { Copy, Heart, Plus, Search, Sparkles } from "lucide-react";

interface TemplatesScreenProps {
  customTemplates: StickerTemplate[];
  onChooseTemplate: (tpl: StickerTemplate) => void;
  onApplyToCurrent: (tpl: StickerTemplate) => void;
  onDuplicateTemplate: (tpl: StickerTemplate) => void;
  onNewBlankBW: () => void;
}

const CATEGORIES = [
  "All",
  "Premium Reference Designs",
  "Existing templates",
  "New Designs",
  "Kawaii School Labels",
  "Name stickers",
  "Notebook covers",
  "My Saved Templates",
];

export function TemplatesScreen({
  customTemplates,
  onChooseTemplate,
  onApplyToCurrent,
  onDuplicateTemplate,
  onNewBlankBW,
}: TemplatesScreenProps) {
  const [activeCat, setActiveCat] = useState("All");
  const [query, setQuery] = useState("");
  const [favs, setFavs] = useState<string[]>([]);
  const [limit, setLimit] = useState(32);

  const combined = useMemo(() => [...customTemplates, ...ALL_TEMPLATES], [customTemplates]);

  const filtered = useMemo(() => {
    let list = combined;
    if (activeCat === "My Saved Templates") {
      list = customTemplates;
    } else if (activeCat !== "All") {
      list = combined.filter((t) => t.category === activeCat);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((t) => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    return list;
  }, [combined, customTemplates, activeCat, query]);

  const getAssetSrc = (id?: string) => (id ? BUILT_IN_ASSETS.find((a) => a.id === id)?.src : "");

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">TEMPLATES GALLERY</p>
          <h1 className="text-xl font-extrabold mt-0.5">Choose their favourite</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {combined.length} sticker & notebook cover templates ready to customize
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNewBlankBW}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Blank black & white sticker
          </button>
          <button
            type="button"
            onClick={() => onChooseTemplate(FEATURED_TEMPLATES[0])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            + New template
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a style..."
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-9 pr-3 text-xs outline-none focus:border-[var(--primary-blue)]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCat(cat);
                setLimit(32);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                activeCat === cat
                  ? "bg-[var(--primary-blue)] text-white"
                  : "bg-[var(--surface-input)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {cat}
              {cat === "My Saved Templates" && ` (${customTemplates.length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.slice(0, limit).map((tpl) => {
          const isFav = favs.includes(tpl.id);
          const assetSrc = getAssetSrc(tpl.assetIds[0]);
          return (
            <div
              key={tpl.id}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-col justify-between gap-3 hover:border-[var(--primary-blue)] transition-colors"
            >
              <div>
                <div
                  className="h-36 rounded-xl border-2 flex items-center justify-center gap-2.5 px-2.5 relative overflow-hidden"
                  style={{
                    background:
                      tpl.bgFillStyle === "gradient"
                        ? `linear-gradient(135deg, ${tpl.bgColor}, ${tpl.bgColor2})`
                        : tpl.bgColor,
                    borderColor: tpl.borderColor,
                    borderStyle: tpl.borderStyle === "none" ? "solid" : tpl.borderStyle,
                    boxShadow: "0 0 0 2px #fff, 0 6px 14px -6px rgba(15,23,42,0.2)",
                  }}
                >
                  {assetSrc && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={assetSrc}
                      alt={tpl.name}
                      className={`w-28 h-28 object-contain shrink-0 ${tpl.category === "Notebook covers" ? "rounded-md shadow-xs" : "drop-shadow-[0_6px_10px_rgba(15,23,42,0.18)]"}`}
                    />
                  )}
                  <div className="min-w-0 flex-1 text-center">
                    <p className="text-sm font-black truncate" style={{ color: tpl.textColor }}>
                      Student Name
                    </p>
                    <p className="text-[13px] font-extrabold truncate mt-0.5" style={{ color: tpl.accentColor }}>
                      Mathematics
                    </p>
                    <p className="text-[11px] font-bold opacity-85 truncate mt-0.5" style={{ color: tpl.textColor }}>
                      Grade 05 - A
                    </p>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2 mt-3">
                  <div>
                    <p className="text-sm font-bold">{tpl.name}</p>
                    <p className="text-[11px] text-[var(--muted)]">
                      {tpl.category} · {tpl.widthMm} × {tpl.heightMm} mm
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setFavs((f) => (isFav ? f.filter((x) => x !== tpl.id) : [...f, tpl.id]))}
                      title="Favourite template"
                      className={`p-1.5 rounded-lg border border-[var(--line-blue)] ${
                        isFav ? "text-rose-500 bg-rose-50" : "text-[var(--muted)]"
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-current" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateTemplate(tpl)}
                      title="Duplicate template"
                      className="p-1.5 rounded-lg border border-[var(--line-blue)] text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onChooseTemplate(tpl)}
                  className="flex-1 py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold cursor-pointer"
                >
                  Choose
                </button>
                <button
                  type="button"
                  onClick={() => onApplyToCurrent(tpl)}
                  className="px-3 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-semibold cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length > limit && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setLimit((l) => l + 32)}
            className="px-5 py-2.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] hover:border-[var(--primary-blue)] text-xs font-bold cursor-pointer"
          >
            Show more templates ({filtered.length - limit} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
