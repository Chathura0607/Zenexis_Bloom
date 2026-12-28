import { jsPDF } from "jspdf";
import { drawCredentialQrStamp, printCanvasOnA4 } from "./canvasHelpers";
import { NoticeDesign } from "./types";

function loadImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  if (!text) return [];
  const paragraphs = text.split(/\r?\n/);
  const out: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      out.push("");
      continue;
    }
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width <= maxW || !line) line = test;
      else {
        out.push(line);
        line = w;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

const PAPER_MM: Record<"A4" | "A5" | "A6", [number, number]> = {
  A4: [210, 297],
  A5: [148, 210],
  A6: [105, 148],
};

export async function renderNoticeToCanvas(
  notice: NoticeDesign,
  borderKind: "double" | "solid" | "dashed" = "solid"
): Promise<HTMLCanvasElement> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const [baseW, baseH] = PAPER_MM[notice.paperSize] || PAPER_MM.A4;
  const pageW = notice.orientation === "landscape" ? baseH : baseW;
  const pageH = notice.orientation === "landscape" ? baseW : baseH;
  const pxPerMm = 7.5; // crisp ~190 DPI output
  const w = Math.round(pageW * pxPerMm);
  const h = Math.round(pageH * pxPerMm);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const s = w / 1600;
  const fontStack = `"${notice.font || "Noto Sans Sinhala"}", "Noto Sans Sinhala", "Noto Sans Tamil", "Inter", Arial, sans-serif`;

  // Background fill
  ctx.fillStyle = notice.bgColor || "#ffffff";
  ctx.fillRect(0, 0, w, h);

  // Outer Frame Border
  const m = 54 * s;
  ctx.save();
  ctx.strokeStyle = notice.accentColor || "#1d4ed8";
  if (borderKind === "double") {
    ctx.lineWidth = 10 * s;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.lineWidth = 3.5 * s;
    ctx.strokeRect(m + 20 * s, m + 20 * s, w - (m + 20 * s) * 2, h - (m + 20 * s) * 2);
  } else if (borderKind === "dashed") {
    ctx.setLineDash([22 * s, 14 * s]);
    ctx.lineWidth = 7 * s;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
  } else {
    ctx.lineWidth = 10 * s;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
  }
  ctx.restore();

  const innerPad = m + 64 * s;
  const contentW = w - innerPad * 2;
  const alignX =
    notice.align === "left" ? innerPad : notice.align === "right" ? w - innerPad : w / 2;
  ctx.textAlign = notice.align;
  ctx.textBaseline = "top";

  let y = innerPad + 20 * s;
  const headingPx = Math.max(28, (notice.headingSizePt || 40) * 2.15 * s);
  const detailsPx = Math.max(18, (notice.detailsSizePt || 18) * 2.15 * s);

  const drawHeadingBlock = (text: string, color: string, scaleFactor = 1) => {
    if (!text) return;
    ctx.font = `800 ${headingPx * scaleFactor}px ${fontStack}`;
    ctx.fillStyle = color;
    for (const ln of wrapLines(ctx, text, contentW)) {
      ctx.fillText(ln, alignX, y);
      y += headingPx * scaleFactor * 1.24;
    }
    y += 10 * s;
  };

  // Top Header Banner Accent Bar
  if (notice.languageOrder === "bilingual") {
    drawHeadingBlock(notice.fields.headingSi, notice.accentColor);
    drawHeadingBlock(notice.fields.headingEn, notice.textColor, 0.72);
    if (notice.fields.headingTa) {
      drawHeadingBlock(notice.fields.headingTa, notice.textColor, 0.62);
    }
  } else if (notice.languageOrder === "si") {
    drawHeadingBlock(notice.fields.headingSi, notice.accentColor);
  } else if (notice.languageOrder === "ta") {
    drawHeadingBlock(notice.fields.headingTa || notice.fields.headingEn, notice.accentColor);
  } else {
    drawHeadingBlock(notice.fields.headingEn, notice.accentColor);
  }

  // Accent divider
  ctx.fillStyle = notice.accentColor;
  const ruleW = Math.min(contentW, 560 * s);
  const ruleX =
    notice.align === "left" ? innerPad : notice.align === "right" ? w - innerPad - ruleW : (w - ruleW) / 2;
  ctx.fillRect(ruleX, y, ruleW, 6 * s);
  y += 26 * s;

  if (notice.showFields.subheading && notice.fields.subheading) {
    ctx.font = `600 ${detailsPx * 1.1}px ${fontStack}`;
    ctx.fillStyle = notice.textColor;
    for (const ln of wrapLines(ctx, notice.fields.subheading, contentW)) {
      ctx.fillText(ln, alignX, y);
      y += detailsPx * 1.48;
    }
    y += 16 * s;
  }

  // Optional Photo centered / framed
  const photo = await loadImage(notice.photoUrl);
  if (photo) {
    const maxH = h * 0.28;
    const maxW = contentW * 0.78;
    const aspect = photo.naturalWidth / Math.max(1, photo.naturalHeight);
    let drawW = maxW;
    let drawH = drawW / aspect;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * aspect;
    }
    const px = notice.align === "left" ? innerPad : notice.align === "right" ? w - innerPad - drawW : (w - drawW) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, y, drawW, drawH, 16 * s);
    ctx.clip();
    ctx.drawImage(photo, px, y, drawW, drawH);
    ctx.restore();
    ctx.strokeStyle = `${notice.accentColor}55`;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.roundRect(px, y, drawW, drawH, 16 * s);
    ctx.stroke();
    y += drawH + 26 * s;
  }

  // Details body
  const drawBody = (text: string) => {
    if (!text) return;
    ctx.font = `500 ${detailsPx}px ${fontStack}`;
    ctx.fillStyle = notice.textColor;
    for (const ln of wrapLines(ctx, text, contentW)) {
      if (y > h - 250 * s) break;
      ctx.fillText(ln, alignX, y);
      y += detailsPx * 1.42;
    }
    y += 14 * s;
  };

  if (notice.showFields.detailsSi && (notice.languageOrder === "bilingual" || notice.languageOrder === "si")) {
    drawBody(notice.fields.detailsSi);
  }
  if (notice.showFields.detailsEn && (notice.languageOrder === "bilingual" || notice.languageOrder === "en")) {
    drawBody(notice.fields.detailsEn);
  }
  if (notice.fields.detailsTa && (notice.languageOrder === "bilingual" || notice.languageOrder === "ta")) {
    drawBody(notice.fields.detailsTa);
  }

  // Bottom Price / Location / Contact Callout Banner
  const footerH = 175 * s;
  const footerY = h - m - footerH - 36 * s;

  if (notice.showFields.priceOrBadge && notice.fields.priceOrBadge) {
    ctx.font = `800 ${detailsPx * 1.38}px ${fontStack}`;
    const tw = ctx.measureText(notice.fields.priceOrBadge).width;
    const pw = Math.min(contentW, tw + 76 * s);
    const ph = detailsPx * 2.15;
    const px = notice.align === "left" ? innerPad : notice.align === "right" ? w - innerPad - pw : (w - pw) / 2;
    const py = Math.min(y + 12 * s, footerY - ph - 22 * s);
    ctx.fillStyle = notice.accentColor;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, ph / 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(notice.fields.priceOrBadge, px + pw / 2, py + ph / 2 + 2 * s, pw - 36 * s);
  }

  // Optional QR Stamp inside contact strip right corner
  const hasQr = Boolean(notice.qrText?.trim());
  const qrSize = hasQr ? Math.round(footerH * 0.72) : 0;

  // Contact strip
  ctx.fillStyle = `${notice.accentColor}16`;
  ctx.beginPath();
  ctx.roundRect(innerPad, footerY, contentW, footerH, 18 * s);
  ctx.fill();
  ctx.strokeStyle = `${notice.accentColor}55`;
  ctx.lineWidth = 3 * s;
  ctx.stroke();

  const textCenterX = hasQr ? innerPad + (contentW - qrSize - 32 * s) / 2 : w / 2;
  const textMaxW = hasQr ? contentW - qrSize - 76 * s : contentW - 40 * s;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (notice.showFields.location && notice.fields.location) {
    ctx.font = `700 ${detailsPx * 0.96}px ${fontStack}`;
    ctx.fillStyle = notice.textColor;
    ctx.fillText(notice.fields.location, textCenterX, footerY + footerH * 0.34, textMaxW);
  }
  if (notice.showFields.contact && notice.fields.contact) {
    ctx.font = `800 ${detailsPx * 1.5}px ${fontStack}`;
    ctx.fillStyle = notice.accentColor;
    ctx.fillText(`Tel: ${notice.fields.contact}`, textCenterX, footerY + footerH * 0.69, textMaxW);
  }

  if (hasQr && notice.qrText) {
    drawCredentialQrStamp(
      ctx,
      innerPad + contentW - qrSize - 24 * s,
      footerY + (footerH - qrSize) / 2 - 8 * s,
      qrSize,
      notice.qrText.trim(),
      notice.accentColor || "#0f172a",
      "#ffffff"
    );
  }

  return canvas;
}

export async function printNoticeOnA4(
  notice: NoticeDesign,
  borderKind: "double" | "solid" | "dashed" = "solid"
): Promise<void> {
  const canvas = await renderNoticeToCanvas(notice, borderKind);
  printCanvasOnA4(canvas, notice.orientation);
}

export async function exportNoticeToPdf(
  notice: NoticeDesign,
  borderKind: "double" | "solid" | "dashed" = "solid"
): Promise<void> {
  const canvas = await renderNoticeToCanvas(notice, borderKind);
  const [baseW, baseH] = PAPER_MM[notice.paperSize] || PAPER_MM.A4;
  const pageW = notice.orientation === "landscape" ? baseH : baseW;
  const pageH = notice.orientation === "landscape" ? baseW : baseH;
  const pdf = new jsPDF({
    orientation: notice.orientation,
    unit: "mm",
    format: notice.paperSize.toLowerCase(),
  });
  pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, pageW, pageH, undefined, "FAST");
  pdf.save(`notice-${notice.category}-${notice.paperSize}.pdf`);
}
