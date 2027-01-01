"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { downloadCanvasPng } from "@/lib/canvasHelpers";
import {
  ALPHA_CARD_TEMPLATES,
  AlphaCardDef,
  AlphaCardItem,
  AlphaCardLang,
  AlphaCardTemplateId,
  ENGLISH_ALPHA_CARDS,
  SINHALA_ALPHA_CARDS,
  TAMIL_ALPHA_CARDS,
} from "@/lib/alphabetCardsData";
import { ColorWell } from "../ColorWell";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  RotateCcw,
  Upload,
} from "lucide-react";

interface AlphabetPictureCardsScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

function getBaseDeck(lang: AlphaCardLang): AlphaCardDef[] {
  if (lang === "en") return ENGLISH_ALPHA_CARDS;
  if (lang === "ta") return TAMIL_ALPHA_CARDS;
  return SINHALA_ALPHA_CARDS;
}

function loadImg(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function AlphabetPictureCardsScreen({
  isTrial,
  onRequestUpgrade,
}: AlphabetPictureCardsScreenProps) {
  const [lang, setLang] = useState<AlphaCardLang>("si");
  const [activeLetter, setActiveLetter] = useState<string>("අ");
  const [selectedLetters, setSelectedLetters] = useState<string[]>(["අ", "ආ", "ඉ", "ක"]);
  const [edits, setEdits] = useState<Record<string, AlphaCardItem[]>>({});

  const [tplId, setTplId] = useState<AlphaCardTemplateId>("classic");
  const [cardsPerA4, setCardsPerA4] = useState<1 | 2 | 4 | 6 | 8>(4);
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [exportScope, setExportScope] = useState<"selected" | "active">("selected");
  const [showDottedBorder, setShowDottedBorder] = useState(true);
  const [roundedCorners, setRoundedCorners] = useState(true);
  const [showLower, setShowLower] = useState(true);
  const [showPhonetic, setShowPhonetic] = useState(false);

  const [letterScale, setLetterScale] = useState(72);
  const [cardBg, setCardBg] = useState("#fffdf8");
  const [highlightColor, setHighlightColor] = useState("#dc2626");
  const [ringColor, setRingColor] = useState("#15803d");

  const [rendering, setRendering] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  const previewRef = useRef<HTMLCanvasElement>(null);
  const renderedPagesRef = useRef<HTMLCanvasElement[]>([]);

  const deck = useMemo(() => getBaseDeck(lang), [lang]);
  const tpl = useMemo(
    () => ALPHA_CARD_TEMPLATES.find((t) => t.id === tplId) || ALPHA_CARD_TEMPLATES[0],
    [tplId]
  );

  const getItemsFor = useCallback(
    (card: AlphaCardDef): AlphaCardItem[] => {
      const key = `${lang}:${card.letter}`;
      return edits[key] || card.items;
    },
    [lang, edits]
  );

  const activeCard = useMemo(
    () => deck.find((c) => c.letter === activeLetter) || deck[0],
    [deck, activeLetter]
  );
  const activeItems = useMemo(() => getItemsFor(activeCard), [getItemsFor, activeCard]);

  const cardsToRender = useMemo(() => {
    if (exportScope === "active") return [activeCard];
    const picked = deck.filter((c) => selectedLetters.includes(c.letter));
    return picked.length > 0 ? picked : [activeCard];
  }, [exportScope, deck, selectedLetters, activeCard]);

  const switchLang = (next: AlphaCardLang) => {
    setLang(next);
    const nextDeck = getBaseDeck(next);
    setActiveLetter(nextDeck[0].letter);
    setSelectedLetters(nextDeck.slice(0, 4).map((c) => c.letter));
    setPageIdx(0);
  };

  const applyTemplate = (id: AlphaCardTemplateId) => {
    setTplId(id);
    const found = ALPHA_CARD_TEMPLATES.find((t) => t.id === id);
    if (!found) return;
    setCardBg(found.bg);
    setRingColor(found.ring);
    setHighlightColor(found.highlight);
    if (found.defaultPerPage) setCardsPerA4(found.defaultPerPage);
  };

  const toggleSelectLetter = (letter: string) => {
    setSelectedLetters((prev) =>
      prev.includes(letter) ? prev.filter((x) => x !== letter) : [...prev, letter]
    );
  };

  const updateItem = (idx: number, patch: Partial<AlphaCardItem>) => {
    const key = `${lang}:${activeCard.letter}`;
    const current = [...activeItems];
    current[idx] = { ...current[idx], ...patch };
    setEdits((prev) => ({ ...prev, [key]: current }));
  };

  const handleUploadSlotPhoto = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateItem(idx, { customSrc: String(reader.result || "") });
    reader.readAsDataURL(file);
  };

  const sheetWMm = orientation === "landscape" ? 297 : 210;
  const sheetHMm = orientation === "landscape" ? 210 : 297;

  const renderPages = useCallback(
    async (pxPerMm: number): Promise<HTMLCanvasElement[]> => {
      const fontName =
        lang === "si"
          ? "Noto Sans Sinhala"
          : lang === "ta"
          ? "Noto Sans Tamil"
          : "Fredoka";
      const fontStack = `"${fontName}", "Noto Sans Sinhala", "Noto Sans Tamil", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;

      if (typeof document !== "undefined" && "fonts" in document) {
        try {
          await Promise.allSettled([
            document.fonts.load(`700 40px "${fontName}"`),
            document.fonts.load(`700 40px "Noto Sans Sinhala"`),
            document.fonts.load(`700 40px "Noto Sans Tamil"`),
          ]);
          await document.fonts.ready;
        } catch {
          // fallback safe
        }
      }

      // Preload all custom uploaded images
      const uniqueSrcs = Array.from(
        new Set(
          cardsToRender
            .flatMap((c) => getItemsFor(c).map((it) => it.customSrc || ""))
            .filter(Boolean)
        )
      );
      const imgMap = new Map<string, HTMLImageElement | null>();
      await Promise.all(
        uniqueSrcs.map(async (src) => {
          imgMap.set(src, await loadImg(src));
        })
      );

      const pageW = Math.round(sheetWMm * pxPerMm);
      const pageH = Math.round(sheetHMm * pxPerMm);
      const margin = 8 * pxPerMm;
      const gap = 5 * pxPerMm;
      const availW = pageW - margin * 2;
      const availH = pageH - margin * 2;

      // Grid shape per A4 sheet
      let cols = 2;
      let rows = 2;
      if (cardsPerA4 === 1) {
        cols = 1;
        rows = 1;
      } else if (cardsPerA4 === 2) {
        cols = orientation === "landscape" ? 2 : 1;
        rows = orientation === "landscape" ? 1 : 2;
      } else if (cardsPerA4 === 4) {
        cols = 2;
        rows = 2;
      } else if (cardsPerA4 === 6) {
        cols = orientation === "landscape" ? 3 : 2;
        rows = orientation === "landscape" ? 2 : 3;
      } else {
        cols = orientation === "landscape" ? 4 : 2;
        rows = orientation === "landscape" ? 2 : 4;
      }

      const cellW = (availW - gap * (cols - 1)) / cols;
      const cellH = (availH - gap * (rows - 1)) / rows;
      const perPage = cols * rows;
      const totalPages = Math.max(1, Math.ceil(cardsToRender.length / perPage));
      const pages: HTMLCanvasElement[] = [];

      const isBw = tpl.id === "bw-colouring";
      const isTrace = tpl.id === "tracing";

      for (let p = 0; p < totalPages; p++) {
        const c = document.createElement("canvas");
        c.width = pageW;
        c.height = pageH;
        const ctx = c.getContext("2d");
        if (!ctx) continue;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, pageW, pageH);

        const slice = cardsToRender.slice(p * perPage, (p + 1) * perPage);
        slice.forEach((card, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const x = margin + col * (cellW + gap);
          const y = margin + row * (cellH + gap);
          const rad = roundedCorners ? Math.min(cellW, cellH) * 0.055 : 0;

          ctx.save();
          // Card Base Fill
          ctx.fillStyle = isBw ? "#ffffff" : cardBg;
          ctx.beginPath();
          ctx.roundRect(x, y, cellW, cellH, rad);
          ctx.fill();

          // Decorative dots for pastel / colourful
          if (tpl.id === "pastel" || tpl.id === "colourful") {
            ctx.fillStyle = `${ringColor}28`;
            const dotR = Math.max(3, Math.min(cellW, cellH) * 0.015);
            [
              [x + dotR * 3.5, y + dotR * 3.5],
              [x + cellW - dotR * 3.5, y + dotR * 3.5],
              [x + dotR * 3.5, y + cellH - dotR * 3.5],
              [x + cellW - dotR * 3.5, y + cellH - dotR * 3.5],
            ].forEach(([dx, dy]) => {
              ctx.beginPath();
              ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
              ctx.fill();
            });
          }

          // Cutting Border
          ctx.strokeStyle = showDottedBorder ? (isBw ? "#475569" : "#94a3b8") : ringColor;
          ctx.lineWidth = Math.max(1.8, pxPerMm * 0.35);
          if (showDottedBorder) ctx.setLineDash([pxPerMm * 2.0, pxPerMm * 1.4]);
          ctx.beginPath();
          ctx.roundRect(x, y, cellW, cellH, rad);
          ctx.stroke();
          ctx.setLineDash([]);

          // Reserve bottom handwriting strip on Tracing template
          const traceStripH = isTrace ? cellH * 0.19 : 0;
          const bodyH = cellH - traceStripH;
          const pad = Math.min(cellW, bodyH) * 0.06;

          // 2×2 Picture Grid surrounding central circle badge
          const items = getItemsFor(card).slice(0, 4);
          const qW = (cellW - pad * 2) / 2;
          const qH = (bodyH - pad * 2) / 2;

          items.forEach((it, qIdx) => {
            const qc = qIdx % 2;
            const qr = Math.floor(qIdx / 2);
            const qx = x + pad + qc * qW;
            const qy = y + pad + qr * qH;

            // Optional soft bubble tile on colourful template
            if (tpl.id === "colourful") {
              ctx.fillStyle = "rgba(255,255,255,0.85)";
              ctx.beginPath();
              ctx.roundRect(qx + 4, qy + 4, qW - 8, qH - 8, Math.min(qW, qH) * 0.12);
              ctx.fill();
            }

            const picSize = Math.min(qW, qH) * 0.56;
            const picCx = qx + qW / 2;
            const picCy = qy + qH * 0.42;

            const customImg = it.customSrc ? imgMap.get(it.customSrc) : null;
            ctx.save();
            if (isBw) ctx.filter = "grayscale(100%) contrast(1.2)";
            if (customImg) {
              const aspect = customImg.naturalWidth / Math.max(1, customImg.naturalHeight);
              let dw = picSize;
              let dh = picSize;
              if (aspect > 1) dh = dw / aspect;
              else dw = dh * aspect;
              ctx.drawImage(customImg, picCx - dw / 2, picCy - dh / 2, dw, dh);
            } else {
              ctx.font = `${Math.round(picSize * 0.88)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(it.emoji, picCx, picCy);
            }
            ctx.restore();

            // Word caption with highlighted initial character
            const word = it.word || "";
            const wordPx = Math.max(10, Math.min(qH * 0.16, qW * 0.145));
            ctx.font = `700 ${wordPx}px ${fontStack}`;
            ctx.textBaseline = "top";
            const wy = qy + qH * 0.74;
            const maxWordW = qW * 0.9;
            const totalW = Math.min(maxWordW, ctx.measureText(word).width);
            const firstMatch =
              word.toLowerCase().startsWith(card.letter.toLowerCase()) ? card.letter.length : 0;

            if (firstMatch > 0 && ctx.measureText(word).width <= maxWordW) {
              const head = word.slice(0, firstMatch);
              const tail = word.slice(firstMatch);
              const hw = ctx.measureText(head).width;
              const startX = picCx - totalW / 2;
              ctx.textAlign = "left";
              ctx.fillStyle = isBw ? "#0f172a" : highlightColor;
              ctx.fillText(head, startX, wy);
              ctx.fillStyle = "#1e293b";
              ctx.fillText(tail, startX + hw, wy);
            } else {
              ctx.textAlign = "center";
              ctx.fillStyle = "#1e293b";
              ctx.fillText(word, picCx, wy, maxWordW);
            }
          });

          // Central Circular Letter Badge
          const badgeR = Math.min(cellW, bodyH) * (0.14 + (letterScale - 32) / 680);
          const bcx = x + cellW / 2;
          const bcy = y + bodyH / 2;

          ctx.save();
          ctx.shadowColor = "rgba(15, 23, 42, 0.12)";
          ctx.shadowBlur = Math.max(6, badgeR * 0.25);
          ctx.shadowOffsetY = Math.max(2, badgeR * 0.08);
          ctx.fillStyle = isBw ? "#f8fafc" : tpl.ringBg;
          ctx.beginPath();
          ctx.arc(bcx, bcy, badgeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.strokeStyle = isBw ? "#0f172a" : ringColor;
          ctx.lineWidth = Math.max(2.2, badgeR * 0.09);
          if (isTrace) ctx.setLineDash([badgeR * 0.18, badgeR * 0.12]);
          ctx.beginPath();
          ctx.arc(bcx, bcy, badgeR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          const displayLetter =
            lang === "en" && showLower && card.lower
              ? `${card.letter}${card.lower}`
              : card.letter;
          const lPx = badgeR * (displayLetter.length > 1 ? 0.85 : 1.15);
          ctx.font = `700 ${lPx}px ${fontStack}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          if (isTrace) {
            ctx.fillStyle = "#e2e8f0";
            ctx.strokeStyle = ringColor;
            ctx.lineWidth = Math.max(1.4, lPx * 0.032);
            ctx.setLineDash([Math.max(2, lPx * 0.06), Math.max(2, lPx * 0.05)]);
            ctx.fillText(displayLetter, bcx, bcy + lPx * 0.03, badgeR * 1.65);
            ctx.strokeText(displayLetter, bcx, bcy + lPx * 0.03, badgeR * 1.65);
            ctx.setLineDash([]);
          } else {
            ctx.fillStyle = isBw ? "#0f172a" : highlightColor;
            ctx.fillText(displayLetter, bcx, bcy + lPx * 0.03, badgeR * 1.65);
          }

          if (showPhonetic && card.phonetic) {
            ctx.font = `600 ${Math.max(10, badgeR * 0.28)}px "Inter", sans-serif`;
            ctx.fillStyle = "#64748b";
            ctx.fillText(`/${card.phonetic}/`, bcx, bcy + badgeR * 0.68);
          }

          // Bottom Handwriting Practice Strip (only on Letter Tracing Card!)
          if (isTrace) {
            const sy = y + bodyH;
            const sh = traceStripH * 0.82;
            const sx = x + pad;
            const sw = cellW - pad * 2;
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(sx, sy, sw, sh);

            // Top, middle dashed, bottom handwriting guide lines
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = Math.max(1, pxPerMm * 0.2);
            ctx.beginPath();
            ctx.moveTo(sx, sy + sh * 0.18);
            ctx.lineTo(sx + sw, sy + sh * 0.18);
            ctx.moveTo(sx, sy + sh * 0.82);
            ctx.lineTo(sx + sw, sy + sh * 0.82);
            ctx.stroke();

            ctx.setLineDash([pxPerMm * 1.5, pxPerMm * 1.5]);
            ctx.strokeStyle = "#cbd5e1";
            ctx.beginPath();
            ctx.moveTo(sx, sy + sh * 0.5);
            ctx.lineTo(sx + sw, sy + sh * 0.5);
            ctx.stroke();
            ctx.setLineDash([]);

            // Trace guide letters across the line
            const slots = cardsPerA4 === 1 ? 6 : 5;
            const step = sw / slots;
            const gPx = sh * 0.56;
            ctx.font = `700 ${gPx}px ${fontStack}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            for (let sIdx = 0; sIdx < slots; sIdx++) {
              const gx = sx + step * sIdx + step / 2;
              const gy = sy + sh * 0.52;
              ctx.fillStyle = sIdx === 0 ? "#cbd5e1" : "#f1f5f9";
              ctx.strokeStyle = "#64748b";
              ctx.lineWidth = Math.max(1, gPx * 0.03);
              ctx.setLineDash([2.5, 2.5]);
              ctx.fillText(card.letter, gx, gy);
              ctx.strokeText(card.letter, gx, gy);
              ctx.setLineDash([]);
            }
          }

          ctx.restore();
        });

        pages.push(c);
      }

      return pages;
    },
    [
      lang,
      cardsToRender,
      getItemsFor,
      sheetWMm,
      sheetHMm,
      cardsPerA4,
      orientation,
      tpl,
      cardBg,
      ringColor,
      highlightColor,
      roundedCorners,
      showDottedBorder,
      letterScale,
      showLower,
      showPhonetic,
    ]
  );

  // Live debounced canvas preview
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setRendering(true);
      try {
        const pages = await renderPages(3.8);
        if (cancelled) return;
        renderedPagesRef.current = pages;
        setPageCount(pages.length);
        setPageIdx((prev) => {
          const safeIdx = Math.min(prev, Math.max(0, pages.length - 1));
          const dst = previewRef.current;
          if (dst && pages[safeIdx]) {
            dst.width = pages[safeIdx].width;
            dst.height = pages[safeIdx].height;
            const ctx = dst.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, dst.width, dst.height);
              ctx.drawImage(pages[safeIdx], 0, 0);
            }
          }
          return safeIdx;
        });
      } finally {
        if (!cancelled) setRendering(false);
      }
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [renderPages]);

  const goPage = (nextIdx: number) => {
    const pages = renderedPagesRef.current;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    setPageIdx(nextIdx);
    const dst = previewRef.current;
    if (dst && pages[nextIdx]) {
      dst.width = pages[nextIdx].width;
      dst.height = pages[nextIdx].height;
      const ctx = dst.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, dst.width, dst.height);
        ctx.drawImage(pages[nextIdx], 0, 0);
      }
    }
  };

  const handleExportPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Downloading Alphabet Picture Cards PDF requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const pages = await renderPages(7.87);
      const pdf = new jsPDF({ orientation, unit: "mm", format: "a4" });
      pages.forEach((c, idx) => {
        if (idx > 0) pdf.addPage("a4", orientation);
        pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, sheetWMm, sheetHMm, undefined, "FAST");
      });
      pdf.save(`alphabet-picture-cards-${lang}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  const handleExportPng = async () => {
    if (isTrial) {
      onRequestUpgrade("Downloading Alphabet Picture Cards PNG requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const pages = await renderPages(7.87);
      pages.forEach((c, idx) => {
        downloadCanvasPng(c, pages.length > 1 ? `alphabet-cards-${lang}-p${idx + 1}` : `alphabet-cards-${lang}`);
      });
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = async () => {
    if (isTrial) {
      onRequestUpgrade("Printing Alphabet Picture Cards requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const pages = await renderPages(7.87);
      const win = window.open("", "_blank", "width=1000,height=780");
      if (!win) return;
      const imgs = pages
        .map((c) => `<div class="page"><img src="${c.toDataURL("image/png")}" /></div>`)
        .join("");
      win.document.write(
        `<!doctype html><html><head><title>Print Alphabet Picture Cards</title><style>@page{size:A4 ${orientation};margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}.page{width:${sheetWMm}mm;height:${sheetHMm}mm;page-break-after:always;overflow:hidden}.page:last-child{page-break-after:auto}img{width:100%;height:100%;display:block}</style></head><body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},220);};</script></body></html>`
      );
      win.document.close();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            TRILINGUAL PRESCHOOL FLASHCARDS · 7 TEMPLATES
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">
            Alphabet Picture Cards · අකුරු හා පින්තූර
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> PNG
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting..." : "Save A4 PDF"}
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" /> Print ({pageCount}p)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Controls */}
        <div className="no-print xl:col-span-6 space-y-4">
          {/* Step 1: Language & Letter Selection */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-[var(--surface-input)] p-1 border border-[var(--line-blue)] font-bold">
                {(
                  [
                    ["si", `සිංහල (${SINHALA_ALPHA_CARDS.length})`],
                    ["en", `English A–Z (${ENGLISH_ALPHA_CARDS.length})`],
                    ["ta", `தமிழ் (${TAMIL_ALPHA_CARDS.length})`],
                  ] as const
                ).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => switchLang(code)}
                    className={`px-3 py-1 rounded-lg cursor-pointer ${
                      lang === code ? "bg-[var(--primary-blue)] text-white" : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedLetters(deck.map((c) => c.letter))}
                  className="px-2.5 py-1 rounded-lg border border-[var(--line-blue)] font-semibold cursor-pointer"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedLetters([activeCard.letter])}
                  className="px-2.5 py-1 rounded-lg border border-[var(--line-blue)] font-semibold cursor-pointer"
                >
                  Only {activeCard.letter}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {deck.map((card) => {
                const isActive = card.letter === activeCard.letter;
                const isSelected = selectedLetters.includes(card.letter);
                return (
                  <button
                    key={card.letter}
                    type="button"
                    onClick={() => {
                      setActiveLetter(card.letter);
                      if (!isSelected) toggleSelectLetter(card.letter);
                    }}
                    onDoubleClick={() => toggleSelectLetter(card.letter)}
                    title="Click to edit & select, double-click to toggle"
                    className={`w-9 h-9 rounded-lg text-sm font-bold border cursor-pointer transition-all ${
                      isActive
                        ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white ring-2 ring-[var(--primary-blue)]/30"
                        : isSelected
                        ? "bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--ink)]"
                        : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                    }`}
                  >
                    {card.letter}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Editing: <strong className="text-[var(--ink)]">{activeCard.letter}</strong> · Selected for print:{" "}
              <strong>{selectedLetters.length}</strong> letters (double-click to unselect)
            </p>
          </div>

          {/* Step 2: Template & Paper */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <p className="font-bold">Template &amp; A4 Layout</p>
              <button
                type="button"
                onClick={() => applyTemplate("classic")}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALPHA_CARD_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => applyTemplate(t.id)}
                  className={`p-2 rounded-xl border text-left cursor-pointer ${
                    tplId === t.id
                      ? "border-[var(--primary-blue)] bg-[var(--primary-blue)]/10 ring-1 ring-[var(--primary-blue)]"
                      : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                  }`}
                >
                  <p className="font-bold text-[11px]">{t.name}</p>
                  <p className="text-[10px] text-[var(--muted)]">{t.desc}</p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              <div>
                <label className="block text-[var(--muted)] mb-1">Cards per A4</label>
                <select
                  value={cardsPerA4}
                  onChange={(e) => {
                    setCardsPerA4(Number(e.target.value) as typeof cardsPerA4);
                    setPageIdx(0);
                  }}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  <option value={1}>1 Card (Wall Poster)</option>
                  <option value={2}>2 Cards per A4</option>
                  <option value={4}>4 Cards per A4</option>
                  <option value={6}>6 Cards per A4</option>
                  <option value={8}>8 Cards per A4</option>
                </select>
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Orientation</label>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Export Scope</label>
                <select
                  value={exportScope}
                  onChange={(e) => {
                    setExportScope(e.target.value as typeof exportScope);
                    setPageIdx(0);
                  }}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                >
                  <option value="selected">Selected ({selectedLetters.length})</option>
                  <option value="active">Only Active ({activeCard.letter})</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-center">
              <div className="sm:col-span-2">
                <label className="block text-[var(--muted)] mb-1">Letter Size ({letterScale})</label>
                <input
                  type="range"
                  min={42}
                  max={110}
                  value={letterScale}
                  onChange={(e) => setLetterScale(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <ColorWell label="Card BG" value={cardBg} onChange={setCardBg} compact />
              <ColorWell label="Accent" value={highlightColor} onChange={setHighlightColor} compact />
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <ColorWell label="Ring" value={ringColor} onChange={setRingColor} compact />
              <label className="inline-flex items-center gap-1.5 cursor-pointer self-center">
                <input type="checkbox" checked={showDottedBorder} onChange={(e) => setShowDottedBorder(e.target.checked)} />
                Dotted cut border
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer self-center">
                <input type="checkbox" checked={roundedCorners} onChange={(e) => setRoundedCorners(e.target.checked)} />
                Rounded corners
              </label>
              {lang === "en" && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer self-center">
                  <input type="checkbox" checked={showLower} onChange={(e) => setShowLower(e.target.checked)} />
                  Pair lowercase (Aa)
                </label>
              )}
              {lang !== "en" && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer self-center">
                  <input type="checkbox" checked={showPhonetic} onChange={(e) => setShowPhonetic(e.target.checked)} />
                  Show sound (/a/)
                </label>
              )}
            </div>
          </div>

          {/* Step 3: Edit 4 Words & Pictures for Active Letter */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3 text-xs">
            <p className="font-bold">Edit 4 Words &amp; Pictures for &ldquo;{activeCard.letter}&rdquo;</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeItems.map((it, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] space-y-2"
                >
                  <div className="flex items-center gap-2">
                    {it.customSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.customSrc} alt="" className="w-9 h-9 rounded-lg object-cover border" />
                    ) : (
                      <input
                        type="text"
                        value={it.emoji}
                        onChange={(e) => updateItem(idx, { emoji: e.target.value })}
                        className="w-10 h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] text-center text-lg"
                        title="Change icon/emoji"
                      />
                    )}
                    <input
                      type="text"
                      value={it.word}
                      onChange={(e) => updateItem(idx, { word: e.target.value })}
                      className="flex-1 h-9 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2.5 font-semibold"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10.5px]">
                    <label className="inline-flex items-center gap-1 text-[var(--primary-blue)] font-bold cursor-pointer">
                      <Upload className="w-3 h-3" /> Upload photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadSlotPhoto(idx, e)}
                        className="sr-only"
                      />
                    </label>
                    {it.customSrc && (
                      <button
                        type="button"
                        onClick={() => updateItem(idx, { customSrc: undefined })}
                        className="text-rose-600 font-semibold cursor-pointer"
                      >
                        Reset icon
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {activeCard.extras.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-[var(--muted)] font-semibold">Quick swap:</span>
                {activeCard.extras.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => updateItem(i % 4, { word: ex.word, emoji: ex.emoji, customSrc: undefined })}
                    className="px-2 py-1 rounded-lg bg-[var(--surface-input)] border border-[var(--line-blue)] text-[11px] cursor-pointer hover:border-[var(--primary-blue)]"
                  >
                    {ex.emoji} {ex.word}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Live Canvas Preview */}
        <div className="xl:col-span-6 xl:sticky xl:top-20 space-y-2.5">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-[11px] font-semibold text-[var(--muted)] flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--line-blue)] text-[var(--ink)] font-bold">
                {tpl.name} · {cardsPerA4}/A4
              </span>
              <span>{cardsToRender.length} {cardsToRender.length === 1 ? "card" : "cards"}</span>
            </div>

            {pageCount > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pageIdx === 0}
                  onClick={() => goPage(pageIdx - 1)}
                  className="p-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-bold">
                  Page {pageIdx + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={pageIdx >= pageCount - 1}
                  onClick={() => goPage(pageIdx + 1)}
                  className="p-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-200/70 dark:bg-slate-900/60 border border-[var(--line-blue)] p-3 sm:p-4 flex flex-col items-center relative">
            {rendering && (
              <span className="absolute top-5 right-5 z-10 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                Updating preview...
              </span>
            )}
            <canvas
              ref={previewRef}
              className="w-full max-w-[600px] h-auto rounded-lg shadow-xl bg-white"
              style={{ aspectRatio: `${sheetWMm} / ${sheetHMm}` }}
            />
            <p className="no-print text-[10.5px] text-[var(--muted)] mt-2 text-center">
              Exact A4 {orientation} live canvas preview — downloaded PDF, PNG &amp; Print match 100%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
