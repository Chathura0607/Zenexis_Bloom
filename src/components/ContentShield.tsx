"use client";

import { useEffect } from "react";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.closest("input, textarea, select, [contenteditable='true'], .select-all")) return true;
  return false;
}

/**
 * Lightweight client-side content deterrence for production builds.
 * Protects artwork, sticker previews, and templates from casual right-click saving
 * and common view-source / DevTools shortcuts while keeping text inputs, Device ID
 * selection, copy/paste, and printing (Ctrl+P) fully working.
 */
export function ContentShield() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    const onContextMenu = (e: MouseEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };

    const onDragStart = (e: DragEvent) => {
      const el = e.target;
      if (el instanceof HTMLImageElement || el instanceof SVGElement || el instanceof HTMLCanvasElement) {
        e.preventDefault();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      // Always allow Ctrl+P (print), Ctrl+C/V/X/A/Z inside editable fields
      if (mod && key === "p") return;

      // Block F12, Ctrl+Shift+I / J / C, Ctrl+U (view source), Ctrl+S (save page)
      if (
        e.key === "F12" ||
        (mod && e.shiftKey && (key === "i" || key === "j" || key === "c")) ||
        (mod && key === "u") ||
        (mod && key === "s")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return null;
}
