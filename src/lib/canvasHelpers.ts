import { jsPDF } from "jspdf";

export const PLATE_AND_CERT_FONTS = [
  "Cinzel",
  "Playfair Display",
  "Great Vibes",
  "Lora",
  "Georgia",
  "Montserrat",
  "Abhaya Libre",
  "Noto Serif Sinhala",
  "Noto Sans Sinhala",
  "Segoe Script",
  "Times New Roman",
  "Arial",
  "Verdana",
];

// Cached real Sri Lankan National Emblem loaded from /emblem-lk.svg
let _emblemImg: HTMLImageElement | null = null;
let _emblemLoading = false;
const _emblemListeners: Set<() => void> = new Set();

export function getNationalEmblemImage(onLoad?: () => void): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (_emblemImg && _emblemImg.complete && _emblemImg.naturalWidth > 0) {
    return _emblemImg;
  }
  if (onLoad) _emblemListeners.add(onLoad);
  if (!_emblemLoading) {
    _emblemLoading = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      _emblemImg = img;
      _emblemLoading = false;
      _emblemListeners.forEach((cb) => cb());
      _emblemListeners.clear();
    };
    img.onerror = () => {
      _emblemLoading = false;
      _emblemListeners.clear();
    };
    img.src = "/emblem-lk.svg";
  }
  return null;
}

export function drawNationalEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  onAsyncLoad?: () => void
): void {
  const img = getNationalEmblemImage(onAsyncLoad);
  if (!img) return;
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  let drawW = size;
  let drawH = size;
  if (aspect > 1) drawH = drawW / aspect;
  else drawW = drawH * aspect;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  ctx.restore();
}

export function makeGoldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#7c5212");
  g.addColorStop(0.22, "#d8a440");
  g.addColorStop(0.42, "#fae6a2");
  g.addColorStop(0.58, "#b78122");
  g.addColorStop(0.8, "#f3d57a");
  g.addColorStop(1, "#7b5012");
  return g;
}

export function drawRibbonBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  diameter: number,
  color: string,
  text: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const r = diameter * 0.42;

  // Soft realistic cast shadow behind whole seal
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
  ctx.shadowBlur = Math.max(6, r * 0.3);
  ctx.shadowOffsetY = Math.max(2, r * 0.12);

  // Left & Right pleated satin ribbon tails
  const tailGrad = ctx.createLinearGradient(-r, 0, r, r * 1.6);
  tailGrad.addColorStop(0, color);
  tailGrad.addColorStop(0.5, "#11182744");
  tailGrad.addColorStop(1, color);

  const drawTail = (dir: -1 | 1) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(dir * r * 0.12, r * 0.3);
    ctx.lineTo(dir * r * 0.54, r * 0.3);
    ctx.lineTo(dir * r * 0.78, r * 1.54);
    ctx.lineTo(dir * r * 0.42, r * 1.28);
    ctx.lineTo(dir * r * 0.1, r * 1.56);
    ctx.closePath();
    ctx.fill();

    // Subtle metallic trim edge on ribbon tails
    ctx.strokeStyle = "#f4d37c";
    ctx.lineWidth = Math.max(0.8, r * 0.035);
    ctx.beginPath();
    ctx.moveTo(dir * r * 0.47, r * 0.35);
    ctx.lineTo(dir * r * 0.67, r * 1.44);
    ctx.stroke();
  };
  drawTail(-1);
  drawTail(1);
  ctx.restore();

  // Outer gold-foil scalloped rosette burst
  const outerGold = makeGoldGradient(ctx, -r, -r, r, r);
  const teeth = 36;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = Math.max(4, r * 0.18);
  ctx.shadowOffsetY = Math.max(1.5, r * 0.07);
  ctx.fillStyle = outerGold;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? r * 1.07 : r * 0.93;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Inner embossed metallic collar
  ctx.fillStyle = "#fff6d6";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
  ctx.fill();

  const innerGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.08, 0, 0, r * 0.82);
  innerGrad.addColorStop(0, color);
  innerGrad.addColorStop(1, "#0f172a66");

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.79, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = innerGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.79, 0, Math.PI * 2);
  ctx.fill();

  // Fine dotted gold ring inside seal
  ctx.setLineDash([Math.max(1.5, r * 0.08), Math.max(1.5, r * 0.07)]);
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = Math.max(1, r * 0.05);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.67, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center symbol / text
  ctx.fillStyle = "#fef3c7";
  ctx.font = `700 ${Math.max(10, r * 0.74)}px "Playfair Display", Georgia, "Noto Sans Sinhala", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text || "★", 0, r * 0.04);

  ctx.restore();
}

export function drawCalligraphicSignature(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx - width * 0.48, cy);
  const s = width / 180;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = 0.88;

  // Main sweeping fountain-pen stroke
  ctx.lineWidth = Math.max(1.4, 2.3 * s);
  ctx.beginPath();
  ctx.moveTo(8 * s, 10 * s);
  ctx.bezierCurveTo(22 * s, -28 * s, 44 * s, -24 * s, 32 * s, 8 * s);
  ctx.bezierCurveTo(26 * s, 22 * s, 18 * s, 16 * s, 44 * s, -4 * s);
  ctx.bezierCurveTo(56 * s, -12 * s, 54 * s, 14 * s, 68 * s, 4 * s);
  ctx.bezierCurveTo(78 * s, -4 * s, 78 * s, -22 * s, 88 * s, 2 * s);
  ctx.bezierCurveTo(96 * s, 18 * s, 106 * s, -6 * s, 118 * s, 0 * s);
  ctx.bezierCurveTo(132 * s, 6 * s, 146 * s, -8 * s, 166 * s, -1 * s);
  ctx.stroke();

  // Subtle trailing flourish underline
  ctx.lineWidth = Math.max(1.0, 1.35 * s);
  ctx.beginPath();
  ctx.moveTo(22 * s, 18 * s);
  ctx.bezierCurveTo(64 * s, 13 * s, 116 * s, 11 * s, 158 * s, 9 * s);
  ctx.stroke();
  ctx.restore();
}

export function drawCredentialQrStamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seedText: string,
  fgColor: string,
  bgColor = "#ffffff"
): void {
  const modules = 19;
  const pad = Math.max(4, size * 0.09);
  const cell = (size - pad * 2) / modules;

  // Deterministic pseudo-random matrix from credential ID
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const nextBit = () => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    return (hash >>> 0) % 100 < 52;
  };

  ctx.save();
  // Clean frame box
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = `${fgColor}44`;
  ctx.lineWidth = Math.max(1, size * 0.018);
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, Math.max(4, size * 0.08));
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = fgColor;

  const isFinderZone = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= modules - 7) || (r >= modules - 7 && c < 7);

  const drawFinder = (r0: number, c0: number) => {
    const fx = x + pad + c0 * cell;
    const fy = y + pad + r0 * cell;
    ctx.fillRect(fx, fy, cell * 7, cell * 7);
    ctx.fillStyle = bgColor;
    ctx.fillRect(fx + cell, fy + cell, cell * 5, cell * 5);
    ctx.fillStyle = fgColor;
    ctx.fillRect(fx + cell * 2, fy + cell * 2, cell * 3, cell * 3);
  };

  drawFinder(0, 0);
  drawFinder(0, modules - 7);
  drawFinder(modules - 7, 0);

  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (isFinderZone(r, c)) continue;
      if (nextBit()) {
        ctx.fillRect(x + pad + c * cell, y + pad + r * cell, cell * 0.92, cell * 0.92);
      }
    }
  }

  // Micro VERIFY caption under QR frame
  ctx.font = `700 ${Math.max(7, size * 0.12)}px "Montserrat", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = fgColor;
  ctx.fillText("SCAN TO VERIFY", x + size / 2, y + size + Math.max(3, size * 0.05));
  ctx.restore();
}

export function drawFittedTextLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: string,
  fontSizePx: number,
  color: string,
  bold: boolean,
  opts?: { italic?: boolean; align?: "left" | "center" | "right"; letterSpacingPx?: number; wrap?: boolean; lineHeight?: number }
): { width: number; height: number } {
  if (!text) return { width: 0, height: fontSizePx };
  ctx.save();
  const weight = bold ? "700" : "400";
  const style = opts?.italic ? "italic" : "normal";
  const align = opts?.align ?? "center";
  const fontStack = `"${font}", "Noto Sans Sinhala", "Noto Sans Tamil", Georgia, serif`;
  let actualSize = fontSizePx;
  ctx.font = `${style} ${weight} ${actualSize}px ${fontStack}`;

  if (opts?.letterSpacingPx && "letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${opts.letterSpacingPx}px`;
  }

  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";

  if (opts?.wrap && maxWidth > 0) {
    const words = text.split(/\s+/);
    const wrappedLines: string[] = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth || !current) {
        current = candidate;
      } else {
        wrappedLines.push(current);
        current = word;
      }
    }
    if (current) wrappedLines.push(current);

    const lh = actualSize * (opts.lineHeight ?? 1.44);
    const totalH = wrappedLines.length * lh;
    let widest = 0;
    const startY = y - (totalH - lh) / 2;
    wrappedLines.forEach((ln, idx) => {
      const mw = ctx.measureText(ln).width;
      if (mw > widest) widest = mw;
      ctx.fillText(ln, x, startY + idx * lh);
    });
    ctx.restore();
    return { width: Math.max(widest, 24), height: totalH };
  }

  let measured = ctx.measureText(text).width;
  if (maxWidth > 0 && measured > maxWidth) {
    const scale = Math.max(0.25, maxWidth / measured);
    actualSize = fontSizePx * scale;
    ctx.font = `${style} ${weight} ${actualSize}px ${fontStack}`;
    measured = ctx.measureText(text).width;
  }
  ctx.fillText(text, x, y);
  ctx.restore();
  return { width: Math.max(measured, 24), height: actualSize * 1.2 };
}

export function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): void {
  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".png") ? filename : `${filename}.png`;
  a.click();
}

export function downloadCanvasOnA4Pdf(
  canvas: HTMLCanvasElement,
  filename: string,
  orientation: "portrait" | "landscape",
  contentWidthMm?: number,
  contentHeightMm?: number
): void {
  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format: "a4",
  });
  const pageW = orientation === "landscape" ? 297 : 210;
  const pageH = orientation === "landscape" ? 210 : 297;
  const imgData = canvas.toDataURL("image/png", 1.0);

  if (contentWidthMm && contentHeightMm) {
    const w = Math.min(contentWidthMm, pageW - 10);
    const scale = w / contentWidthMm;
    const h = Math.min(contentHeightMm * scale, pageH - 10);
    const x = (pageW - w) / 2;
    const y = (pageH - h) / 2;
    pdf.addImage(imgData, "PNG", x, y, w, h, undefined, "FAST");
  } else {
    pdf.addImage(imgData, "PNG", 0, 0, pageW, pageH, undefined, "FAST");
  }

  pdf.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}

export function printCanvasOnA4(
  canvas: HTMLCanvasElement,
  orientation: "portrait" | "landscape",
  contentWidthMm?: number,
  contentHeightMm?: number
): void {
  const imgData = canvas.toDataURL("image/png");
  const win = window.open("", "_blank", "width=1000,height=720");
  if (!win) {
    window.print();
    return;
  }
  const sizeCss =
    contentWidthMm && contentHeightMm
      ? `width:${contentWidthMm}mm;height:${contentHeightMm}mm;max-width:96%;max-height:96%;`
      : `width:100%;height:100%;object-fit:contain;`;
  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Print A4</title>
        <style>
          @page { size: A4 ${orientation}; margin: 0; }
          * { box-sizing: border-box; }
          html, body { margin: 0; padding: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #fff; }
          img { ${sizeCss} display: block; }
        </style>
      </head>
      <body>
        <img src="${imgData}" onload="setTimeout(() => { window.print(); }, 180)" />
      </body>
    </html>
  `);
  win.document.close();
}
