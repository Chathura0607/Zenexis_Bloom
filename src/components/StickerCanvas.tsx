"use client";

import React, { useRef } from "react";
import { FieldKey, StickerDesign, StickerFieldStyle } from "@/lib/types";
import { resolveFieldText } from "@/lib/pdf";

interface StickerCanvasProps {
  design: StickerDesign;
  subjectName?: string;
  photoOverride?: string;
  interactive?: boolean;
  selectedField?: FieldKey | null;
  selectedDecorationId?: string | null;
  onSelectField?: (key: FieldKey) => void;
  onSelectDecoration?: (id: string) => void;
  onMoveField?: (key: FieldKey, x: number, y: number) => void;
  onMoveDecoration?: (id: string, x: number, y: number) => void;
  widthPx?: number;
  className?: string;
}

function hasSinhala(text: string): boolean {
  return /[\u0D80-\u0DFF]/.test(text);
}

export function StickerCanvas({
  design,
  subjectName,
  photoOverride,
  interactive = false,
  selectedField,
  selectedDecorationId,
  onSelectField,
  onSelectDecoration,
  onMoveField,
  onMoveDecoration,
  widthPx = 380,
  className = "",
}: StickerCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ratio = design.heightMm / Math.max(1, design.widthMm);
  const heightPx = Math.round(widthPx * ratio);
  const scale = widthPx / (design.widthMm * 3.9);

  const bgStyle: React.CSSProperties = {
    background:
      design.bgFillStyle === "gradient"
        ? `linear-gradient(135deg, ${design.bgColor}, ${design.bgColor2})`
        : design.bgColor,
    borderRadius: `${Math.round(design.borderRadiusPx * (widthPx / 360))}px`,
    borderStyle: design.borderStyle === "none" ? "none" : design.borderStyle,
    borderWidth: design.borderStyle === "none" ? 0 : `${Math.max(1, design.borderThicknessMm * 3.2 * (widthPx / 360))}px`,
    borderColor: design.borderColor,
    width: `${widthPx}px`,
    height: `${heightPx}px`,
    boxShadow:
      design.mode === "cover"
        ? "0 14px 32px -12px rgba(15,23,42,0.28), inset 0 0 0 1px rgba(255,255,255,0.65)"
        : "0 0 0 3px #ffffff, 0 8px 20px -6px rgba(15,23,42,0.22), inset 0 0 0 1.5px rgba(255,255,255,0.7)",
  };

  const startDrag = (
    e: React.MouseEvent,
    startX: number,
    startY: number,
    onMove: (nx: number, ny: number) => void
  ) => {
    if (!interactive || !containerRef.current) return;
    e.stopPropagation();
    const rect = containerRef.current.getBoundingClientRect();
    const originClientX = e.clientX;
    const originClientY = e.clientY;

    const handleMouseMove = (ev: MouseEvent) => {
      const dxPct = ((ev.clientX - originClientX) / rect.width) * 100;
      const dyPct = ((ev.clientY - originClientY) / rect.height) * 100;
      onMove(
        Math.max(0, Math.min(95, Math.round((startX + dxPct) * 10) / 10)),
        Math.max(0, Math.min(95, Math.round((startY + dyPct) * 10) / 10))
      );
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  const fieldOrder: FieldKey[] = ["name", "subject", "grade", "school", "extra1", "extra2", "extra3"];
  const activePhoto = photoOverride || design.photoForAllUrl;

  return (
    <div
      ref={containerRef}
      style={bgStyle}
      className={`relative overflow-hidden select-none shadow-sm ${className}`}
    >
      {/* Decorative Glossy Vinyl Sheen (preview only) */}
      <div
        className="no-print absolute inset-0 pointer-events-none z-20"
        style={{
          background:
            "linear-gradient(122deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 28%, rgba(255,255,255,0) 48%)",
        }}
      />

      {/* Decorative Pattern Overlay */}
      {design.pattern === "dots" && (
        <div
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage: `radial-gradient(${design.accentColor} 1.5px, transparent 1.5px)`,
            backgroundSize: "16px 16px",
          }}
        />
      )}
      {design.pattern === "stripes" && (
        <div
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, ${design.accentColor}, ${design.accentColor} 3px, transparent 3px, transparent 16px)`,
          }}
        />
      )}
      {design.pattern === "grid" && (
        <div
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage: `linear-gradient(${design.accentColor} 1px, transparent 1px), linear-gradient(90deg, ${design.accentColor} 1px, transparent 1px)`,
            backgroundSize: "16px 16px",
          }}
        />
      )}

      {/* Illustrations / Decorations */}
      {[...design.decorations]
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((dec) => {
          const isSel = selectedDecorationId === dec.id;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={dec.id}
              src={dec.src}
              alt=""
              draggable={false}
              onMouseDown={(e) => {
                onSelectDecoration?.(dec.id);
                startDrag(e, dec.x, dec.y, (nx, ny) => onMoveDecoration?.(dec.id, nx, ny));
              }}
              style={{
                left: `${dec.x}%`,
                top: `${dec.y}%`,
                height: `${dec.size}%`,
                transform: `translate(-50%, -50%) rotate(${dec.rotation}deg)`,
                zIndex: dec.zIndex,
              }}
              className={`absolute object-contain ${dec.src.endsWith(".jpg") && design.mode !== "cover" ? "mix-blend-multiply" : ""} ${interactive ? "cursor-move" : "pointer-events-none"} ${
                isSel ? "ring-2 ring-[var(--primary-blue)] rounded-md" : ""
              }`}
            />
          );
        })}

      {/* Student Photo */}
      {activePhoto && (
        <div
          style={{
            width: `${Math.min(widthPx * 0.24, heightPx * 0.68)}px`,
            height: `${Math.min(widthPx * 0.24, heightPx * 0.68)}px`,
            borderColor: design.accentColor,
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full overflow-hidden border-2 shadow-sm bg-white z-10 pointer-events-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={activePhoto} alt="Student" className="w-full h-full object-cover" />
        </div>
      )}

      {/* Text Fields */}
      {fieldOrder.map((k) => {
        const f: StickerFieldStyle = design.fields[k];
        if (!f || !f.visible) return null;
        const val = resolveFieldText(design, k, subjectName);
        if (!val && !interactive) return null;
        const display = f.caption ? `${f.caption} ${val || "..."}` : val || f.label;
        const fontFamily = hasSinhala(display)
          ? `"${f.sinhalaFont}", var(--font-noto-sinhala), sans-serif`
          : `"${f.englishFont}", var(--font-inter), sans-serif`;
        const isSel = selectedField === k;

        return (
          <div
            key={k}
            onMouseDown={(e) => {
              onSelectField?.(k);
              startDrag(e, f.x, f.y, (nx, ny) => onMoveField?.(k, nx, ny));
            }}
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              width: `${f.boxWidth}%`,
              fontFamily,
              fontSize: `${Math.max(8, Math.round(f.fontSize * scale))}px`,
              lineHeight: f.lineHeight,
              letterSpacing: `${f.letterSpacing}px`,
              fontWeight: f.weight,
              textAlign: f.align,
              color: f.fillStyle === "solid" ? f.color : undefined,
              backgroundImage:
                f.fillStyle === "gradient" ? `linear-gradient(90deg, ${f.color}, ${f.color2})` : undefined,
              WebkitBackgroundClip: f.fillStyle === "gradient" ? "text" : undefined,
              WebkitTextFillColor: f.fillStyle === "gradient" ? "transparent" : undefined,
              textShadow: f.shadow ? `1px 1px 3px ${f.shadowColor}` : undefined,
              WebkitTextStroke: f.outline ? `0.7px ${f.outlineColor}` : undefined,
              transform: f.rotation ? `rotate(${f.rotation}deg)` : undefined,
              whiteSpace: f.wrap ? "normal" : "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              zIndex: 20,
            }}
            className={`absolute ${interactive ? "cursor-move px-0.5 rounded" : "pointer-events-none"} ${
              isSel ? "outline-2 outline-dashed outline-[var(--primary-blue)] bg-white/30" : ""
            }`}
          >
            {display}
          </div>
        );
      })}
    </div>
  );
}
