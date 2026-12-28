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

function hexWithAlpha(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(15, 23, 42, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function darkenHex(hex: string, factor = 0.28): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#0f172a";
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - factor)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - factor)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - factor)));
  return `rgb(${r}, ${g}, ${b})`;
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

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.2)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  let dw = w;
  let dh = h;
  if (aspect > w / h) dw = h * aspect;
  else dh = w / aspect;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

export async function renderNoticeToCanvas(
  notice: NoticeDesign,
  borderKind: "double" | "solid" | "dashed" = "solid",
  targetWidthPx?: number
): Promise<HTMLCanvasElement> {
  const fontName = notice.font || "Noto Sans Sinhala";
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await Promise.allSettled([
        document.fonts.load(`700 24px "${fontName}"`),
        document.fonts.load(`700 24px "Noto Sans Sinhala"`),
        document.fonts.load(`700 24px "Noto Sans Tamil"`),
      ]);
      await document.fonts.ready;
    } catch {
      // safe fallback
    }
  }

  const [baseW, baseH] = PAPER_MM[notice.paperSize] || PAPER_MM.A4;
  const pageW = notice.orientation === "landscape" ? baseH : baseW;
  const pageH = notice.orientation === "landscape" ? baseW : baseH;
  const w = targetWidthPx ? Math.round(targetWidthPx) : Math.round(pageW * 7.5);
  const h = Math.round(w * (pageH / pageW));
  const isLand = notice.orientation === "landscape";

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const s = w / (isLand ? 1800 : 1280);
  const accent = notice.accentColor || "#1e3a8a";
  const accentDark = darkenHex(accent, 0.3);
  const fontStack = `"${fontName}", "Noto Sans Sinhala", "Noto Sans Tamil", "Inter", Arial, sans-serif`;

  const photo = await loadImage(notice.photoUrl);
  const st = notice.styleId;

  // Base fill
  ctx.fillStyle = notice.bgColor || "#ffffff";
  ctx.fillRect(0, 0, w, h);

  const m = 38 * s;
  const padX = m + 56 * s;
  const contentW = w - padX * 2;
  const isBandHeader =
    st === "prof-color" || st === "crimson-deal" || st === "fresh-garden" || st === "bold-public";

  // Frame / Style Chrome
  if (st === "editorial-promo") {
    // Sleek left accent vertical bar
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 26 * s, h);
    ctx.fillStyle = hexWithAlpha(accent, 0.14);
    ctx.fillRect(26 * s, 0, 12 * s, h);
    ctx.strokeStyle = hexWithAlpha(accent, 0.25);
    ctx.lineWidth = 3 * s;
    ctx.strokeRect(m + 20 * s, m, w - m * 2 - 20 * s, h - m * 2);
  } else if (st === "grand-gold") {
    // Luxury metallic double border + corner diamonds
    ctx.strokeStyle = accent;
    ctx.lineWidth = 10 * s;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.lineWidth = 3.2 * s;
    ctx.strokeRect(m + 18 * s, m + 18 * s, w - (m + 18 * s) * 2, h - (m + 18 * s) * 2);
    const drawCorner = (cx: number, cy: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = accent;
      ctx.fillRect(-10 * s, -10 * s, 20 * s, 20 * s);
      ctx.restore();
    };
    drawCorner(m + 9 * s, m + 9 * s);
    drawCorner(w - m - 9 * s, m + 9 * s);
    drawCorner(m + 9 * s, h - m - 9 * s);
    drawCorner(w - m - 9 * s, h - m - 9 * s);
  } else if (borderKind === "double") {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 9 * s;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.lineWidth = 3 * s;
    ctx.strokeRect(m + 18 * s, m + 18 * s, w - (m + 18 * s) * 2, h - (m + 18 * s) * 2);
  } else if (borderKind === "dashed") {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.setLineDash([20 * s, 14 * s]);
    ctx.lineWidth = 6 * s;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.restore();
  } else if (!isBandHeader) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8 * s;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
  }

  // Heading font scaling
  const headingPx = Math.max(26 * s, (notice.headingSizePt || 34) * 2.15 * s);
  const detailsPx = Math.max(18 * s, (notice.detailsSizePt || 18) * 1.9 * s);
  const alignX =
    notice.align === "left" ? padX : notice.align === "right" ? w - padX : w / 2;

  let y = isBandHeader ? 54 * s : m + 64 * s;
  const headerFg = isBandHeader ? "#ffffff" : accent;
  const headerSubFg = isBandHeader ? "rgba(255,255,255,0.92)" : notice.textColor;

  // Measure header lines so solid band height hugs text cleanly
  const primaryHeading =
    notice.languageOrder === "en"
      ? notice.fields.headingEn
      : notice.languageOrder === "ta"
      ? notice.fields.headingTa || notice.fields.headingEn
      : notice.fields.headingSi;
  const secondaryHeading =
    notice.languageOrder === "bilingual" ? notice.fields.headingEn : "";
  const tertiaryHeading =
    notice.languageOrder === "bilingual" && notice.fields.headingTa
      ? notice.fields.headingTa
      : "";

  ctx.font = `800 ${headingPx}px ${fontStack}`;
  const h1Lines = primaryHeading ? wrapLines(ctx, primaryHeading, contentW).slice(0, 2) : [];
  ctx.font = `800 ${headingPx * 0.68}px ${fontStack}`;
  const h2Lines = secondaryHeading ? wrapLines(ctx, secondaryHeading, contentW).slice(0, 2) : [];
  ctx.font = `700 ${headingPx * 0.56}px ${fontStack}`;
  const h3Lines = tertiaryHeading ? wrapLines(ctx, tertiaryHeading, contentW).slice(0, 1) : [];

  const estHeaderTextH =
    h1Lines.length * (headingPx * 1.2) +
    (h2Lines.length ? 8 * s + h2Lines.length * (headingPx * 0.68 * 1.18) : 0) +
    (h3Lines.length ? 6 * s + h3Lines.length * (headingPx * 0.56 * 1.2) : 0) +
    (notice.showFields.subheading && notice.fields.subheading ? detailsPx * 1.85 : 0);

  let bandBottomY = 0;
  if (isBandHeader) {
    const bandH = Math.min(h * 0.42, y + estHeaderTextH + 58 * s);
    bandBottomY =
      bandH +
      (st === "bold-public"
        ? 14 * s
        : st === "crimson-deal"
        ? 30 * s
        : st === "fresh-garden"
        ? 26 * s
        : 0);
    const grad = ctx.createLinearGradient(0, 0, w, bandH);
    grad.addColorStop(0, accentDark);
    grad.addColorStop(1, accent);
    ctx.fillStyle = grad;

    if (st === "fresh-garden") {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, bandH - 34 * s);
      ctx.quadraticCurveTo(w / 2, bandH + 26 * s, 0, bandH - 34 * s);
      ctx.closePath();
      ctx.fill();
    } else if (st === "crimson-deal") {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, bandH - 22 * s);
      ctx.lineTo(0, bandH + 20 * s);
      ctx.closePath();
      ctx.fill();
      // Accent golden ribbon trim
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(0, bandH + 20 * s);
      ctx.lineTo(w, bandH - 22 * s);
      ctx.lineTo(w, bandH - 12 * s);
      ctx.lineTo(0, bandH + 30 * s);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(0, 0, w, bandH);
      if (st === "bold-public") {
        ctx.fillStyle = "#facc15";
        ctx.fillRect(0, bandH, w, 14 * s);
      }
    }

    // Subtle geometric header rings
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.09)";
    ctx.lineWidth = 22 * s;
    ctx.beginPath();
    ctx.arc(w - 60 * s, 40 * s, 130 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw headings
  ctx.textAlign = notice.align;
  ctx.textBaseline = "top";
  if (h1Lines.length) {
    ctx.font = `800 ${headingPx}px ${fontStack}`;
    ctx.fillStyle = headerFg;
    for (const ln of h1Lines) {
      ctx.fillText(ln, alignX, y);
      y += headingPx * 1.2;
    }
    y += 8 * s;
  }
  if (h2Lines.length) {
    ctx.font = `800 ${headingPx * 0.68}px ${fontStack}`;
    ctx.fillStyle = headerSubFg;
    for (const ln of h2Lines) {
      ctx.fillText(ln, alignX, y);
      y += headingPx * 0.68 * 1.18;
    }
    y += 6 * s;
  }
  if (h3Lines.length) {
    ctx.font = `700 ${headingPx * 0.56}px ${fontStack}`;
    ctx.fillStyle = isBandHeader ? "rgba(255,255,255,0.85)" : hexWithAlpha(notice.textColor, 0.85);
    for (const ln of h3Lines) {
      ctx.fillText(ln, alignX, y);
      y += headingPx * 0.56 * 1.2;
    }
  }

  if (notice.showFields.subheading && notice.fields.subheading) {
    y += 8 * s;
    ctx.font = `600 ${detailsPx * 0.94}px ${fontStack}`;
    ctx.fillStyle = isBandHeader ? "rgba(255,255,255,0.9)" : "#475569";
    for (const ln of wrapLines(ctx, notice.fields.subheading, contentW).slice(0, 2)) {
      ctx.fillText(ln, alignX, y);
      y += detailsPx * 1.32;
    }
  }

  if (!isBandHeader) {
    y += 14 * s;
    const ruleW = Math.min(contentW, 440 * s);
    const ruleX =
      notice.align === "left" ? padX : notice.align === "right" ? w - padX - ruleW : (w - ruleW) / 2;
    ctx.fillStyle = accent;
    ctx.fillRect(ruleX, y, ruleW, 5 * s);
    y += 30 * s;
  } else {
    y = Math.max(y + 56 * s, bandBottomY + 48 * s);
  }

  // Reserve footer contact banner space
  const footerH = isLand ? 164 * s : 196 * s;
  const footerY = h - (isBandHeader ? 46 * s : m + 38 * s) - footerH;

  // Artwork / Photo Showcase Frame
  if (photo) {
    const availH = footerY - y - 220 * s;
    const targetH = Math.max(220 * s, Math.min(availH, isLand ? h * 0.34 : h * 0.36));
    const drawW = isLand ? Math.min(contentW * 0.62, targetH * 1.78) : contentW;
    const px =
      notice.align === "left" ? padX : notice.align === "right" ? w - padX - drawW : (w - drawW) / 2;
    drawCoverImage(ctx, photo, px, y, drawW, targetH, 22 * s);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 7 * s;
    ctx.beginPath();
    ctx.roundRect(px, y, drawW, targetH, 22 * s);
    ctx.stroke();

    // Floating price badge over bottom-right corner of artwork on posters!
    if (notice.showFields.priceOrBadge && notice.fields.priceOrBadge) {
      ctx.font = `800 ${detailsPx * 1.15}px ${fontStack}`;
      const bw = Math.min(drawW * 0.72, ctx.measureText(notice.fields.priceOrBadge).width + 64 * s);
      const bh = detailsPx * 1.95;
      const bx = px + drawW - bw - 18 * s;
      const by = y + targetH - bh / 2;
      ctx.save();
      ctx.shadowColor = "rgba(15,23,42,0.28)";
      ctx.shadowBlur = 16 * s;
      ctx.shadowOffsetY = 5 * s;
      ctx.fillStyle = st === "crimson-deal" || st === "bold-public" ? "#f59e0b" : accent;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, bh / 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, bh / 2);
      ctx.stroke();
      ctx.fillStyle = st === "crimson-deal" || st === "bold-public" ? "#0f172a" : "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(notice.fields.priceOrBadge, bx + bw / 2, by + bh / 2 + 1 * s, bw - 30 * s);
      ctx.textAlign = notice.align;
      ctx.textBaseline = "top";
    }
    y += targetH + 46 * s;
  }

  // Body details
  const drawBody = (text: string, isPrimary = true) => {
    if (!text) return;
    ctx.font = `${isPrimary ? "600" : "500"} ${detailsPx * (isPrimary ? 1.0 : 0.9)}px ${fontStack}`;
    ctx.fillStyle = isPrimary ? notice.textColor : "#334155";
    for (const ln of wrapLines(ctx, text, contentW)) {
      if (y + detailsPx * 1.38 > footerY - 82 * s) break;
      ctx.fillText(ln, alignX, y);
      y += detailsPx * (isPrimary ? 1.44 : 1.36);
    }
    y += 14 * s;
  };

  if (notice.showFields.detailsSi && (notice.languageOrder === "bilingual" || notice.languageOrder === "si")) {
    drawBody(notice.fields.detailsSi, true);
  }
  if (notice.showFields.detailsEn && (notice.languageOrder === "bilingual" || notice.languageOrder === "en")) {
    drawBody(notice.fields.detailsEn, notice.languageOrder !== "bilingual");
  }
  if (notice.fields.detailsTa && (notice.languageOrder === "bilingual" || notice.languageOrder === "ta")) {
    drawBody(notice.fields.detailsTa, notice.languageOrder === "ta");
  }

  // Standalone Price Callout Pill (when NO photo artwork is active)
  if (!photo && notice.showFields.priceOrBadge && notice.fields.priceOrBadge) {
    ctx.font = `800 ${detailsPx * 1.32}px ${fontStack}`;
    const pw = Math.min(contentW, ctx.measureText(notice.fields.priceOrBadge).width + 82 * s);
    const ph = detailsPx * 2.18;
    const px =
      notice.align === "left" ? padX : notice.align === "right" ? w - padX - pw : (w - pw) / 2;
    const py = Math.min(Math.max(y + 8 * s, footerY - ph - 34 * s), footerY - ph - 22 * s);
    ctx.fillStyle = st === "crimson-deal" || st === "bold-public" ? "#b91c1c" : accent;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, ph / 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(notice.fields.priceOrBadge, px + pw / 2, py + ph / 2 + 2 * s, pw - 36 * s);
  }

  // Footer Contact Banner (optional QR stamp inside right side!)
  const hasQr = Boolean(notice.qrText?.trim());
  const qrSize = hasQr ? Math.round(footerH * 0.72) : 0;

  ctx.fillStyle = isBandHeader ? accentDark : hexWithAlpha(accent, 0.1);
  ctx.beginPath();
  ctx.roundRect(padX, footerY, contentW, footerH, 18 * s);
  ctx.fill();
  ctx.strokeStyle = isBandHeader ? accentDark : hexWithAlpha(accent, 0.45);
  ctx.lineWidth = 3 * s;
  ctx.stroke();

  const textCenterX = hasQr ? padX + (contentW - qrSize - 36 * s) / 2 : w / 2;
  const textMaxW = hasQr ? contentW - qrSize - 80 * s : contentW - 44 * s;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (notice.showFields.location && notice.fields.location) {
    ctx.font = `700 ${detailsPx * 0.96}px ${fontStack}`;
    ctx.fillStyle = isBandHeader ? "rgba(255,255,255,0.9)" : notice.textColor;
    ctx.fillText(notice.fields.location, textCenterX, footerY + footerH * 0.33, textMaxW);
  }
  if (notice.showFields.contact && notice.fields.contact) {
    ctx.font = `800 ${detailsPx * 1.48}px ${fontStack}`;
    ctx.fillStyle = isBandHeader ? "#fef08a" : accent;
    ctx.fillText(`Tel / WhatsApp: ${notice.fields.contact}`, textCenterX, footerY + footerH * 0.68, textMaxW);
  }

  if (hasQr && notice.qrText) {
    drawCredentialQrStamp(
      ctx,
      padX + contentW - qrSize - 24 * s,
      footerY + (footerH - qrSize) / 2 - 8 * s,
      qrSize,
      notice.qrText.trim(),
      accent,
      "#ffffff"
    );
  }

  return canvas;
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
  pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, pageW, pageH, undefined, "FAST");
  pdf.save(`notice-${notice.category}-${notice.paperSize}.pdf`);
}

export async function printNoticeOnA4(
  notice: NoticeDesign,
  borderKind: "double" | "solid" | "dashed" = "solid"
): Promise<void> {
  const canvas = await renderNoticeToCanvas(notice, borderKind);
  printCanvasOnA4(canvas, notice.orientation);
}
