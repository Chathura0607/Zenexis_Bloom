import { jsPDF } from "jspdf";

export const PLATE_AND_CERT_FONTS = [
  "Playfair Display",
  "Lora",
  "Georgia",
  "Segoe Script",
  "Montserrat",
  "Arial",
  "Noto Sans Sinhala",
  "Abhaya Libre",
  "Times New Roman",
  "Verdana",
  "Courier New",
  "Impact",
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
  opts?: { italic?: boolean; letterSpacingPx?: number; wrap?: boolean; lineHeight?: number }
): { width: number; height: number } {
  if (!text) return { width: 0, height: fontSizePx };
  ctx.save();
  const weight = bold ? "700" : "400";
  const style = opts?.italic ? "italic" : "normal";
  const fontStack = `"${font}", "Noto Sans Sinhala", "Noto Sans Tamil", Georgia, serif`;
  let actualSize = fontSizePx;
  ctx.font = `${style} ${weight} ${actualSize}px ${fontStack}`;

  if (opts?.letterSpacingPx && "letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${opts.letterSpacingPx}px`;
  }

  ctx.fillStyle = color;
  ctx.textAlign = "center";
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
