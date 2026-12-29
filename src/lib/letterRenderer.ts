import { jsPDF } from "jspdf";
import { getNationalEmblemImage } from "./canvasHelpers";
import {
  LETTER_MARGIN_PRESETS,
  LETTER_PAGE_SIZES,
  LetterPageSizeDef,
  LetterRenderConfig,
} from "./letterTemplatesData";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getEmblemReady(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const existing = getNationalEmblemImage(() => {
      resolve(getNationalEmblemImage());
    });
    if (existing) resolve(existing);
    else {
      // Safety fallback timeout so offline renders never stall
      window.setTimeout(() => resolve(getNationalEmblemImage()), 900);
    }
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

function lightenHex(hex: string, factor = 0.94): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#f8fafc";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgb(${Math.round(r + (255 - r) * factor)}, ${Math.round(g + (255 - g) * factor)}, ${Math.round(b + (255 - b) * factor)})`;
}

function getPageSizeDef(id: LetterRenderConfig["pageSize"]): LetterPageSizeDef {
  return LETTER_PAGE_SIZES.find((p) => p.id === id) || LETTER_PAGE_SIZES[0];
}

function wrapParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxW || !line) {
      line = test;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawJustifiedLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
  maxW: number
) {
  const words = line.split(" ").filter(Boolean);
  if (words.length <= 1) {
    ctx.fillText(line, x, y);
    return;
  }
  const widths = words.map((w) => ctx.measureText(w).width);
  const totalWordsW = widths.reduce((a, b) => a + b, 0);
  const gap = (maxW - totalWordsW) / (words.length - 1);
  // Avoid weird huge stretching on sparse lines
  if (gap > ctx.measureText(" ").width * 4.5 || gap < 0) {
    ctx.fillText(line, x, y);
    return;
  }
  let cx = x;
  words.forEach((w, i) => {
    ctx.fillText(w, cx, y);
    cx += widths[i] + gap;
  });
}

async function ensureLetterFonts(fontFamily: string) {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load(`400 18px "${fontFamily}"`),
      document.fonts.load(`700 18px "${fontFamily}"`),
      document.fonts.load(`400 18px "Noto Sans Sinhala"`),
      document.fonts.load(`700 18px "Noto Sans Sinhala"`),
      document.fonts.load(`400 18px "Noto Sans Tamil"`),
      document.fonts.load(`700 18px "Noto Sans Tamil"`),
    ]);
    await document.fonts.ready;
  } catch {
    // fallback handles safely
  }
}

const CENTERED_HEADINGS = new Set([
  "AFFIDAVIT",
  "දිවුරුම් ප්‍රකාශය",
  "சத்தியக் கடதாசி",
  "VEHICLE SALE AGREEMENT",
  "වාහන විකිණීමේ ගිවිසුම",
  "வாகன விற்பனை ஒப்பந்தம்",
  "HOUSE RENTAL AGREEMENT",
  "නිවාස කුලී ගිවිසුම",
  "வீட்டு வாடகை ஒப்பந்தம்",
  "INVOICE",
  "QUOTATION",
  "OFFICIAL RECEIPT",
  "PAYMENT VOUCHER",
]);

function isSubjectLine(ln: string): boolean {
  const t = ln.trim();
  return (
    t.startsWith("Subject:") ||
    t.startsWith("විෂය:") ||
    t.startsWith("විෂය :") ||
    t.startsWith("பொருள்:") ||
    t.startsWith("பொருள் :")
  );
}

export async function renderLetterPages(
  config: LetterRenderConfig,
  widthPx = 1240
): Promise<HTMLCanvasElement[]> {
  const pageDef = getPageSizeDef(config.pageSize);
  const marginDef =
    LETTER_MARGIN_PRESETS.find((m) => m.id === config.marginPreset) ||
    LETTER_MARGIN_PRESETS[0];

  await ensureLetterFonts(config.fontFamily);

  const pxPerMm = widthPx / pageDef.widthMm;
  const heightPx = Math.round(pageDef.heightMm * pxPerMm);
  const s = pxPerMm / 5.90476; // normalized against A4 @ 1240px width

  const padX = marginDef.sideMm * pxPerMm;
  const padTop = marginDef.topMm * pxPerMm;
  const padBottom = marginDef.bottomMm * pxPerMm;
  const bodyMaxW = widthPx - padX * 2;
  const footerReserve = 16 * pxPerMm;
  const bottomLimit = heightPx - padBottom - footerReserve;

  const fontStack = `"${config.fontFamily}", "Noto Sans Sinhala", "Noto Sans Tamil", Arial, sans-serif`;
  const accent = config.accentColor || "#1e3a8a";
  const accentSoft = lightenHex(accent, 0.93);
  const bodyPx = Math.max(8.5, Math.min(14, config.fontSizePt || 11)) * 2.02 * s;
  const lineH = bodyPx * Math.max(1.2, Math.min(2.0, config.lineHeight || 1.52));

  const customLogo = config.logoDataUrl ? await loadImage(config.logoDataUrl) : null;
  const emblemImg = !customLogo && config.showEmblem ? await getEmblemReady() : null;
  const sigImg = config.signatureDataUrl ? await loadImage(config.signatureDataUrl) : null;
  const headerGraphic = customLogo || emblemImg;

  const pages: HTMLCanvasElement[] = [];
  let canvas!: HTMLCanvasElement;
  let ctx!: CanvasRenderingContext2D;
  let y = padTop;

  const paintPageChrome = (c: CanvasRenderingContext2D, pageIdx: number) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, widthPx, heightPx);

    if (config.styleId === "sidebar-accent") {
      c.fillStyle = accent;
      c.fillRect(0, 0, 14 * s, heightPx);
      c.fillStyle = hexWithAlpha(accent, 0.16);
      c.fillRect(14 * s, 0, 6 * s, heightPx);
    } else if (config.styleId === "framed-formal") {
      const m = 10 * pxPerMm;
      c.strokeStyle = accent;
      c.lineWidth = 2.6 * s;
      c.strokeRect(m, m, widthPx - m * 2, heightPx - m * 2);
      c.strokeStyle = hexWithAlpha(accent, 0.35);
      c.lineWidth = 1.2 * s;
      c.strokeRect(m + 7 * s, m + 7 * s, widthPx - (m + 7 * s) * 2, heightPx - (m + 7 * s) * 2);
    } else if (config.styleId === "classic-official" && pageIdx === 0) {
      c.fillStyle = accent;
      c.fillRect(0, 0, widthPx, 10 * s);
    } else if (config.styleId === "government-lk" && pageIdx === 0) {
      c.fillStyle = accent;
      c.fillRect(padX, 11 * pxPerMm, bodyMaxW, 3.5 * s);
    }
  };

  const newPage = (isCont = false) => {
    canvas = document.createElement("canvas");
    canvas.width = widthPx;
    canvas.height = heightPx;
    const nextCtx = canvas.getContext("2d");
    if (!nextCtx) throw new Error("Canvas context unavailable");
    ctx = nextCtx;
    const pageIdx = pages.length;
    pages.push(canvas);
    paintPageChrome(ctx, pageIdx);

    if (isCont) {
      ctx.save();
      ctx.font = `600 ${bodyPx * 0.78}px ${fontStack}`;
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(config.orgName || config.senderName || config.title || "", padX, padTop - 4 * pxPerMm);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(padX, padTop + 3 * pxPerMm);
      ctx.lineTo(padX + bodyMaxW, padTop + 3 * pxPerMm);
      ctx.stroke();
      ctx.restore();
      y = padTop + 9 * pxPerMm;
    } else {
      y = padTop;
    }
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      newPage(true);
    }
  };

  const drawGraphicFitted = (img: HTMLImageElement, cx: number, cy: number, maxSize: number) => {
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    let w = maxSize;
    let h = maxSize;
    if (aspect > 1) h = w / aspect;
    else w = h * aspect;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  };

  // Start page 1
  newPage(false);

  // Header / Letterhead
  if (config.showLetterhead) {
    if (config.styleId === "executive-band") {
      const bandH = 38 * pxPerMm;
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, widthPx, bandH);
      let tx = padX;
      if (headerGraphic) {
        drawGraphicFitted(headerGraphic, padX + 11 * pxPerMm, bandH / 2, 21 * pxPerMm);
        tx = padX + 26 * pxPerMm;
      }
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `700 ${bodyPx * 1.45}px ${fontStack}`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(config.orgName || config.senderName || config.title, tx, 10 * pxPerMm, widthPx - tx - padX);
      if (config.orgTagline || config.senderAddress) {
        ctx.font = `400 ${bodyPx * 0.8}px ${fontStack}`;
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.fillText(
          [config.orgTagline, config.senderAddress].filter(Boolean).join("  •  "),
          tx,
          19.5 * pxPerMm,
          widthPx - tx - padX
        );
      }
      const contactStr = [config.senderPhone, config.senderEmail].filter(Boolean).join("   |   ");
      if (contactStr) {
        ctx.font = `500 ${bodyPx * 0.76}px ${fontStack}`;
        ctx.fillStyle = "rgba(255,255,255,0.82)";
        ctx.fillText(contactStr, tx, 26.5 * pxPerMm, widthPx - tx - padX);
      }
      y = bandH + 10 * pxPerMm;
    } else if (config.styleId === "government-lk") {
      y = Math.max(padTop, 16 * pxPerMm);
      if (headerGraphic) {
        drawGraphicFitted(headerGraphic, widthPx / 2, y + 10 * pxPerMm, 21 * pxPerMm);
        y += 23 * pxPerMm;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = `700 ${bodyPx * 1.25}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(config.orgName || config.senderName || "", widthPx / 2, y, bodyMaxW);
      y += bodyPx * 1.55;
      if (config.senderAddress || config.senderPhone) {
        ctx.font = `400 ${bodyPx * 0.8}px ${fontStack}`;
        ctx.fillStyle = "#475569";
        ctx.fillText(
          [config.senderAddress, config.senderPhone, config.senderEmail].filter(Boolean).join("  |  "),
          widthPx / 2,
          y,
          bodyMaxW
        );
        y += bodyPx * 1.4;
      }
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(padX + bodyMaxW, y);
      ctx.stroke();
      ctx.strokeStyle = hexWithAlpha(accent, 0.3);
      ctx.lineWidth = 1 * s;
      ctx.beginPath();
      ctx.moveTo(padX, y + 4 * s);
      ctx.lineTo(padX + bodyMaxW, y + 4 * s);
      ctx.stroke();
      y += 7 * pxPerMm;
    } else if (config.styleId === "minimal-clean") {
      let tx = padX;
      if (headerGraphic) {
        drawGraphicFitted(headerGraphic, padX + 9 * pxPerMm, y + 9 * pxPerMm, 16 * pxPerMm);
        tx = padX + 22 * pxPerMm;
      }
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `700 ${bodyPx * 1.35}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(config.orgName || config.senderName || config.title, tx, y, bodyMaxW - (tx - padX));
      y += bodyPx * 1.65;
      const meta = [config.senderAddress, config.senderPhone, config.senderEmail].filter(Boolean).join("  ·  ");
      if (meta) {
        ctx.font = `400 ${bodyPx * 0.78}px ${fontStack}`;
        ctx.fillStyle = "#64748b";
        ctx.fillText(meta, tx, y, bodyMaxW - (tx - padX));
        y += bodyPx * 1.3;
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(padX, y + 2 * pxPerMm, bodyMaxW, 1.5 * s);
      y += 9 * pxPerMm;
    } else {
      // classic-official, sidebar-accent, framed-formal
      if (config.styleId === "framed-formal") y = Math.max(y, 19 * pxPerMm);
      const startY = y;
      let tx = padX;
      if (headerGraphic) {
        drawGraphicFitted(headerGraphic, padX + 10 * pxPerMm, startY + 10 * pxPerMm, 19 * pxPerMm);
        tx = padX + 24 * pxPerMm;
      }
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `700 ${bodyPx * 1.38}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(config.orgName || config.senderName || config.title, tx, y, bodyMaxW - (tx - padX));
      y += bodyPx * 1.65;
      if (config.orgTagline) {
        ctx.font = `600 ${bodyPx * 0.8}px ${fontStack}`;
        ctx.fillStyle = "#475569";
        ctx.fillText(config.orgTagline, tx, y, bodyMaxW - (tx - padX));
        y += bodyPx * 1.25;
      }
      const contactLine = [config.senderAddress, config.senderPhone, config.senderEmail].filter(Boolean).join("  •  ");
      if (contactLine) {
        ctx.font = `400 ${bodyPx * 0.77}px ${fontStack}`;
        ctx.fillStyle = "#64748b";
        ctx.fillText(contactLine, tx, y, bodyMaxW - (tx - padX));
        y += bodyPx * 1.2;
      }
      y = Math.max(y, headerGraphic ? startY + 22 * pxPerMm : y);
      ctx.fillStyle = accent;
      ctx.fillRect(padX, y + 2 * pxPerMm, bodyMaxW, 2.2 * s);
      y += 9 * pxPerMm;
    }
  }

  // Reference No. & Date bar
  const refLabel = config.language === "si" ? "මගේ අංකය" : config.language === "ta" ? "எனது எண்" : "My Ref";
  const yRefLabel = config.language === "si" ? "ඔබේ අංකය" : config.language === "ta" ? "தங்கள் எண்" : "Your Ref";
  const dateLabel = config.language === "si" ? "දිනය" : config.language === "ta" ? "திகதி" : "Date";

  if (config.refNo || config.yourRefNo || config.date) {
    ctx.font = `600 ${bodyPx * 0.84}px ${fontStack}`;
    ctx.fillStyle = "#334155";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    const leftParts: string[] = [];
    if (config.refNo) leftParts.push(`${refLabel}: ${config.refNo}`);
    if (config.yourRefNo) leftParts.push(`${yRefLabel}: ${config.yourRefNo}`);
    if (leftParts.length > 0) {
      ctx.fillText(leftParts.join("    |    "), padX, y);
    }
    if (config.date) {
      ctx.textAlign = "right";
      ctx.fillText(`${dateLabel}: ${config.date}`, padX + bodyMaxW, y);
    }
    ctx.textAlign = "left";
    y += lineH * 1.15;
  }

  // Invoice / Quotation / Receipt Crisp Table Rendering
  if (config.isInvoiceLike) {
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `800 ${bodyPx * 1.5}px ${fontStack}`;
    ctx.fillStyle = accent;
    ctx.fillText((config.title || "INVOICE").toUpperCase(), widthPx / 2, y);
    y += bodyPx * 2.2;

    // Meta card
    ctx.fillStyle = accentSoft;
    ctx.strokeStyle = hexWithAlpha(accent, 0.25);
    ctx.lineWidth = 1.2 * s;
    const cardH = 22 * pxPerMm;
    ctx.beginPath();
    ctx.roundRect(padX, y, bodyMaxW, cardH, 8 * s);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.font = `700 ${bodyPx * 0.8}px ${fontStack}`;
    ctx.fillStyle = accent;
    const billLabel = config.language === "si" ? "බිල්පත ලබන්නා" : config.language === "ta" ? "வாடிக்கையாளர்" : "BILL TO";
    const docNoLabel = config.language === "si" ? "ලේඛන අංකය" : config.language === "ta" ? "ஆவண எண்" : "DOCUMENT NO";
    ctx.fillText(billLabel, padX + 14 * s, y + 4.5 * pxPerMm);
    ctx.textAlign = "right";
    ctx.fillText(docNoLabel, padX + bodyMaxW - 14 * s, y + 4.5 * pxPerMm);

    ctx.font = `700 ${bodyPx * 0.98}px ${fontStack}`;
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "left";
    ctx.fillText(config.recipientName || "Customer", padX + 14 * s, y + 11 * pxPerMm, bodyMaxW * 0.58);
    ctx.textAlign = "right";
    ctx.fillText(config.invoiceNo || "INV-001", padX + bodyMaxW - 14 * s, y + 11 * pxPerMm);
    y += cardH + 8 * pxPerMm;

    // Table header
    const colNo = 0.08 * bodyMaxW;
    const colDesc = 0.48 * bodyMaxW;
    const colQty = 0.11 * bodyMaxW;
    const colUnit = 0.16 * bodyMaxW;
    const rowH = 10.5 * pxPerMm;

    ctx.fillStyle = accent;
    ctx.fillRect(padX, y, bodyMaxW, rowH);
    ctx.font = `700 ${bodyPx * 0.84}px ${fontStack}`;
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText("#", padX + colNo / 2, y + rowH / 2);
    ctx.textAlign = "left";
    ctx.fillText(config.language === "si" ? "විස්තරය" : config.language === "ta" ? "விபரம்" : "Description", padX + colNo + 8 * s, y + rowH / 2);
    ctx.textAlign = "center";
    ctx.fillText(config.language === "si" ? "ප්‍රමාණය" : config.language === "ta" ? "அளவு" : "Qty", padX + colNo + colDesc + colQty / 2, y + rowH / 2);
    ctx.textAlign = "right";
    ctx.fillText(config.language === "si" ? "ඒකක මිල" : config.language === "ta" ? "விலை" : "Unit (Rs.)", padX + colNo + colDesc + colQty + colUnit - 8 * s, y + rowH / 2);
    ctx.fillText(config.language === "si" ? "මුළු මුදල" : config.language === "ta" ? "தொகை" : "Amount (Rs.)", padX + bodyMaxW - 10 * s, y + rowH / 2);
    y += rowH;

    let total = 0;
    config.lineItems.forEach((it, idx) => {
      ensureSpace(rowH + 6 * pxPerMm);
      const amt = (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
      total += amt;
      ctx.fillStyle = idx % 2 === 1 ? "#f8fafc" : "#ffffff";
      ctx.fillRect(padX, y, bodyMaxW, rowH);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1 * s;
      ctx.strokeRect(padX, y, bodyMaxW, rowH);

      ctx.font = `500 ${bodyPx * 0.86}px ${fontStack}`;
      ctx.fillStyle = "#1e293b";
      ctx.textAlign = "center";
      ctx.fillText(String(idx + 1), padX + colNo / 2, y + rowH / 2);
      ctx.textAlign = "left";
      ctx.fillText(it.desc || "-", padX + colNo + 8 * s, y + rowH / 2, colDesc - 14 * s);
      ctx.textAlign = "center";
      ctx.fillText(String(it.qty || 0), padX + colNo + colDesc + colQty / 2, y + rowH / 2);
      ctx.textAlign = "right";
      ctx.fillText(Number(it.unitPrice || 0).toFixed(2), padX + colNo + colDesc + colQty + colUnit - 8 * s, y + rowH / 2);
      ctx.font = `600 ${bodyPx * 0.86}px ${fontStack}`;
      ctx.fillText(amt.toFixed(2), padX + bodyMaxW - 10 * s, y + rowH / 2);
      y += rowH;
    });

    // Grand Total box
    y += 5 * pxPerMm;
    const totW = 0.42 * bodyMaxW;
    const totH = 12 * pxPerMm;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(padX + bodyMaxW - totW, y, totW, totH, 6 * s);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${bodyPx * 0.92}px ${fontStack}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const totalLabel = config.language === "si" ? "මුළු එකතුව" : config.language === "ta" ? "மொத்த தொகை" : "TOTAL (LKR)";
    ctx.fillText(totalLabel, padX + bodyMaxW - totW + 14 * s, y + totH / 2);
    ctx.textAlign = "right";
    ctx.fillText(`Rs. ${total.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, padX + bodyMaxW - 14 * s, y + totH / 2);
    y += totH + 10 * pxPerMm;

    if (config.invoiceNotes?.trim()) {
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `600 ${bodyPx * 0.82}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(config.language === "si" ? "සටහන්:" : config.language === "ta" ? "குறிப்புகள்:" : "Notes:", padX, y);
      y += bodyPx * 1.3;
      ctx.font = `400 ${bodyPx * 0.84}px ${fontStack}`;
      ctx.fillStyle = "#334155";
      for (const ln of wrapParagraph(ctx, config.invoiceNotes, bodyMaxW)) {
        ensureSpace(lineH);
        ctx.fillText(ln, padX, y);
        y += lineH * 0.9;
      }
      y += 8 * pxPerMm;
    }
  } else {
    // Formal Letter / Document Body Paragraphs
    ctx.textBaseline = "top";
    const paragraphs = config.bodyText.split(/\r?\n/);

    for (let pi = 0; pi < paragraphs.length; pi++) {
      const raw = paragraphs[pi];
      const trimmed = raw.trim();
      if (!trimmed) {
        y += lineH * 0.55;
        continue;
      }

      if (CENTERED_HEADINGS.has(trimmed)) {
        ensureSpace(bodyPx * 2.4);
        ctx.font = `800 ${bodyPx * 1.32}px ${fontStack}`;
        ctx.fillStyle = accent;
        ctx.textAlign = "center";
        ctx.fillText(trimmed, widthPx / 2, y, bodyMaxW);
        const hw = Math.min(bodyMaxW * 0.65, ctx.measureText(trimmed).width + 16 * s);
        ctx.fillStyle = accent;
        ctx.fillRect((widthPx - hw) / 2, y + bodyPx * 1.5, hw, 2.2 * s);
        ctx.textAlign = "left";
        y += lineH * 1.6;
        continue;
      }

      if (isSubjectLine(trimmed)) {
        ctx.font = `700 ${bodyPx * 1.04}px ${fontStack}`;
        const subLines = wrapParagraph(ctx, trimmed, bodyMaxW);
        ensureSpace(subLines.length * lineH + 10 * s);
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "left";
        subLines.forEach((ln) => {
          ctx.fillText(ln, padX, y);
          const lw = Math.min(bodyMaxW, ctx.measureText(ln).width);
          ctx.fillStyle = accent;
          ctx.fillRect(padX, y + bodyPx * 1.24, lw, 2 * s);
          ctx.fillStyle = "#0f172a";
          y += lineH;
        });
        y += lineH * 0.35;
        continue;
      }

      ctx.font = `400 ${bodyPx}px ${fontStack}`;
      ctx.fillStyle = "#1e293b";
      ctx.textAlign = "left";
      const lines = wrapParagraph(ctx, raw, bodyMaxW);
      const isLongPara = lines.length >= 2 && raw.length > 70;
      lines.forEach((ln, li) => {
        ensureSpace(lineH);
        const shouldJustify =
          config.bodyAlign === "justify" && isLongPara && li < lines.length - 1;
        if (shouldJustify) {
          drawJustifiedLine(ctx, ln, padX, y, bodyMaxW);
        } else {
          ctx.fillText(ln, padX, y);
        }
        y += lineH;
      });
    }
  }

  // Signature block (if user signed on pad)
  if (sigImg) {
    ensureSpace(24 * pxPerMm);
    y += 4 * pxPerMm;
    const sigW = 36 * pxPerMm;
    const sigH = 12 * pxPerMm;
    const sx = config.isInvoiceLike ? padX + bodyMaxW - sigW : padX;
    ctx.drawImage(sigImg, sx, y, sigW, sigH);
    y += sigH + 2 * pxPerMm;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + sigW, y);
    ctx.stroke();
    y += 2 * pxPerMm;
    ctx.font = `600 ${bodyPx * 0.78}px ${fontStack}`;
    ctx.fillStyle = "#334155";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(
      config.senderName || (config.language === "si" ? "අත්සන" : config.language === "ta" ? "கையொப்பம்" : "Authorized Signature"),
      sx,
      y,
      sigW + 20 * pxPerMm
    );
    y += lineH;
  }

  // Optional CC / Copies To & Attachments footer block
  if (config.ccText?.trim() || config.attachmentsText?.trim()) {
    ensureSpace(18 * pxPerMm);
    y = Math.max(y + 6 * pxPerMm, bottomLimit - 24 * pxPerMm);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1 * s;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(padX + bodyMaxW, y);
    ctx.stroke();
    y += 4 * pxPerMm;
    ctx.font = `400 ${bodyPx * 0.76}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    if (config.attachmentsText?.trim()) {
      const attLbl = config.language === "si" ? "ඇමුණුම්:" : config.language === "ta" ? "இணைப்புகள்:" : "Attachments:";
      ctx.font = `700 ${bodyPx * 0.76}px ${fontStack}`;
      ctx.fillText(attLbl, padX, y);
      ctx.font = `400 ${bodyPx * 0.76}px ${fontStack}`;
      ctx.fillText(config.attachmentsText, padX + ctx.measureText(attLbl).width + 8 * s, y, bodyMaxW - 80 * s);
      y += bodyPx * 1.25;
    }
    if (config.ccText?.trim()) {
      const ccLbl = config.language === "si" ? "පිටපත්:" : config.language === "ta" ? "பிரதிகள்:" : "Copies to (CC):";
      ctx.font = `700 ${bodyPx * 0.76}px ${fontStack}`;
      ctx.fillText(ccLbl, padX, y);
      ctx.font = `400 ${bodyPx * 0.76}px ${fontStack}`;
      ctx.fillText(config.ccText, padX + ctx.measureText(ccLbl).width + 8 * s, y, bodyMaxW - 80 * s);
    }
  }

  // Page footer numbering (always neat on multi-page docs)
  pages.forEach((pCanvas, idx) => {
    const pCtx = pCanvas.getContext("2d");
    if (!pCtx) return;
    pCtx.save();
    pCtx.font = `500 ${12 * s}px ${fontStack}`;
    pCtx.fillStyle = "#94a3b8";
    pCtx.textAlign = "center";
    pCtx.textBaseline = "bottom";
    if (pages.length > 1) {
      pCtx.fillText(`Page ${idx + 1} of ${pages.length}  ·  ${pageDef.label}`, widthPx / 2, heightPx - 8 * pxPerMm);
    }
    pCtx.restore();
  });

  return pages;
}

export async function exportLetterToPdf(config: LetterRenderConfig): Promise<number> {
  const pageDef = getPageSizeDef(config.pageSize);
  // Crisp ~200 DPI scaled cleanly for any page size
  const widthPx = Math.round(pageDef.widthMm * 7.87);
  const pages = await renderLetterPages(config, widthPx);
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [pageDef.widthMm, pageDef.heightMm],
  });
  pages.forEach((c, idx) => {
    if (idx > 0) pdf.addPage([pageDef.widthMm, pageDef.heightMm], "portrait");
    pdf.addImage(
      c.toDataURL("image/jpeg", 0.94),
      "JPEG",
      0,
      0,
      pageDef.widthMm,
      pageDef.heightMm,
      undefined,
      "FAST"
    );
  });
  const safeName = (config.templateId || "document").replace(/[^a-zA-Z0-9_-]/g, "_");
  pdf.save(`${safeName}-${config.pageSize}.pdf`);
  return pages.length;
}

export function printLetterPages(
  pages: HTMLCanvasElement[],
  pageSize: LetterRenderConfig["pageSize"]
): void {
  const pageDef = getPageSizeDef(pageSize);
  const win = window.open("", "_blank", "width=1000,height=780");
  if (!win) {
    window.print();
    return;
  }
  const imgs = pages
    .map((c) => `<div class="page"><img src="${c.toDataURL("image/png")}" /></div>`)
    .join("");
  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Print Document — ${pageDef.label}</title>
        <style>
          @page { size: ${pageDef.widthMm}mm ${pageDef.heightMm}mm; margin: 0; }
          * { box-sizing: border-box; }
          html, body { margin: 0; padding: 0; background: #fff; }
          .page { width: ${pageDef.widthMm}mm; height: ${pageDef.heightMm}mm; page-break-after: always; overflow: hidden; }
          .page:last-child { page-break-after: auto; }
          img { width: 100%; height: 100%; object-fit: contain; display: block; }
        </style>
      </head>
      <body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},220);};</script></body>
    </html>
  `);
  win.document.close();
}
