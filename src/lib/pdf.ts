import { jsPDF } from "jspdf";
import { A4SheetSettings, StickerDesign, StickerFieldStyle } from "./types";

function hasSinhala(text: string): boolean {
  return /[\u0D80-\u0DFF]/.test(text);
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function formatGradeDisplay(design: StickerDesign): string {
  const g = design.grade || "";
  const c = design.classDivision || "";
  if (!design.showClassDivision || !c || c === "No class") return g;
  if (design.gradeFormat === "5-A") {
    const num = g.replace(/[^\d]/g, "") || g;
    return `${num}-${c}`;
  }
  if (design.gradeFormat === "Grade 5 · Class A") {
    const num = g.replace(/[^\d]/g, "");
    return num ? `Grade ${Number(num)} · Class ${c}` : `${g} · Class ${c}`;
  }
  return `${g} - ${c}`;
}

export function resolveFieldText(design: StickerDesign, fieldKey: keyof StickerDesign["fields"], subjectName?: string): string {
  const f = design.fields[fieldKey];
  if (fieldKey === "name") return f.text || design.studentName || "";
  if (fieldKey === "school") return f.text || design.schoolName || "";
  if (fieldKey === "grade") return f.text || formatGradeDisplay(design);
  if (fieldKey === "subject") return subjectName !== undefined ? subjectName : f.text;
  return f.text || "";
}

export async function renderStickerToCanvas(
  design: StickerDesign,
  subjectName?: string,
  photoOverride?: string,
  pxPerMm = 11.811 // ~300 DPI
): Promise<HTMLCanvasElement> {
  const w = Math.max(120, Math.round(design.widthMm * pxPerMm));
  const h = Math.max(90, Math.round(design.heightMm * pxPerMm));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const scale = pxPerMm / 4; // maps base sticker UI px -> print px
  const radius = Math.min(w / 2, h / 2, design.borderRadiusPx * (pxPerMm / 4));

  // Rounded clip
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, radius);
  ctx.clip();

  // Background
  if (design.bgFillStyle === "gradient") {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, design.bgColor);
    grad.addColorStop(1, design.bgColor2);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = design.bgColor;
  }
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative pattern
  if (design.pattern && design.pattern !== "none") {
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = design.accentColor;
    ctx.strokeStyle = design.accentColor;
    const step = 18 * scale;
    if (design.pattern === "dots") {
      for (let x = step / 2; x < w; x += step) {
        for (let y = step / 2; y < h; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (design.pattern === "stripes") {
      ctx.lineWidth = 4 * scale;
      for (let x = -h; x < w + h; x += step * 1.4) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
      }
    } else if (design.pattern === "grid") {
      ctx.lineWidth = 0.8 * scale;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Decorations & Photos (aspect-ratio safe; transparent PNG cutouts render cleanly on any background)
  const sortedDecs = [...design.decorations].sort((a, b) => a.zIndex - b.zIndex);
  for (const dec of sortedDecs) {
    const img = await loadImage(dec.src);
    if (!img) continue;
    const drawH = (dec.size / 100) * h;
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const drawW = drawH * aspect;
    const cx = (dec.x / 100) * w;
    const cy = (dec.y / 100) * h;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((dec.rotation * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  const activePhoto = photoOverride || design.photoForAllUrl;
  if (activePhoto) {
    const photoImg = await loadImage(activePhoto);
    if (photoImg) {
      const pSize = Math.min(w * 0.24, h * 0.68);
      const px = w - pSize - 10 * scale;
      const py = (h - pSize) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(px + pSize / 2, py + pSize / 2, pSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(photoImg, px, py, pSize, pSize);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(px + pSize / 2, py + pSize / 2, pSize / 2, 0, Math.PI * 2);
      ctx.strokeStyle = design.accentColor;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();
    }
  }

  // Text Fields
  const fieldOrder: (keyof StickerDesign["fields"])[] = ["name", "subject", "grade", "school", "extra1", "extra2", "extra3"];
  for (const k of fieldOrder) {
    const f: StickerFieldStyle = design.fields[k];
    if (!f || !f.visible) continue;
    const rawVal = resolveFieldText(design, k, subjectName);
    if (!rawVal) continue;
    const fullText = f.caption ? `${f.caption} ${rawVal}` : rawVal;

    const fontName = hasSinhala(fullText) ? f.sinhalaFont : f.englishFont;
    const safeWeight = fontName === "Fredoka" || hasSinhala(fullText) ? Math.min(700, f.weight) : f.weight;
    let fontPx = f.fontSize * (pxPerMm / 3.9);
    const boxW = (f.boxWidth / 100) * w;
    const boxX = (f.x / 100) * w;
    const boxY = (f.y / 100) * h;

    ctx.save();
    ctx.translate(boxX, boxY);
    if (f.rotation) ctx.rotate((f.rotation * Math.PI) / 180);

    if (f.pillBg) {
      const pillH = Math.max(fontPx * 1.65, (f.boxHeight / 100) * h);
      const pillR = pillH / 2;
      const pillBw = Math.max(2, (f.pillBorderWidth ?? 2.6) * (pxPerMm / 2.8));

      // Crisp white die-cut halo around pill
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-pillBw, -pillBw, boxW + pillBw * 2, pillH + pillBw * 2, pillR + pillBw);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();

      // Pill capsule fill
      ctx.beginPath();
      ctx.roundRect(0, 0, boxW, pillH, pillR);
      ctx.fillStyle = f.pillBg;
      ctx.fill();

      // Subtle glossy highlight band inside top half of pill
      ctx.save();
      ctx.clip();
      const sheen = ctx.createLinearGradient(0, 0, 0, pillH * 0.55);
      sheen.addColorStop(0, "rgba(255,255,255,0.5)");
      sheen.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, boxW, pillH * 0.55);
      ctx.restore();

      // Solid colored outer rim
      if (f.pillBorder) {
        ctx.beginPath();
        ctx.roundRect(pillBw / 2, pillBw / 2, boxW - pillBw, pillH - pillBw, Math.max(0, pillR - pillBw / 2));
        ctx.lineWidth = pillBw;
        ctx.strokeStyle = f.pillBorder;
        ctx.stroke();
      }

      const maxTextW = Math.max(20, boxW - pillH * 0.6);
      ctx.font = `${safeWeight} ${fontPx}px "${fontName}", "Noto Sans Sinhala", sans-serif`;
      const measured = ctx.measureText(fullText).width;
      if (measured > maxTextW) {
        fontPx = Math.max(8, fontPx * (maxTextW / measured));
      }
      ctx.font = `${safeWeight} ${fontPx}px "${fontName}", "Noto Sans Sinhala", sans-serif`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillStyle = f.color;
      ctx.fillText(fullText, boxW / 2, pillH / 2 + fontPx * 0.03, maxTextW);
      ctx.restore();
      continue;
    }

    if (f.autoFit) {
      ctx.font = `${safeWeight} ${fontPx}px "${fontName}", "Noto Sans Sinhala", sans-serif`;
      const measured = ctx.measureText(fullText).width;
      if (measured > boxW && boxW > 20) {
        fontPx = Math.max(8, fontPx * (boxW / measured));
      }
    }

    ctx.font = `${safeWeight} ${fontPx}px "${fontName}", "Noto Sans Sinhala", sans-serif`;
    ctx.textBaseline = "top";
    ctx.textAlign = f.align;

    const drawX = f.align === "center" ? boxW / 2 : f.align === "right" ? boxW : 0;

    if (f.shadow) {
      ctx.shadowColor = f.shadowColor;
      ctx.shadowBlur = 4 * scale;
      ctx.shadowOffsetX = 1.5 * scale;
      ctx.shadowOffsetY = 1.5 * scale;
    }

    if (f.outline) {
      ctx.lineWidth = 3 * scale;
      ctx.strokeStyle = f.outlineColor;
      ctx.strokeText(fullText, drawX, 0, boxW);
    }

    if (f.fillStyle === "gradient") {
      const tg = ctx.createLinearGradient(0, 0, boxW, fontPx);
      tg.addColorStop(0, f.color);
      tg.addColorStop(1, f.color2);
      ctx.fillStyle = tg;
    } else {
      ctx.fillStyle = f.color;
    }
    ctx.fillText(fullText, drawX, 0, f.wrap ? undefined : boxW);
    ctx.restore();
  }

  ctx.restore();

  // Border
  if (design.borderStyle !== "none" && design.borderThicknessMm > 0) {
    const bw = design.borderThicknessMm * pxPerMm;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bw / 2, bw / 2, w - bw, h - bw, Math.max(0, radius - bw / 2));
    ctx.lineWidth = bw;
    ctx.strokeStyle = design.borderColor;
    if (design.borderStyle === "dashed") {
      ctx.setLineDash([bw * 3, bw * 2]);
    }
    ctx.stroke();
    ctx.restore();
  }

  return canvas;
}

export async function exportSingleStickerPDF(design: StickerDesign, subjectName?: string, photoOverride?: string): Promise<void> {
  const wMm = design.widthMm;
  const hMm = design.heightMm;
  const orientation = wMm >= hMm ? "landscape" : "portrait";
  const pdf = new jsPDF({ orientation, unit: "mm", format: [wMm, hMm] });
  const canvas = await renderStickerToCanvas(design, subjectName, photoOverride, 11.811);
  const dataUrl = canvas.toDataURL("image/png");
  pdf.addImage(dataUrl, "PNG", 0, 0, wMm, hMm);
  const safeName = (design.title || "sticker").replace(/[^a-zA-Z0-9_-]/g, "_");
  pdf.save(`${safeName}-${wMm}x${hMm}mm.pdf`);
}

export interface PrintQueueItem {
  design: StickerDesign;
  subjectName?: string;
  photoUrl?: string;
}

export function computeA4Grid(widthMm: number, heightMm: number, sheet: A4SheetSettings) {
  const pageW = sheet.orientation === "portrait" ? 210 : 297;
  const pageH = sheet.orientation === "portrait" ? 297 : 210;
  const colGap = sheet.gapMm;
  const rowGap = sheet.rowGapMm ?? sheet.gapMm;
  const usableW = Math.max(10, pageW - sheet.marginMm * 2);
  const usableH = Math.max(10, pageH - sheet.marginMm * 2);
  const cols = Math.max(1, Math.floor((usableW + colGap) / (widthMm + colGap)));
  const rows = Math.max(1, Math.floor((usableH + rowGap) / (heightMm + rowGap)));
  return { pageW, pageH, cols, rows, colGap, rowGap, perPage: cols * rows };
}

export async function exportA4StickersPDF(items: PrintQueueItem[], sheet: A4SheetSettings, filename = "zenexis-a4-sheet.pdf"): Promise<void> {
  if (items.length === 0) return;
  const first = items[0].design;
  const grid = computeA4Grid(first.widthMm, first.heightMm, sheet);
  const pdf = new jsPDF({
    orientation: sheet.orientation,
    unit: "mm",
    format: "a4",
  });

  // Cache rendered canvases per unique (designId + subject + photo)
  const cache = new Map<string, string>();
  const pages = Math.ceil(items.length / grid.perPage);

  for (let p = 0; p < pages; p++) {
    if (p > 0) pdf.addPage("a4", sheet.orientation);
    const slice = items.slice(p * grid.perPage, (p + 1) * grid.perPage);
    for (let idx = 0; idx < slice.length; idx++) {
      const item = slice[idx];
      const key = `${item.design.id}|${item.subjectName || ""}|${item.photoUrl || ""}|${item.design.updatedAt}`;
      let imgData = cache.get(key);
      if (!imgData) {
        const c = await renderStickerToCanvas(item.design, item.subjectName, item.photoUrl, 10);
        imgData = c.toDataURL("image/png");
        cache.set(key, imgData);
      }
      const col = idx % grid.cols;
      const row = Math.floor(idx / grid.cols);
      const x = sheet.marginMm + col * (item.design.widthMm + grid.colGap);
      const y = sheet.marginMm + row * (item.design.heightMm + grid.rowGap);
      pdf.addImage(imgData, "PNG", x, y, item.design.widthMm, item.design.heightMm);

      // Optional precision printer crop marks at corners
      if (sheet.showCutMarks) {
        pdf.setDrawColor(148, 163, 184);
        pdf.setLineWidth(0.2);
        const wMm = item.design.widthMm;
        const hMm = item.design.heightMm;
        const cm = 2.2;
        pdf.line(x - cm, y, x - 0.5, y);
        pdf.line(x, y - cm, x, y - 0.5);
        pdf.line(x + wMm + 0.5, y, x + wMm + cm, y);
        pdf.line(x + wMm, y - cm, x + wMm, y - 0.5);
        pdf.line(x - cm, y + hMm, x - 0.5, y + hMm);
        pdf.line(x, y + hMm + 0.5, x, y + hMm + cm);
        pdf.line(x + wMm + 0.5, y + hMm, x + wMm + cm, y + hMm);
        pdf.line(x + wMm, y + hMm + 0.5, x + wMm, y + hMm + cm);
      }
    }
  }

  pdf.save(filename);
}
