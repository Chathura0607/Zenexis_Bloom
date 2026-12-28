import { jsPDF } from "jspdf";
import { printCanvasOnA4 } from "./canvasHelpers";
import { SavedWorksheet } from "./types";

function renderWorksheetPage(
  ws: SavedWorksheet,
  isAnswerPage: boolean,
  widthPx: number,
  heightPx: number
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const s = widthPx / 1240;
  const fontStack = `"${ws.font || "Fredoka"}", "Noto Sans Sinhala", "Noto Sans Tamil", Arial, sans-serif`;

  ctx.fillStyle = ws.bgColor || "#ffffff";
  ctx.fillRect(0, 0, widthPx, heightPx);

  // Outer Frame Border
  const m = 48 * s;
  ctx.save();
  ctx.strokeStyle = ws.borderColor || "#2563eb";
  ctx.lineWidth = 6 * s;
  if (ws.borderStyle === "dashed") ctx.setLineDash([18 * s, 12 * s]);
  else if (ws.borderStyle === "dotted") ctx.setLineDash([5 * s, 10 * s]);
  ctx.beginPath();
  ctx.roundRect(m, m, widthPx - m * 2, heightPx - m * 2, 22 * s);
  ctx.stroke();
  ctx.restore();

  const pad = m + 42 * s;
  const contentW = widthPx - pad * 2;
  let y = pad + 8 * s;

  // Header School Name & Title
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  if (ws.schoolName) {
    ctx.font = `700 ${20 * s}px ${fontStack}`;
    ctx.fillStyle = ws.borderColor || "#2563eb";
    ctx.fillText(ws.schoolName.toUpperCase(), widthPx / 2, y, contentW);
    y += 34 * s;
  }

  ctx.font = `700 ${34 * s}px ${fontStack}`;
  ctx.fillStyle = ws.textColor || "#0f172a";
  ctx.fillText(isAnswerPage ? `Answer Key — ${ws.title}` : ws.title, widthPx / 2, y, contentW);
  y += 50 * s;

  // Name & Grade/Date Bar
  if (!isAnswerPage && (ws.showNameLine || ws.showGradeDate)) {
    ctx.fillStyle = `${ws.borderColor || "#2563eb"}12`;
    ctx.beginPath();
    ctx.roundRect(pad, y, contentW, 56 * s, 12 * s);
    ctx.fill();
    ctx.font = `600 ${18 * s}px ${fontStack}`;
    ctx.fillStyle = "#334155";
    ctx.textBaseline = "middle";
    if (ws.showNameLine) {
      ctx.textAlign = "left";
      ctx.fillText("Name: ___________________________", pad + 18 * s, y + 28 * s);
    }
    if (ws.showGradeDate) {
      ctx.textAlign = "right";
      ctx.fillText("Grade / Date: _______________", pad + contentW - 18 * s, y + 28 * s);
    }
    y += 74 * s;
  }

  // Instructions bar
  if (!isAnswerPage && ws.instructions) {
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `600 ${19 * s}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    ctx.fillText(ws.instructions, pad, y, contentW);
    y += 40 * s;
  }

  // Divider line
  ctx.strokeStyle = `${ws.borderColor || "#2563eb"}40`;
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(pad + contentW, y);
  ctx.stroke();
  y += 28 * s;

  // Exercises
  const availH = heightPx - y - pad - 40 * s;
  const count = Math.max(1, ws.items.length);
  const stepY = Math.min(availH / count, (ws.fontSize || 16) * 5.2 * (ws.lineSpacing || 1.35) * s);
  const isTrace = ws.activityType.toLowerCase().includes("trace") || ws.category.toLowerCase().includes("alphabet");

  ctx.textBaseline = "middle";
  ws.items.forEach((item, idx) => {
    const rowY = y + idx * stepY;
    if (rowY + stepY * 0.5 > heightPx - pad - 20 * s) return;

    const cardH = Math.max(46 * s, stepY - 14 * s);
    ctx.fillStyle = idx % 2 === 0 ? "#f8fafc" : "#ffffff";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.roundRect(pad, rowY, contentW, cardH, 12 * s);
    ctx.fill();
    ctx.stroke();

    // Number badge pill
    const badgeR = 20 * s;
    ctx.fillStyle = ws.borderColor || "#2563eb";
    ctx.beginPath();
    ctx.arc(pad + 34 * s, rowY + cardH / 2, badgeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `700 ${18 * s}px ${fontStack}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(String(idx + 1), pad + 34 * s, rowY + cardH / 2 + 1 * s);

    if (isAnswerPage) {
      ctx.textAlign = "left";
      ctx.font = `700 ${24 * s}px ${fontStack}`;
      ctx.fillStyle = "#047857";
      ctx.fillText(item.answer, pad + 72 * s, rowY + cardH / 2 + 1 * s, contentW - 96 * s);
      return;
    }

    // Dotted tracing guides for alphabet / handwriting
    if (isTrace && item.answer) {
      ctx.textAlign = "left";
      ctx.font = `700 ${Math.min(cardH * 0.62, 42 * s)}px ${fontStack}`;
      ctx.fillStyle = ws.textColor || "#0f172a";
      ctx.fillText(item.answer, pad + 76 * s, rowY + cardH / 2 + 2 * s);

      // Faint dotted trace characters across row
      ctx.save();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.6 * s;
      ctx.setLineDash([4 * s, 4 * s]);
      ctx.fillStyle = "#cbd5e1";
      const slots = Math.max(3, Math.floor((contentW - 220 * s) / (115 * s)));
      for (let t = 0; t < slots; t++) {
        const tx = pad + 195 * s + t * 115 * s;
        ctx.fillText(item.answer, tx, rowY + cardH / 2 + 2 * s);
      }
      ctx.restore();
    } else {
      ctx.textAlign = "left";
      ctx.font = `700 ${Math.min(cardH * 0.5, (ws.fontSize || 16) * 1.55 * s)}px ${fontStack}`;
      ctx.fillStyle = ws.textColor || "#0f172a";
      ctx.fillText(item.prompt, pad + 72 * s, rowY + cardH / 2 + 1 * s, contentW - 96 * s);
    }
  });

  // Clean footer
  ctx.textAlign = "center";
  ctx.font = `600 ${14 * s}px ${fontStack}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(
    isAnswerPage ? "Teacher Answer Sheet · Zenexis Bloom" : "Keep practicing! Good job! · Zenexis Bloom",
    widthPx / 2,
    heightPx - pad * 0.72
  );

  return canvas;
}

export async function exportWorksheetToPdf(ws: SavedWorksheet): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }
  const isLand = ws.orientation === "landscape";
  const wPx = isLand ? 1754 : 1240;
  const hPx = isLand ? 1240 : 1754;
  const pdf = new jsPDF({ orientation: ws.orientation, unit: "mm", format: "a4" });
  const pageW = isLand ? 297 : 210;
  const pageH = isLand ? 210 : 297;

  const mainCanvas = renderWorksheetPage(ws, false, wPx, hPx);
  pdf.addImage(mainCanvas.toDataURL("image/png"), "PNG", 0, 0, pageW, pageH, undefined, "FAST");

  if (ws.showAnswerSheet) {
    pdf.addPage("a4", ws.orientation);
    const ansCanvas = renderWorksheetPage(ws, true, wPx, hPx);
    pdf.addImage(ansCanvas.toDataURL("image/png"), "PNG", 0, 0, pageW, pageH, undefined, "FAST");
  }

  pdf.save(`${(ws.title || "worksheet").replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`);
}

export async function printWorksheetOnA4(ws: SavedWorksheet): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }
  const isLand = ws.orientation === "landscape";
  const wPx = isLand ? 1754 : 1240;
  const hPx = isLand ? 1240 : 1754;
  const mainCanvas = renderWorksheetPage(ws, false, wPx, hPx);
  printCanvasOnA4(mainCanvas, ws.orientation);
}
