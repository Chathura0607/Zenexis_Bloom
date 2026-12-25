import { jsPDF } from "jspdf";

export const PLATE_AND_CERT_FONTS = [
  "Georgia",
  "Segoe Script",
  "Arial",
  "Noto Sans Sinhala",
  "Times New Roman",
  "Verdana",
  "Courier New",
  "Impact",
];

// Procedural Sri Lankan-inspired golden crest emblem drawn cleanly onto canvas
export function drawNationalEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const r = size * 0.44;

  // Outer golden petal ring
  ctx.fillStyle = "#0e4d92";
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.02, 0, Math.PI * 2);
  ctx.fill();

  const petals = 16;
  ctx.strokeStyle = "#f2c14e";
  ctx.fillStyle = "#f2c14e";
  ctx.lineWidth = Math.max(1, r * 0.05);
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.9, r * 0.13, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a5a12";
    ctx.lineWidth = Math.max(0.5, r * 0.02);
    ctx.stroke();
    ctx.restore();
  }

  // White/gold inner collar
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e6b43c";
  ctx.lineWidth = Math.max(1.2, r * 0.08);
  ctx.stroke();

  // Blue ring
  ctx.fillStyle = "#1657a3";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();

  // Maroon shield centre
  ctx.fillStyle = "#8e1c2c";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f2c14e";
  ctx.lineWidth = Math.max(1, r * 0.06);
  ctx.stroke();

  // Stylized golden lion emblem silhouette
  ctx.fillStyle = "#f7cf5b";
  ctx.beginPath();
  ctx.arc(0, -r * 0.08, r * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-r * 0.04, r * 0.1, r * 0.22, r * 0.12, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Sword
  ctx.strokeStyle = "#f7cf5b";
  ctx.lineWidth = Math.max(1.2, r * 0.055);
  ctx.beginPath();
  ctx.moveTo(r * 0.14, r * 0.04);
  ctx.lineTo(r * 0.26, -r * 0.25);
  ctx.stroke();

  // Top Dharma wheel
  ctx.save();
  ctx.translate(0, -r * 1.18);
  ctx.fillStyle = "#0e4d92";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f2c14e";
  ctx.lineWidth = Math.max(1, r * 0.06);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24);
    ctx.stroke();
  }
  ctx.restore();

  // Bottom decorative pedestal bar
  ctx.fillStyle = "#1657a3";
  ctx.beginPath();
  ctx.roundRect(-r * 0.85, r * 0.82, r * 1.7, r * 0.28, r * 0.08);
  ctx.fill();
  ctx.strokeStyle = "#f2c14e";
  ctx.lineWidth = Math.max(1, r * 0.05);
  ctx.stroke();

  ctx.fillStyle = "#f7cf5b";
  ctx.beginPath();
  ctx.arc(-r * 0.52, r * 0.96, r * 0.13, 0, Math.PI * 2);
  ctx.arc(r * 0.52, r * 0.96, r * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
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

  // Ribbon tails
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-r * 0.52, r * 0.35);
  ctx.lineTo(-r * 0.72, r * 1.48);
  ctx.lineTo(-r * 0.28, r * 1.25);
  ctx.lineTo(-r * 0.05, r * 1.52);
  ctx.lineTo(0, r * 0.4);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(r * 0.52, r * 0.35);
  ctx.lineTo(r * 0.72, r * 1.48);
  ctx.lineTo(r * 0.28, r * 1.25);
  ctx.lineTo(r * 0.05, r * 1.52);
  ctx.lineTo(0, r * 0.4);
  ctx.closePath();
  ctx.fill();

  // Scalloped rosette outer edge
  const points = 24;
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? r * 1.04 : r * 0.9;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Inner circle
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = Math.max(1, r * 0.07);
  ctx.stroke();

  // Symbol / text
  ctx.fillStyle = "#fef3c7";
  ctx.font = `700 ${Math.max(10, r * 0.85)}px Georgia, "Noto Sans Sinhala", serif`;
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
  bold: boolean
): { width: number; height: number } {
  if (!text) return { width: 0, height: fontSizePx };
  ctx.save();
  const weight = bold ? "700" : "400";
  const fontStack = `"${font}", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif`;
  let actualSize = fontSizePx;
  ctx.font = `${weight} ${actualSize}px ${fontStack}`;
  let measured = ctx.measureText(text).width;
  if (maxWidth > 0 && measured > maxWidth) {
    const scale = Math.max(0.25, maxWidth / measured);
    actualSize = fontSizePx * scale;
    ctx.font = `${weight} ${actualSize}px ${fontStack}`;
    measured = ctx.measureText(text).width;
  }
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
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
