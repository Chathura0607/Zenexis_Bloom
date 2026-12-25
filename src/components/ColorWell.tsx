"use client";

import React from "react";

const SWATCHES = [
  "#1e293b",
  "#1f63b9",
  "#397b68",
  "#e11d48",
  "#ea580c",
  "#d97706",
  "#7c3aed",
  "#0891b2",
  "#16a34a",
  "#ffffff",
];

interface ColorWellProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  compact?: boolean;
}

export function ColorWell({ label, value, onChange, compact = false }: ColorWellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--muted)]">{label}</span>
        <label className="inline-flex items-center gap-1.5 cursor-pointer px-2 py-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)]">
          <span
            className="w-4 h-4 rounded-full border border-black/15 shrink-0"
            style={{ backgroundColor: value }}
          />
          <span className="text-[11px] font-mono uppercase">{value}</span>
          <input
            type="color"
            value={value.startsWith("#") ? value : "#1e293b"}
            onChange={(e) => onChange(e.target.value)}
            className="sr-only"
          />
        </label>
      </div>
      {!compact && (
        <div className="flex flex-wrap gap-1">
          {SWATCHES.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onChange(hex)}
              title={hex}
              className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 ${
                value.toLowerCase() === hex.toLowerCase() ? "ring-2 ring-[var(--primary-blue)] ring-offset-1" : "border-black/15"
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
