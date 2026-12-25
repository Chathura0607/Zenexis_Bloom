"use client";

import React from "react";
import { SavedDesign } from "@/lib/types";
import { StickerCanvas } from "../StickerCanvas";
import { Copy, Download, Edit3, Heart, Trash2, Upload } from "lucide-react";

interface DesignsLibraryScreenProps {
  mode: "recent" | "saved";
  designs: SavedDesign[];
  onOpenDesign: (d: SavedDesign) => void;
  onToggleFav: (id: string) => void;
  onRename: (id: string, newTitle: string) => void;
  onDuplicate: (d: SavedDesign) => void;
  onDelete: (id: string) => void;
  onImportJson: (d: SavedDesign) => void;
}

export function DesignsLibraryScreen({
  mode,
  designs,
  onOpenDesign,
  onToggleFav,
  onRename,
  onDuplicate,
  onDelete,
  onImportJson,
}: DesignsLibraryScreenProps) {
  const list = mode === "recent" ? designs.slice(0, 10) : designs;

  const handleExport = (d: SavedDesign) => {
    const blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${d.title.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as SavedDesign;
        if (parsed && parsed.design) {
          onImportJson({
            ...parsed,
            id: `imported-${Date.now()}`,
            updatedAt: Date.now(),
          });
        }
      } catch {
        alert("Invalid design JSON file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">LOCAL LIBRARY</p>
          <h1 className="text-xl font-extrabold mt-0.5">
            {mode === "recent" ? "Recent designs" : "Saved designs"}
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Private to this browser · your latest 10 show in Recent designs.
          </p>
        </div>

        <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-bold cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          Import design JSON
          <input type="file" accept="application/json" onChange={handleImport} className="sr-only" />
        </label>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--line-blue)] p-12 text-center text-sm text-[var(--muted)]">
          No designs saved yet. Create a sticker and click &ldquo;Save design&rdquo; to store it here.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3"
            >
              <div
                onClick={() => onOpenDesign(item)}
                className="flex justify-center p-3 rounded-xl bg-[var(--surface-input)] cursor-pointer hover:opacity-95"
              >
                <StickerCanvas design={item.design} widthPx={260} />
              </div>

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{item.title}</p>
                  <p className="text-[11px] text-[var(--muted)]">
                    {item.design.widthMm} × {item.design.heightMm} mm ·{" "}
                    {new Date(item.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFav(item.id)}
                  className={`p-1.5 rounded-lg border border-[var(--line-blue)] cursor-pointer ${
                    item.isFavourite ? "text-rose-500 bg-rose-50" : "text-[var(--muted)]"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${item.isFavourite ? "fill-current" : ""}`} />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenDesign(item)}
                  className="flex-1 py-1.5 rounded-lg bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const name = prompt("Rename design:", item.title);
                    if (name && name.trim()) onRename(item.id, name.trim());
                  }}
                  title="Rename"
                  className="p-1.5 rounded-lg border border-[var(--line-blue)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicate(item)}
                  title="Duplicate"
                  className="p-1.5 rounded-lg border border-[var(--line-blue)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleExport(item)}
                  title="Export JSON"
                  className="p-1.5 rounded-lg border border-[var(--line-blue)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  title="Delete"
                  className="p-1.5 rounded-lg border border-[var(--line-blue)] text-rose-500 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
