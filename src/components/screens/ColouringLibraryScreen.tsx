"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { downloadCanvasPng, printCanvasOnA4 } from "@/lib/canvasHelpers";
import {
  ENV_GRADES,
  ENVIRONMENT_SHEETS,
  EnvironmentSheetDef,
} from "@/lib/environmentSheetsData";
import { CustomEnvSheetBuilder } from "./CustomEnvSheetBuilder";
import {
  Download,
  Eye,
  Image as ImageIcon,
  Layers,
  Palette,
  Printer,
  Search,
  Upload,
  X,
} from "lucide-react";

interface ColouringLibraryScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

interface LineArtSheet {
  id: string;
  title: string;
  titleSi: string;
  lesson: string;
  svgDataUrl: string;
}

function makeLineArtSvg(body: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260" fill="none" stroke="#111827" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><rect width="360" height="260" fill="#ffffff"/>${body}</svg>`
  )}`;
}

const LINE_ART_SHEETS: LineArtSheet[] = [
  {
    id: "la-house",
    lesson: "Our home",
    title: "Village House & Garden",
    titleSi: "අපේ නිවස සහ වත්ත",
    svgDataUrl: makeLineArtSvg(`
      <circle cx="298" cy="48" r="22"/><path d="M298 16 V22 M298 74 V80 M266 48 H272 M324 48 H330 M276 26 L280 30 M316 66 L320 70 M276 70 L280 66 M316 30 L320 26"/>
      <path d="M40 58 C28 58 26 42 40 40 C44 26 68 28 74 40 C88 42 88 58 74 58 Z"/>
      <path d="M72 132 L180 64 L288 132 Z"/><path d="M104 112 H256 M88 124 H272"/>
      <rect x="94" y="132" width="172" height="84"/><rect x="160" y="160" width="40" height="56" rx="4"/><circle cx="192" cy="190" r="3"/>
      <rect x="112" y="152" width="32" height="28" rx="3"/><path d="M128 152 V180 M112 166 H144"/>
      <rect x="216" y="152" width="32" height="28" rx="3"/><path d="M232 152 V180 M216 166 H248"/>
      <path d="M210 83 V66 H232 V97"/>
      <path d="M168 216 Q160 238 148 250 M192 216 Q200 238 212 250"/>
      <rect x="26" y="216" width="308" height="0.5"/>
      <path d="M36 216 V150 M50 216 V140"/><path d="M43 142 C18 118 8 136 16 146 M43 142 C24 106 42 98 52 118 M43 142 C68 110 84 128 70 144 M43 142 C68 140 78 156 58 158"/>
      <circle cx="308" cy="196" r="6"/><circle cx="300" cy="192" r="5"/><circle cx="316" cy="192" r="5"/><circle cx="304" cy="204" r="5"/><circle cx="312" cy="204" r="5"/><path d="M308 206 V216"/>
      <path d="M12 216 V196 M24 216 V196 M266 216 V196 M278 216 V196 M290 216 V196 M324 216 V196 M336 216 V196 M348 216 V196 M10 202 H92 M266 202 H350"/>
    `),
  },
  {
    id: "la-bag",
    lesson: "School",
    title: "School Bag & Books",
    titleSi: "පාසල් බෑගය සහ පොත්",
    svgDataUrl: makeLineArtSvg(`
      <rect x="132" y="28" width="20" height="72" rx="3"/><path d="M132 42 H140 M132 56 H138 M132 70 H140 M132 84 H138"/>
      <polygon points="168,30 182,30 182,84 175,96 168,84"/><path d="M168 42 H182"/>
      <rect x="200" y="34" width="38" height="62" rx="4"/><path d="M208 48 H230 M208 60 H226"/>
      <rect x="92" y="74" width="176" height="156" rx="28"/>
      <path d="M144 74 V50 C144 36 216 36 216 50 V74"/>
      <path d="M92 126 Q180 144 268 126"/>
      <rect x="122" y="148" width="116" height="62" rx="12"/><path d="M122 170 H238"/><circle cx="180" cy="188" r="10"/><polygon points="180,181 182,186 187,186 183,189 184,194 180,191 176,194 177,189 173,186 178,186"/>
      <rect x="68" y="146" width="24" height="58" rx="10"/><rect x="268" y="146" width="24" height="58" rx="10"/>
      <path d="M108 134 V142 M252 134 V142"/>
      <rect x="28" y="218" width="44" height="12" rx="3"/><rect x="288" y="206" width="48" height="24" rx="4"/><path d="M294 214 H330"/>
    `),
  },
  {
    id: "la-butterfly",
    lesson: "Animals",
    title: "Garden Butterfly",
    titleSi: "සමනලයා",
    svgDataUrl: makeLineArtSvg(`
      <ellipse cx="180" cy="126" rx="11" ry="62"/><path d="M170 100 H190 M169 118 H191 M170 136 H190 M172 154 H188"/>
      <circle cx="180" cy="54" r="13"/><circle cx="175" cy="51" r="2"/><circle cx="185" cy="51" r="2"/>
      <path d="M174 42 C164 26 146 20 138 28 M186 42 C196 26 214 20 222 28"/><circle cx="137" cy="29" r="4"/><circle cx="223" cy="29" r="4"/>
      <path d="M169 86 C112 22 44 64 68 122 C82 146 132 134 169 124"/>
      <path d="M191 86 C248 22 316 64 292 122 C278 146 228 134 191 124"/>
      <path d="M169 128 C118 132 80 176 106 206 C132 230 162 198 171 168"/>
      <path d="M191 128 C242 132 280 176 254 206 C228 230 198 198 189 168"/>
      <circle cx="116" cy="92" r="18"/><circle cx="116" cy="92" r="8"/><circle cx="88" cy="108" r="8"/>
      <circle cx="244" cy="92" r="18"/><circle cx="244" cy="92" r="8"/><circle cx="272" cy="108" r="8"/>
      <ellipse cx="132" cy="176" rx="14" ry="18" transform="rotate(-24 132 176)"/>
      <ellipse cx="228" cy="176" rx="14" ry="18" transform="rotate(24 228 176)"/>
      <circle cx="52" cy="204" r="7"/><circle cx="42" cy="196" r="6"/><circle cx="62" cy="196" r="6"/><circle cx="46" cy="212" r="6"/><circle cx="58" cy="212" r="6"/><path d="M52 218 V242"/>
      <circle cx="308" cy="212" r="6"/><circle cx="299" cy="205" r="5"/><circle cx="317" cy="205" r="5"/><circle cx="302" cy="220" r="5"/><circle cx="314" cy="220" r="5"/><path d="M308 225 V242"/>
    `),
  },
  {
    id: "la-flower",
    lesson: "Plants",
    title: "Blooming Flower Pot",
    titleSi: "මල් පෝච්චිය",
    svgDataUrl: makeLineArtSvg(`
      <path d="M126 164 H234 L218 232 H142 Z"/><rect x="116" y="150" width="128" height="16" rx="5"/>
      <path d="M138 190 Q180 202 222 190"/><path d="M142 212 Q180 222 218 212"/>
      <path d="M180 150 V86 M180 150 C148 134 128 112 122 92 M180 150 C212 134 232 112 238 92"/>
      <path d="M180 132 C152 124 140 138 164 142 Z M180 120 C208 112 220 126 196 130 Z"/>
      <circle cx="180" cy="68" r="14"/><circle cx="180" cy="40" r="15"/><circle cx="204" cy="54" r="15"/><circle cx="204" cy="82" r="15"/><circle cx="180" cy="96" r="15"/><circle cx="156" cy="82" r="15"/><circle cx="156" cy="54" r="15"/>
      <circle cx="114" cy="84" r="9"/><circle cx="114" cy="66" r="9"/><circle cx="130" cy="75" r="9"/><circle cx="130" cy="93" r="9"/><circle cx="114" cy="102" r="9"/><circle cx="98" cy="93" r="9"/><circle cx="98" cy="75" r="9"/>
      <circle cx="246" cy="84" r="9"/><circle cx="246" cy="66" r="9"/><circle cx="262" cy="75" r="9"/><circle cx="262" cy="93" r="9"/><circle cx="246" cy="102" r="9"/><circle cx="230" cy="93" r="9"/><circle cx="230" cy="75" r="9"/>
      <path d="M108 132 C84 124 78 140 100 146 Z M252 132 C276 124 282 140 260 146 Z"/>
    `),
  },
  {
    id: "la-boat",
    lesson: "Water",
    title: "Sailboat on Ocean Waves",
    titleSi: "රුවල් බෝට්ටුව",
    svgDataUrl: makeLineArtSvg(`
      <circle cx="292" cy="52" r="22"/><path d="M292 18 V24 M292 80 V86 M258 52 H264 M320 52 H326 M268 28 L273 33 M311 71 L316 76"/>
      <path d="M46 68 C32 68 30 50 46 48 C52 34 78 36 84 48 C98 50 98 68 82 68 Z"/>
      <path d="M112 78 C118 70 124 70 130 78 C136 70 142 70 148 78"/>
      <path d="M180 42 V154"/><polygon points="180,44 212,56 180,68"/>
      <polygon points="174,64 174,148 106,148"/><polygon points="186,74 252,148 186,148"/>
      <path d="M76 154 H284 L256 196 H104 Z"/><path d="M90 170 H270"/>
      <circle cx="136" cy="182" r="5"/><circle cx="180" cy="182" r="5"/><circle cx="224" cy="182" r="5"/>
      <path d="M22 206 Q54 190 86 206 T150 206 T214 206 T278 206 T342 206"/>
      <path d="M16 226 Q54 210 92 226 T168 226 T244 226 T320 226 T348 226"/>
    `),
  },
  {
    id: "la-bus",
    lesson: "Transport",
    title: "School Bus",
    titleSi: "පාසල් බස් රථය",
    svgDataUrl: makeLineArtSvg(`
      <path d="M46 64 C32 64 32 48 48 46 C54 32 76 34 82 46 C96 48 96 64 82 64 Z"/>
      <path d="M44 102 Q44 82 68 82 H284 Q314 82 318 118 V176 H44 Z"/>
      <rect x="64" y="100" width="44" height="36" rx="6"/><rect x="120" y="100" width="44" height="36" rx="6"/><rect x="176" y="100" width="44" height="36" rx="6"/>
      <rect x="234" y="100" width="32" height="76" rx="4"/><path d="M250 100 V176"/>
      <path d="M276 100 H304 Q310 100 312 136 H276 Z"/>
      <path d="M44 150 H234 M276 150 H318"/>
      <rect x="308" y="156" width="12" height="12" rx="3"/><rect x="38" y="156" width="8" height="14" rx="2"/>
      <circle cx="104" cy="180" r="24"/><circle cx="104" cy="180" r="11"/>
      <circle cx="264" cy="180" r="24"/><circle cx="264" cy="180" r="11"/>
      <line x1="16" y1="206" x2="344" y2="206"/>
      <path d="M32 224 H64 M104 224 H136 M176 224 H208 M248 224 H280 M320 224 H340"/>
    `),
  },
  {
    id: "la-fruit",
    lesson: "Food",
    title: "Fresh Fruit Basket",
    titleSi: "පළතුරු කූඩය",
    svgDataUrl: makeLineArtSvg(`
      <path d="M88 134 C88 46 272 46 272 134"/><path d="M98 134 C98 62 262 62 262 134"/>
      <path d="M114 134 C104 106 122 86 144 96 C158 84 176 100 166 134"/>
      <path d="M144 96 V82 M146 86 C154 74 166 76 164 88 Z"/>
      <path d="M174 134 C166 96 196 76 218 98 C232 114 224 134 214 134"/>
      <path d="M196 86 C206 72 222 76 216 90 Z"/>
      <circle cx="236" cy="116" r="10"/><circle cx="250" cy="118" r="9"/><circle cx="242" cy="128" r="9"/>
      <circle cx="102" cy="122" r="14"/>
      <path d="M68 134 H292 L262 214 H98 Z"/>
      <path d="M78 156 H282 M86 178 H274 M94 198 H266"/>
      <path d="M112 134 L126 214 M156 134 L162 214 M204 134 L198 214 M248 134 L234 214"/>
    `),
  },
  {
    id: "la-rainbow",
    lesson: "Sky",
    title: "Sun, Clouds & Rainbow",
    titleSi: "හිරු, වලාකුළු සහ දේදුන්න",
    svgDataUrl: makeLineArtSvg(`
      <path d="M56 184 A124 124 0 0 1 304 184"/>
      <path d="M76 184 A104 104 0 0 1 284 184"/>
      <path d="M96 184 A84 84 0 0 1 264 184"/>
      <path d="M116 184 A64 64 0 0 1 244 184"/>
      <path d="M136 184 A44 44 0 0 1 224 184"/>
      <circle cx="292" cy="54" r="24"/><circle cx="284" cy="49" r="2"/><circle cx="300" cy="49" r="2"/><path d="M283 60 Q292 68 301 60"/>
      <path d="M292 18 V24 M292 84 V90 M256 54 H262 M322 54 H328 M266 28 L271 33 M313 75 L318 80 M266 80 L271 75 M313 33 L318 28"/>
      <path d="M36 206 C18 206 16 178 36 176 C44 156 78 156 86 176 C108 178 106 206 86 206 Z"/>
      <path d="M268 206 C250 206 248 178 268 176 C276 156 310 156 318 176 C340 178 338 206 318 206 Z"/>
      <polygon points="180,34 184,46 196,46 186,53 190,65 180,58 170,65 174,53 164,46 176,46"/>
      <polygon points="62,78 65,86 73,86 66,91 69,99 62,94 55,99 58,91 51,86 59,86"/>
      <polygon points="222,74 225,82 233,82 226,87 229,95 222,90 215,95 218,87 211,82 219,82"/>
    `),
  },
];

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

function createOutlineStamp(
  drawFn: (ctx: CanvasRenderingContext2D, size: number) => void,
  size: number
): HTMLCanvasElement {
  const s = Math.max(96, Math.min(340, Math.round(size)));
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, s, s);
  drawFn(ctx, s);

  const d = ctx.getImageData(0, 0, s, s).data;
  const gray = new Float32Array(s * s);
  for (let i = 0; i < s * s; i++) {
    gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  }
  const out = ctx.createImageData(s, s);
  const thresh = 28;
  for (let y = 1; y < s - 1; y++) {
    for (let x = 1; x < s - 1; x++) {
      const idx = y * s + x;
      const gx =
        -gray[(y - 1) * s + (x - 1)] + gray[(y - 1) * s + (x + 1)] -
        2 * gray[y * s + (x - 1)] + 2 * gray[y * s + (x + 1)] -
        gray[(y + 1) * s + (x - 1)] + gray[(y + 1) * s + (x + 1)];
      const gy =
        -gray[(y - 1) * s + (x - 1)] - 2 * gray[(y - 1) * s + x] - gray[(y - 1) * s + (x + 1)] +
        gray[(y + 1) * s + (x - 1)] + 2 * gray[(y + 1) * s + x] + gray[(y + 1) * s + (x + 1)];
      const mag = Math.sqrt(gx * gx + gy * gy);
      const val = mag > thresh ? Math.max(15, 255 - Math.round((mag - thresh) * 4.5)) : 255;
      const o = idx * 4;
      out.data[o] = val;
      out.data[o + 1] = val;
      out.data[o + 2] = val;
      out.data[o + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

export function ColouringLibraryScreen({
  isTrial,
  onRequestUpgrade,
}: ColouringLibraryScreenProps) {
  const [tab, setTab] = useState<"env" | "builder" | "line-art" | "converter">("env");
  const [gradeFilter, setGradeFilter] = useState<string>("All sheets");
  const [lessonFilter, setLessonFilter] = useState<string>("All lessons");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(24);
  const [bwMode, setBwMode] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showCutGuides, setShowCutGuides] = useState(true);

  const [previewEnv, setPreviewEnv] = useState<EnvironmentSheetDef | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const [previewLine, setPreviewLine] = useState<LineArtSheet | null>(null);
  const [customSourceUrl, setCustomSourceUrl] = useState("");
  const [customOutlineUrl, setCustomOutlineUrl] = useState("");
  const [edgeThreshold, setEdgeThreshold] = useState(38);

  const lessonsForGrade = useMemo(() => {
    const pool =
      gradeFilter === "All sheets"
        ? ENVIRONMENT_SHEETS
        : ENVIRONMENT_SHEETS.filter((s) => s.grade === gradeFilter);
    const seen = new Map<string, string>();
    pool.forEach((s) => {
      if (!seen.has(s.lessonEn)) seen.set(s.lessonEn, s.lessonSi);
    });
    return Array.from(seen.entries());
  }, [gradeFilter]);

  const filteredEnvSheets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENVIRONMENT_SHEETS.filter((s) => {
      if (gradeFilter !== "All sheets" && s.grade !== gradeFilter) return false;
      if (lessonFilter !== "All lessons" && s.lessonEn !== lessonFilter) return false;
      if (!q) return true;
      return (
        s.titleEn.toLowerCase().includes(q) ||
        s.titleSi.includes(query) ||
        s.lessonEn.toLowerCase().includes(q) ||
        s.lessonSi.includes(query) ||
        (s.themeNo || "").includes(query) ||
        s.items.some((it) => it.labelEn.toLowerCase().includes(q) || it.labelSi.includes(query))
      );
    });
  }, [gradeFilter, lessonFilter, query]);

  const shownEnvSheets = filteredEnvSheets.slice(0, visibleCount);

  const renderEnvSheetCanvas = useCallback(
    async (sheet: EnvironmentSheetDef): Promise<HTMLCanvasElement> => {
      if (typeof document !== "undefined" && "fonts" in document) {
        try {
          await document.fonts.load('700 28px "Noto Sans Sinhala"');
          await document.fonts.ready;
        } catch {
          // safe fallback
        }
      }

      const uniqueSrcs = Array.from(
        new Set(
          [
            ...sheet.items.map((it) => it.imageSrc || ""),
            ...(sheet.posterPanels || []).map((p) => p.imageSrc || ""),
            sheet.diagramSrc || "",
          ].filter(Boolean)
        )
      );
      const imgMap = new Map<string, HTMLImageElement | null>();
      await Promise.all(
        uniqueSrcs.map(async (src) => {
          imgMap.set(src, await loadImg(src));
        })
      );

      const wPx = 1240;
      const hPx = 1754;
      const c = document.createElement("canvas");
      c.width = wPx;
      c.height = hPx;
      const ctx = c.getContext("2d");
      if (!ctx) return c;

      const fontStack = '"Noto Sans Sinhala", "Inter", Arial, sans-serif';
      const pad = 60;
      const accent = bwMode ? "#0f172a" : sheet.accent;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, wPx, hPx);

      // Authentic Sri Lankan Theme Header
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(pad, pad, wPx - pad * 2, 134, 14);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = `700 20px ${fontStack}`;
      ctx.fillStyle = accent;
      const themePrefix = sheet.themeNo ? `${sheet.themeNo} · ` : "";
      ctx.fillText(
        `${sheet.grade}  |  ${themePrefix}${sheet.lessonSi} (${sheet.lessonEn})`,
        wPx / 2,
        pad + 18,
        wPx - pad * 2 - 40
      );
      ctx.font = `800 34px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(`${sheet.titleSi} — ${sheet.titleEn}`, wPx / 2, pad + 52, wPx - pad * 2 - 40);
      ctx.font = `500 17px ${fontStack}`;
      ctx.fillStyle = "#475569";
      ctx.fillText("Name / නම: ______________________________   Grade / Date: _______________", wPx / 2, pad + 100);

      const startY = pad + 168;
      const availW = wPx - pad * 2;
      const availH = hPx - startY - pad - 42;
      const layout = sheet.layout || "grid";

      // ─── LAYOUT 1: Labeled Textbook Diagram ───────────────────────────
      if (layout === "diagram" && sheet.diagramSrc) {
        const diagImg = imgMap.get(sheet.diagramSrc);
        const boxH = Math.min(880, availH * 0.72);
        const boxY = startY + 24;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(pad, boxY, availW, boxH, 18);
        ctx.stroke();

        if (diagImg) {
          if (bwMode) {
            const stamp = createOutlineStamp((octx, s) => {
              const asp = diagImg.naturalWidth / Math.max(1, diagImg.naturalHeight);
              let dw = s * 0.92;
              let dh = dw / asp;
              if (dh > s * 0.92) {
                dh = s * 0.92;
                dw = dh * asp;
              }
              octx.drawImage(diagImg, (s - dw) / 2, (s - dh) / 2, dw, dh);
            }, 340);
            const asp = diagImg.naturalWidth / Math.max(1, diagImg.naturalHeight);
            let dw = availW - 40;
            let dh = dw / asp;
            if (dh > boxH - 40) {
              dh = boxH - 40;
              dw = dh * asp;
            }
            ctx.drawImage(stamp, pad + (availW - dw) / 2, boxY + (boxH - dh) / 2, dw, dh);
          } else {
            const asp = diagImg.naturalWidth / Math.max(1, diagImg.naturalHeight);
            let dw = availW - 40;
            let dh = dw / asp;
            if (dh > boxH - 40) {
              dh = boxH - 40;
              dw = dh * asp;
            }
            ctx.drawImage(diagImg, pad + (availW - dw) / 2, boxY + (boxH - dh) / 2, dw, dh);
          }
        }

        // Sharp HarfBuzz Sinhala/EN callout lines rendered straight on Canvas 2D
        if (showLabels && sheet.callouts) {
          sheet.callouts.forEach((co) => {
            const ax = pad + co.x * availW;
            const ay = boxY + co.y * boxH;
            const pillW = 216;
            const pillH = 52;
            const rawLx = pad + co.lx * availW;
            const rawLy = boxY + co.ly * boxH;
            const pillX = Math.max(pad + 12, Math.min(pad + availW - pillW - 12, rawLx));
            const pillY = Math.max(boxY + 12, Math.min(boxY + boxH - pillH - 12, rawLy));
            const lineEndX = pillX + pillW < ax ? pillX + pillW : pillX > ax ? pillX : pillX + pillW / 2;
            const lineEndY = pillY + pillH / 2;

            ctx.save();
            ctx.strokeStyle = "#0f172a";
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(lineEndX, lineEndY);
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(ax, ay, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(ax, ay, 5.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "rgba(255,255,255,0.95)";
            ctx.strokeStyle = accent;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(pillX, pillY, pillW, pillH, 10);
            ctx.fill();
            ctx.stroke();

            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            ctx.font = `700 19px ${fontStack}`;
            ctx.fillStyle = "#0f172a";
            ctx.fillText(co.labelSi, pillX + 12, pillY + 6, pillW - 24);
            ctx.font = `600 14px ${fontStack}`;
            ctx.fillStyle = "#475569";
            ctx.fillText(co.labelEn, pillX + 12, pillY + 29, pillW - 24);
            ctx.restore();
          });
        }

        // Bottom Student Copy / Colouring Practice Notes Lines
        const noteY = boxY + boxH + 46;
        ctx.textAlign = "left";
        ctx.font = `700 22px ${fontStack}`;
        ctx.fillStyle = accent;
        ctx.fillText(
          showLabels
            ? "සටහන් / Notes (Write 3 facts you learned):"
            : "රූපයේ කොටස් නම් කරන්න / Label the parts of the diagram:",
          pad,
          noteY
        );
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        for (let line = 0; line < 6; line++) {
          const ly = noteY + 58 + line * 52;
          if (ly > hPx - 78) break;
          ctx.beginPath();
          ctx.moveTo(pad, ly);
          ctx.lineTo(wPx - pad, ly);
          ctx.stroke();
        }
      }

      // ─── LAYOUT 2: 2-Panel Cultural Poster ───────────────────────────
      else if (layout === "poster" && sheet.posterPanels && sheet.posterPanels.length > 0) {
        const panelGap = 32;
        const pCount = sheet.posterPanels.length;
        const pH = (availH - panelGap * (pCount - 1)) / pCount;

        sheet.posterPanels.forEach((panel, idx) => {
          const py = startY + idx * (pH + panelGap);
          ctx.save();
          ctx.fillStyle = "#fffdf8";
          ctx.strokeStyle = accent;
          ctx.lineWidth = 4;
          if (showCutGuides) ctx.setLineDash([14, 10]);
          ctx.beginPath();
          ctx.roundRect(pad, py, availW, pH, 20);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          const img = panel.imageSrc ? imgMap.get(panel.imageSrc) : null;
          const picMaxH = pH - (showLabels ? 165 : 64);
          const picMaxW = availW - 80;
          if (img) {
            const asp = img.naturalWidth / Math.max(1, img.naturalHeight);
            let dw = picMaxW;
            let dh = dw / asp;
            if (dh > picMaxH) {
              dh = picMaxH;
              dw = dh * asp;
            }
            const px = pad + (availW - dw) / 2;
            const imgY = py + 28 + (picMaxH - dh) / 2;
            if (bwMode) {
              const stamp = createOutlineStamp((octx, s) => {
                let sw = s * 0.92;
                let sh = sw / asp;
                if (sh > s * 0.92) {
                  sh = s * 0.92;
                  sw = sh * asp;
                }
                octx.drawImage(img, (s - sw) / 2, (s - sh) / 2, sw, sh);
              }, 340);
              ctx.drawImage(stamp, px, imgY, dw, dh);
            } else {
              ctx.drawImage(img, px, imgY, dw, dh);
            }
          }

          if (showLabels) {
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.font = `800 30px ${fontStack}`;
            ctx.fillStyle = accent;
            ctx.fillText(panel.titleSi, wPx / 2, py + pH - 122, availW - 48);
            ctx.font = `700 20px ${fontStack}`;
            ctx.fillStyle = "#334155";
            ctx.fillText(panel.titleEn, wPx / 2, py + pH - 82, availW - 48);
            if (panel.captionSi) {
              ctx.font = `500 18px ${fontStack}`;
              ctx.fillStyle = "#64748b";
              ctx.fillText(panel.captionSi, wPx / 2, py + pH - 48, availW - 48);
            }
          }
          ctx.restore();
        });
      }

      // ─── LAYOUT 3: Adaptive Cut-and-Paste Grid (4/6/9/12/15 items) ───
      else {
        const cols = sheet.cols || 3;
        const rows = Math.max(1, Math.ceil(sheet.items.length / cols));
        const gap = rows >= 5 ? 14 : 20;
        const cellW = (availW - gap * (cols - 1)) / cols;
        const cellH = Math.min(rows >= 4 ? 330 : 395, (availH - gap * (rows - 1)) / rows);
        const totalGridH = rows * cellH + (rows - 1) * gap;
        const gridTop = startY + (availH - totalGridH) / 2;

        sheet.items.forEach((item, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const x = pad + col * (cellW + gap);
          const y = gridTop + row * (cellH + gap);

          ctx.save();
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = showCutGuides ? "#64748b" : accent;
          ctx.lineWidth = showCutGuides ? 2.6 : 3.2;
          if (showCutGuides) ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.roundRect(x, y, cellW, cellH, 14);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          const picBox = Math.min(cellW * 0.78, cellH * (showLabels ? 0.61 : 0.78));
          const picCx = x + cellW / 2;
          const picCy = y + cellH * (showLabels ? 0.39 : 0.5);
          const loadedImg = item.imageSrc ? imgMap.get(item.imageSrc) : null;

          const drawGraphic = (tctx: CanvasRenderingContext2D, s: number, cx: number, cy: number) => {
            tctx.save();
            tctx.globalAlpha = 1;
            tctx.fillStyle = "#0f172a";
            if (loadedImg) {
              const aspect = loadedImg.naturalWidth / Math.max(1, loadedImg.naturalHeight);
              let dw = s;
              let dh = s;
              if (aspect > 1) dh = dw / aspect;
              else dw = dh * aspect;
              tctx.drawImage(loadedImg, cx - dw / 2, cy - dh / 2, dw, dh);
            } else {
              tctx.font = `${Math.round(s * 0.70)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
              tctx.textAlign = "center";
              tctx.textBaseline = "middle";
              tctx.fillText(item.emoji, cx, cy);
            }
            tctx.restore();
          };

          if (bwMode) {
            const outline = createOutlineStamp(
              (octx, s) => drawGraphic(octx, s * 0.88, s / 2, s / 2),
              picBox
            );
            ctx.drawImage(outline, picCx - picSizeSafe(picBox) / 2, picCy - picSizeSafe(picBox) / 2, picSizeSafe(picBox), picSizeSafe(picBox));
          } else {
            drawGraphic(ctx, picBox, picCx, picCy);
          }

          if (showLabels) {
            const siPx = rows >= 4 ? 19 : 22;
            const enPx = rows >= 4 ? 14 : 17;
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.font = `700 ${siPx}px ${fontStack}`;
            ctx.fillStyle = "#0f172a";
            ctx.fillText(item.labelSi, x + cellW / 2, y + cellH * 0.73, cellW - 18);
            ctx.font = `600 ${enPx}px ${fontStack}`;
            ctx.fillStyle = "#475569";
            ctx.fillText(item.labelEn, x + cellW / 2, y + cellH * 0.85, cellW - 18);
          }
          ctx.restore();
        });
      }

      ctx.font = `500 15px ${fontStack}`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.fillText(
        layout === "grid"
          ? "Cut along dashed lines to paste in your Environment book  ·  A4 Print Ready"
          : "Sri Lankan Environment Studies (පරිසරය)  ·  A4 Print Ready Sheet",
        wPx / 2,
        hPx - 32
      );
      return c;
    },
    [bwMode, showLabels, showCutGuides]
  );

  // Render exact A4 Canvas inside Preview Modal so Preview == PDF == Print 100%!
  useEffect(() => {
    if (!previewEnv) return;
    let cancelled = false;
    setPreviewLoading(true);
    renderEnvSheetCanvas(previewEnv)
      .then((c) => {
        if (cancelled || !previewCanvasRef.current) return;
        const dst = previewCanvasRef.current;
        dst.width = c.width;
        dst.height = c.height;
        const ctx = dst.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, dst.width, dst.height);
          ctx.drawImage(c, 0, 0);
        }
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [previewEnv, renderEnvSheetCanvas]);

  const exportEnvPdf = async (sheet: EnvironmentSheetDef) => {
    if (isTrial) {
      onRequestUpgrade("Saving Environment Picture Sheet PDF requires Full Access");
      return;
    }
    const c = await renderEnvSheetCanvas(sheet);
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
    pdf.save(`${sheet.id}.pdf`);
  };

  const exportEnvPng = async (sheet: EnvironmentSheetDef) => {
    if (isTrial) {
      onRequestUpgrade("Saving Environment Picture Sheet PNG requires Full Access");
      return;
    }
    const c = await renderEnvSheetCanvas(sheet);
    downloadCanvasPng(c, sheet.id);
  };

  const printEnvSheet = async (sheet: EnvironmentSheetDef) => {
    if (isTrial) {
      onRequestUpgrade("Printing Environment Picture Sheet requires Full Access");
      return;
    }
    const c = await renderEnvSheetCanvas(sheet);
    printCanvasOnA4(c, "portrait");
  };

  const convertToLineArt = (src: string, thresh: number) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(60, Math.round(img.width * scale));
      const h = Math.max(60, Math.round(img.height * scale));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const srcData = ctx.getImageData(0, 0, w, h).data;
      const gray = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        gray[i] = 0.299 * srcData[i * 4] + 0.587 * srcData[i * 4 + 1] + 0.114 * srcData[i * 4 + 2];
      }
      const out = ctx.createImageData(w, h);
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          const gx =
            -gray[(y - 1) * w + (x - 1)] + gray[(y - 1) * w + (x + 1)] -
            2 * gray[y * w + (x - 1)] + 2 * gray[y * w + (x + 1)] -
            gray[(y + 1) * w + (x - 1)] + gray[(y + 1) * w + (x + 1)];
          const gy =
            -gray[(y - 1) * w + (x - 1)] - 2 * gray[(y - 1) * w + x] - gray[(y - 1) * w + (x + 1)] +
            gray[(y + 1) * w + (x - 1)] + 2 * gray[(y + 1) * w + x] + gray[(y + 1) * w + (x + 1)];
          const v = Math.sqrt(gx * gx + gy * gy) > thresh ? 22 : 255;
          const o = idx * 4;
          out.data[o] = v;
          out.data[o + 1] = v;
          out.data[o + 2] = v;
          out.data[o + 3] = 255;
        }
      }
      ctx.putImageData(out, 0, 0);
      setCustomOutlineUrl(c.toDataURL("image/png"));
    };
    img.src = src;
  };

  const renderAndPrintImage = (imgUrl: string, title: string, downloadPdf = false) => {
    if (isTrial) {
      onRequestUpgrade("Exporting colouring sheets requires Full Access");
      return;
    }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 1240;
      c.height = 1754;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.font = '700 32px "Noto Sans Sinhala", "Inter", Arial, sans-serif';
      ctx.fillText(title, c.width / 2, 90);
      ctx.font = '500 20px "Inter", Arial, sans-serif';
      ctx.fillStyle = "#475569";
      ctx.fillText("Name: ___________________________   Grade / Date: _______________", c.width / 2, 148);
      const maxW = 1080;
      const maxH = 1420;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      let dw = maxW;
      let dh = dw / aspect;
      if (dh > maxH) {
        dh = maxH;
        dw = dh * aspect;
      }
      ctx.drawImage(img, (c.width - dw) / 2, 200, dw, dh);
      if (downloadPdf) {
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
        pdf.save(`${title.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`);
      } else {
        printCanvasOnA4(c, "portrait");
      }
    };
    img.src = imgUrl;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            පරිසරය පින්තූර පත්‍ර · GRADE 1–4 SYLLABUS, DIAGRAMS &amp; CUSTOM SHEET BUILDER
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">වර්ණ පින්තූර පුස්තකාලය · Picture Library</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {ENVIRONMENT_SHEETS.length} Sri Lankan Environment cutout sheets (all Grade 1–4 lessons + 4 labeled textbook diagrams) · Build your own photo sheets · Colouring &amp; Outline tools
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-bold">
          {(
            [
              ["env", `Environment Sheets (${ENVIRONMENT_SHEETS.length})`, ImageIcon],
              ["builder", "Custom රූප කොළ Builder", Layers],
              ["line-art", `Line-Art Colouring (${LINE_ART_SHEETS.length})`, Palette],
              ["converter", "Photo → Outline", Upload],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl cursor-pointer ${
                tab === id
                  ? "bg-[var(--primary-blue)] text-white"
                  : "bg-[var(--surface-input)] border border-[var(--line-blue)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Full Grade 1-4 Sri Lankan Environment Picture Cutout Sheets */}
      {tab === "env" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
                  <input
                    id="env-search"
                    name="envSearch"
                    aria-label="Search Environment picture sheets"
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setVisibleCount(24);
                    }}
                    placeholder="Search lesson or sheet (සතුන්, වද මල, School, Water)..."
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-9 pr-3 text-xs outline-none"
                  />
                </div>
                <select
                  id="env-lesson-filter"
                  aria-label="Filter by lesson"
                  value={lessonFilter}
                  onChange={(e) => {
                    setLessonFilter(e.target.value);
                    setVisibleCount(24);
                  }}
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs font-semibold outline-none max-w-[250px]"
                >
                  <option value="All lessons">All lessons ({lessonsForGrade.length})</option>
                  {lessonsForGrade.map(([en, si]) => (
                    <option key={en} value={en}>
                      {si} · {en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label htmlFor="env-bw" className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input id="env-bw" name="bwMode" type="checkbox" checked={bwMode} onChange={(e) => setBwMode(e.target.checked)} />
                  B&amp;W Outline
                </label>
                <label htmlFor="env-labels" className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input id="env-labels" name="showLabels" type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} />
                  Show labels
                </label>
                <label htmlFor="env-cut" className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input id="env-cut" name="showCutGuides" type="checkbox" checked={showCutGuides} onChange={(e) => setShowCutGuides(e.target.checked)} />
                  Dashed cut lines
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {["All sheets", ...ENV_GRADES].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGradeFilter(g);
                      setLessonFilter("All lessons");
                      setVisibleCount(24);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      gradeFilter === g
                        ? "bg-[var(--primary-blue)] text-white"
                        : "bg-[var(--surface-input)] text-[var(--muted)]"
                    }`}
                  >
                    {g} (
                    {g === "All sheets"
                      ? ENVIRONMENT_SHEETS.length
                      : ENVIRONMENT_SHEETS.filter((s) => s.grade === g).length}
                    )
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-bold text-[var(--muted)]">
                Showing {shownEnvSheets.length} of {filteredEnvSheets.length} sheets
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shownEnvSheets.map((sheet) => (
              <div
                key={sheet.id}
                className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-col gap-3"
              >
                {/* Realistic Miniature A4 Paper Sheet Preview */}
                {sheet.layout === "diagram" && sheet.diagramSrc ? (
                  <div className="rounded-xl border border-slate-300 bg-white p-2 h-[142px] flex items-center justify-center overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sheet.diagramSrc}
                      alt={sheet.titleEn}
                      className={`max-h-full max-w-full object-contain ${bwMode ? "grayscale contrast-150" : ""}`}
                    />
                  </div>
                ) : sheet.layout === "poster" && sheet.posterPanels ? (
                  <div className="rounded-xl border border-slate-300 bg-white p-2 h-[142px] grid grid-cols-2 gap-1.5 overflow-hidden">
                    {sheet.posterPanels.map((p, i) => (
                      <div key={i} className="rounded-lg border border-dashed border-slate-300 p-1.5 flex flex-col items-center justify-center">
                        {p.imageSrc && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.imageSrc}
                            alt={p.titleEn}
                            className={`max-h-[76px] max-w-full object-contain ${bwMode ? "grayscale contrast-150" : ""}`}
                          />
                        )}
                        <span className="text-[9px] font-bold text-slate-700 truncate w-full text-center mt-1">
                          {p.titleSi}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className={`rounded-xl border bg-white p-2.5 grid grid-cols-3 gap-1.5 min-h-[142px] ${
                      showCutGuides ? "border-dashed border-slate-400" : "border-slate-200"
                    }`}
                  >
                    {sheet.items.slice(0, 6).map((it, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-slate-50/70 border border-slate-200/80 py-1.5 px-1 text-center flex flex-col items-center justify-center"
                      >
                        {it.imageSrc ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={it.imageSrc}
                            alt={it.labelEn}
                            className={`w-10 h-10 object-contain rounded ${bwMode ? "grayscale contrast-150 brightness-110" : ""}`}
                          />
                        ) : (
                          <span
                            className={`text-2xl leading-none block ${bwMode ? "grayscale contrast-150 brightness-110" : ""}`}
                          >
                            {it.emoji}
                          </span>
                        )}
                        {showLabels && (
                          <span className="block w-full text-[9px] font-bold text-slate-700 truncate mt-0.5">
                            {it.labelSi}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-block px-2 py-0.5 rounded text-[10px] font-bold text-white"
                      style={{ backgroundColor: sheet.accent }}
                    >
                      {sheet.grade} · {sheet.lessonSi}
                    </span>
                    {sheet.layout && sheet.layout !== "grid" && (
                      <span className="inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9.5px] font-bold uppercase">
                        {sheet.layout}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-extrabold mt-1">{sheet.titleSi}</h3>
                  <p className="text-[11px] text-[var(--muted)]">
                    {sheet.titleEn} ·{" "}
                    {sheet.layout === "diagram"
                      ? `${sheet.callouts?.length || 0} labeled parts`
                      : sheet.layout === "poster"
                      ? "2-panel A4 poster"
                      : `${sheet.items.length} cutout pictures`}
                  </p>
                </div>

                <div className="flex gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewEnv(sheet)}
                    className="flex-1 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => exportEnvPdf(sheet)}
                    className="px-2.5 py-1.5 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                    title="Download A4 PDF"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => printEnvSheet(sheet)}
                    className="flex-1 py-1.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                </div>
              </div>
            ))}
          </div>

          {visibleCount < filteredEnvSheets.length && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 24)}
                className="px-5 py-2.5 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] text-xs font-bold hover:bg-[var(--primary-blue)]/10 cursor-pointer"
              >
                තවත් පත්‍ර බලන්න · Show more sheets ({filteredEnvSheets.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Custom Photo රූප කොළ Builder */}
      {tab === "builder" && (
        <CustomEnvSheetBuilder
          bwMode={bwMode}
          showLabels={showLabels}
          showCutGuides={showCutGuides}
          onChangeBw={setBwMode}
          onChangeLabels={setShowLabels}
          onChangeCut={setShowCutGuides}
          renderSheetCanvas={renderEnvSheetCanvas}
          isTrial={isTrial}
          onRequestUpgrade={onRequestUpgrade}
        />
      )}

      {/* Tab 3: Classic Black & White Line-Art Colouring Pages */}
      {tab === "line-art" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LINE_ART_SHEETS.map((sheet) => (
            <div
              key={sheet.id}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3"
            >
              <div className="bg-white rounded-xl border border-slate-200 p-2 h-40 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sheet.svgDataUrl} alt={sheet.title} className="max-h-full max-w-full object-contain" />
              </div>
              <div>
                <span className="inline-block px-2 py-0.5 rounded bg-[var(--brand-soft)] text-[var(--brand-dark)] text-[10px] font-bold">
                  {sheet.lesson}
                </span>
                <p className="text-xs font-bold mt-1">{sheet.title}</p>
                <p className="text-[11px] text-[var(--muted)]">{sheet.titleSi}</p>
              </div>
              <div className="flex gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewLine(sheet)}
                  className="flex-1 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
                <button
                  type="button"
                  onClick={() => renderAndPrintImage(sheet.svgDataUrl, sheet.title, true)}
                  className="px-2.5 py-1.5 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  title="Download A4 PDF"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
                <button
                  type="button"
                  onClick={() => renderAndPrintImage(sheet.svgDataUrl, sheet.title, false)}
                  className="flex-1 py-1.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: On-Device Photo -> Colouring Outline Converter */}
      {tab === "converter" && (
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold">Photo → Colouring Page Outline Converter</h2>
              <p className="text-xs text-[var(--muted)]">
                Upload any cartoon, animal, or photo — converts cleanly on-device into printable black-and-white line art.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Upload photo
              <input
                id="converter-upload"
                name="converterUpload"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const url = String(reader.result || "");
                    setCustomSourceUrl(url);
                    convertToLineArt(url, edgeThreshold);
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>

          {customSourceUrl ? (
            <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-4 items-center">
              <div className="grid grid-cols-2 gap-3 bg-white rounded-xl p-3 border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={customSourceUrl} alt="Original" className="max-h-64 mx-auto object-contain rounded" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {customOutlineUrl && <img src={customOutlineUrl} alt="Outline" className="max-h-64 mx-auto object-contain rounded border border-slate-100" />}
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <label htmlFor="converter-threshold" className="font-semibold">Line detail threshold</label>
                    <span className="font-mono">{edgeThreshold}</span>
                  </div>
                  <input
                    id="converter-threshold"
                    name="edgeThreshold"
                    type="range"
                    min={15}
                    max={95}
                    value={edgeThreshold}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setEdgeThreshold(v);
                      convertToLineArt(customSourceUrl, v);
                    }}
                    className="w-full accent-[var(--primary-blue)]"
                  />
                </div>
                {customOutlineUrl && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => renderAndPrintImage(customOutlineUrl, "custom-colouring-page", true)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Save A4 PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => renderAndPrintImage(customOutlineUrl, "custom-colouring-page", false)}
                      className="w-full py-2.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print A4 Sheet
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-12 rounded-xl border border-dashed border-[var(--line-blue)] text-center text-xs text-[var(--muted)]">
              Click &ldquo;Upload photo&rdquo; above to turn any picture into a printable colouring page.
            </div>
          )}
        </div>
      )}

      {/* Exact A4 Canvas Preview Modal (Matches PDF/PNG/Print 100%!) */}
      {previewEnv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4">
          <div className="w-full max-w-3xl max-h-[94vh] flex flex-col rounded-2xl bg-white text-slate-900 shadow-2xl relative overflow-hidden">
            <div className="flex items-start justify-between gap-2 px-5 pt-4 pb-3 border-b shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase" style={{ color: previewEnv.accent }}>
                  {previewEnv.grade} · {previewEnv.lessonSi} ({previewEnv.lessonEn})
                </p>
                <h3 className="text-base sm:text-lg font-extrabold truncate">
                  {previewEnv.titleSi} — {previewEnv.titleEn}
                </h3>
                <div className="flex flex-wrap gap-3.5 mt-1.5 text-xs text-slate-700 font-semibold">
                  <label htmlFor="modal-bw" className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input id="modal-bw" type="checkbox" checked={bwMode} onChange={(e) => setBwMode(e.target.checked)} />
                    B&amp;W Outline
                  </label>
                  <label htmlFor="modal-labels" className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input id="modal-labels" type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} />
                    Show labels
                  </label>
                  <label htmlFor="modal-cut" className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input id="modal-cut" type="checkbox" checked={showCutGuides} onChange={(e) => setShowCutGuides(e.target.checked)} />
                    Dashed cut lines
                  </label>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewEnv(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-100 p-3 sm:p-4 flex justify-center relative">
              {previewLoading && (
                <span className="absolute top-5 right-5 z-10 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                  Rendering A4...
                </span>
              )}
              <canvas
                ref={previewCanvasRef}
                className="w-full max-w-[540px] h-auto rounded-lg shadow-lg bg-white"
                style={{ aspectRatio: "210 / 297" }}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 px-5 py-3 border-t bg-white shrink-0">
              <button
                type="button"
                onClick={() => exportEnvPng(previewEnv)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> PNG
              </button>
              <button
                type="button"
                onClick={() => exportEnvPdf(previewEnv)}
                className="px-4 py-2 rounded-xl border border-blue-600 text-blue-600 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Save A4 PDF
              </button>
              <button
                type="button"
                onClick={() => printEnvSheet(previewEnv)}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print A4 Sheet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Line-Art Preview Modal */}
      {previewLine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white text-slate-900 p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setPreviewLine(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="border-b pb-3 mb-4">
              <p className="text-xs font-bold uppercase text-emerald-700">{previewLine.lesson}</p>
              <h3 className="text-lg font-extrabold">
                {previewLine.title} ({previewLine.titleSi})
              </h3>
            </div>
            <div className="flex justify-center py-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewLine.svgDataUrl} alt={previewLine.title} className="w-full max-h-[420px] object-contain" />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => renderAndPrintImage(previewLine.svgDataUrl, previewLine.title, true)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Save A4 PDF
              </button>
              <button
                type="button"
                onClick={() => renderAndPrintImage(previewLine.svgDataUrl, previewLine.title, false)}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print A4 Sheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function picSizeSafe(val: number): number {
  return Math.max(48, val);
}
