import { jsPDF } from "jspdf";
import { CVData } from "./types";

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

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  if (!text) return [];
  const paragraphs = text.split(/\r?\n/);
  const result: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      result.push("");
      continue;
    }
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width <= maxW || !line) {
        line = test;
      } else {
        result.push(line);
        line = w;
      }
    }
    if (line) result.push(line);
  }
  return result;
}

export async function renderCvToCanvas(
  cv: CVData,
  layout: "sidebar" | "top-bar" | "classic" = "classic",
  widthPx = 1240,
  heightPx = 1754
): Promise<HTMLCanvasElement> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const canvas = document.createElement("canvas");
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const s = widthPx / 1240;
  const fontStack = `"${cv.fontFamily || "Inter"}", "Noto Sans Sinhala", "Noto Sans Tamil", Arial, sans-serif`;
  const accent = cv.accentColor || "#1e3a8a";
  const basePt = (cv.fontSizePt || 10) * 1.95 * s;

  const photoImg = await loadImage(cv.personal.photoUrl);
  const sigImg = await loadImage(cv.declaration.signatureDataUrl);

  // Paper base
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, widthPx, heightPx);

  const drawPhoto = (x: number, y: number, w: number, h: number, isCircle: boolean) => {
    if (!photoImg) return;
    ctx.save();
    ctx.beginPath();
    if (isCircle) {
      ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    } else {
      ctx.roundRect(x, y, w, h, 10 * s);
    }
    ctx.clip();
    const aspect = photoImg.naturalWidth / Math.max(1, photoImg.naturalHeight);
    let dw = w;
    let dh = h;
    if (aspect > w / h) {
      dw = h * aspect;
    } else {
      dh = w / aspect;
    }
    ctx.drawImage(photoImg, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();

    ctx.strokeStyle = layout === "sidebar" ? "#ffffff" : accent;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    if (isCircle) ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    else ctx.roundRect(x, y, w, h, 10 * s);
    ctx.stroke();
  };

  const drawSectionHeading = (title: string, x: number, y: number, w: number, color = accent) => {
    ctx.save();
    ctx.font = `700 ${basePt * 1.08}px ${fontStack}`;
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(title.toUpperCase(), x, y);
    ctx.fillStyle = color;
    ctx.fillRect(x, y + basePt * 1.45, w, 2.5 * s);
    ctx.restore();
    return y + basePt * 2.15;
  };

  const drawPills = (items: string[], x: number, y: number, maxW: number, bg: string, fg: string) => {
    let cx = x;
    let cy = y;
    const h = basePt * 1.6;
    ctx.font = `600 ${basePt * 0.85}px ${fontStack}`;
    for (const item of items.filter(Boolean)) {
      const tw = ctx.measureText(item).width;
      const pw = tw + 22 * s;
      if (cx + pw > x + maxW && cx > x) {
        cx = x;
        cy += h + 8 * s;
      }
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(cx, cy, pw, h, h / 2);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(item, cx + 11 * s, cy + h / 2 + 1 * s);
      cx += pw + 8 * s;
    }
    return cy + h + 14 * s;
  };

  const drawResultsTable = (
    heading: string,
    sub: string,
    rows: { subject: string; grade: string }[],
    x: number,
    y: number,
    w: number
  ) => {
    const valid = rows.filter((r) => r.subject || r.grade);
    if (valid.length === 0) return y;
    y = drawSectionHeading(heading, x, y, w);
    ctx.font = `600 ${basePt * 0.88}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    ctx.textBaseline = "top";
    ctx.fillText(sub, x, y);
    y += basePt * 1.4;

    const colW = w / 2 - 8 * s;
    const rowH = basePt * 1.5;
    for (let i = 0; i < valid.length; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const rx = x + col * (colW + 16 * s);
      const ry = y + row * (rowH + 4 * s);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(rx, ry, colW, rowH);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1 * s;
      ctx.strokeRect(rx, ry, colW, rowH);

      ctx.font = `500 ${basePt * 0.85}px ${fontStack}`;
      ctx.fillStyle = "#1e293b";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(valid[i].subject, rx + 8 * s, ry + rowH / 2, colW - 48 * s);

      ctx.font = `700 ${basePt * 0.88}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.textAlign = "right";
      ctx.fillText(valid[i].grade, rx + colW - 10 * s, ry + rowH / 2);
    }
    const totalRows = Math.ceil(valid.length / 2);
    return y + totalRows * (rowH + 4 * s) + 18 * s;
  };

  let mainX = 64 * s;
  let mainW = widthPx - 128 * s;
  let mainY = 64 * s;

  if (layout === "sidebar") {
    const sideW = 390 * s;
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, sideW, heightPx);

    let sy = 56 * s;
    if (photoImg) {
      const pSize = Math.min(200 * s, sideW - 96 * s);
      drawPhoto((sideW - pSize) / 2, sy, pSize, pSize, cv.personal.photoShape === "circle");
      sy += pSize + 28 * s;
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const sPad = 36 * s;
    const sMax = sideW - sPad * 2;

    const sideText = (title: string, items: string[]) => {
      const filtered = items.filter(Boolean);
      if (filtered.length === 0) return;
      ctx.font = `700 ${basePt * 0.96}px ${fontStack}`;
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillText(title.toUpperCase(), sPad, sy);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(sPad, sy + basePt * 1.35, sMax, 2 * s);
      sy += basePt * 1.95;

      ctx.font = `400 ${basePt * 0.85}px ${fontStack}`;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (const it of filtered) {
        for (const ln of wrapLines(ctx, it, sMax)) {
          ctx.fillText(ln, sPad, sy);
          sy += basePt * 1.25;
        }
        sy += 4 * s;
      }
      sy += 16 * s;
    };

    const contact: string[] = [];
    if (cv.personal.show.mobile && cv.personal.mobile) contact.push(`Tel: ${cv.personal.mobile}`);
    if (cv.personal.altPhone) contact.push(`Alt: ${cv.personal.altPhone}`);
    if (cv.personal.show.email && cv.personal.email) contact.push(cv.personal.email);
    if (cv.personal.show.address && cv.personal.address) contact.push(cv.personal.address);
    if (cv.personal.show.linkedin && cv.personal.linkedin) contact.push(cv.personal.linkedin);
    if (cv.personal.github) contact.push(cv.personal.github);
    if (cv.personal.portfolio) contact.push(cv.personal.portfolio);
    sideText("Contact", contact);

    const personalDetails: string[] = [];
    if (cv.personal.show.dob && cv.personal.dob) personalDetails.push(`DOB: ${cv.personal.dob}`);
    if (cv.personal.show.nic && cv.personal.nic) personalDetails.push(`NIC: ${cv.personal.nic}`);
    if (cv.personal.gender) personalDetails.push(`Gender: ${cv.personal.gender}`);
    if (cv.personal.show.nationality && cv.personal.nationality) personalDetails.push(`Nationality: ${cv.personal.nationality}`);
    if (cv.personal.maritalStatus) personalDetails.push(`Status: ${cv.personal.maritalStatus}`);
    sideText("Personal", personalDetails);

    sideText("Technical Skills", cv.technicalSkills);
    sideText("Soft Skills", cv.softSkills);
    sideText("Languages", cv.languages);
    sideText("Certifications", cv.certifications);

    // Main right column header
    mainX = sideW + 46 * s;
    mainW = widthPx - sideW - 92 * s;
    mainY = 62 * s;

    ctx.font = `800 ${basePt * 2.15}px ${fontStack}`;
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    for (const ln of wrapLines(ctx, cv.personal.fullName, mainW)) {
      ctx.fillText(ln, mainX, mainY);
      mainY += basePt * 2.35;
    }
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.18}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(cv.personal.title, mainX, mainY + 4 * s, mainW);
      mainY += basePt * 1.9;
    }
    ctx.fillStyle = accent;
    ctx.fillRect(mainX, mainY, 96 * s, 4 * s);
    mainY += 26 * s;
  } else if (layout === "top-bar") {
    const barH = 225 * s;
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, widthPx, barH);

    const pSize = 148 * s;
    const textMax = photoImg ? widthPx - 128 * s - pSize - 32 * s : widthPx - 128 * s;
    let ty = 46 * s;
    ctx.font = `800 ${basePt * 2.15}px ${fontStack}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(cv.personal.fullName, 64 * s, ty, textMax);
    ty += basePt * 2.55;
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.18}px ${fontStack}`;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillText(cv.personal.title, 64 * s, ty, textMax);
      ty += basePt * 1.85;
    }
    const contactLine = [
      cv.personal.show.mobile ? cv.personal.mobile : "",
      cv.personal.show.email ? cv.personal.email : "",
      cv.personal.show.address ? cv.personal.address : "",
    ]
      .filter(Boolean)
      .join("   |   ");
    ctx.font = `400 ${basePt * 0.85}px ${fontStack}`;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (const ln of wrapLines(ctx, contactLine, textMax).slice(0, 2)) {
      ctx.fillText(ln, 64 * s, ty);
      ty += basePt * 1.25;
    }
    if (photoImg) {
      drawPhoto(widthPx - 64 * s - pSize, (barH - pSize) / 2, pSize, pSize, cv.personal.photoShape === "circle");
    }
    mainY = barH + 38 * s;
  } else {
    // Classic clean top header
    const pSize = 142 * s;
    const textMax = photoImg ? mainW - pSize - 28 * s : mainW;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `800 ${basePt * 2.25}px ${fontStack}`;
    ctx.fillStyle = accent;
    ctx.fillText(cv.personal.fullName, mainX, mainY, textMax);
    mainY += basePt * 2.55;
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.15}px ${fontStack}`;
      ctx.fillStyle = "#334155";
      ctx.fillText(cv.personal.title, mainX, mainY, textMax);
      mainY += basePt * 1.75;
    }
    const contactParts = [
      cv.personal.show.mobile ? cv.personal.mobile : "",
      cv.personal.show.email ? cv.personal.email : "",
      cv.personal.show.address ? cv.personal.address : "",
      cv.personal.show.nic && cv.personal.nic ? `NIC: ${cv.personal.nic}` : "",
      cv.personal.show.dob && cv.personal.dob ? `DOB: ${cv.personal.dob}` : "",
    ].filter(Boolean);
    ctx.font = `400 ${basePt * 0.85}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    for (const ln of wrapLines(ctx, contactParts.join("  •  "), textMax)) {
      ctx.fillText(ln, mainX, mainY);
      mainY += basePt * 1.25;
    }
    if (photoImg) {
      drawPhoto(widthPx - 64 * s - pSize, 56 * s, pSize, pSize, cv.personal.photoShape === "circle");
      mainY = Math.max(mainY, 56 * s + pSize + 14 * s);
    }
    ctx.fillStyle = accent;
    ctx.fillRect(mainX, mainY + 8 * s, mainW, 4 * s);
    mainY += 32 * s;
  }

  // Profile summary
  if (cv.personal.summary) {
    mainY = drawSectionHeading("Profile Summary", mainX, mainY, mainW);
    ctx.font = `400 ${basePt * 0.94}px ${fontStack}`;
    ctx.fillStyle = "#1e293b";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    for (const ln of wrapLines(ctx, cv.personal.summary, mainW)) {
      ctx.fillText(ln, mainX, mainY);
      mainY += basePt * 1.38;
    }
    mainY += 16 * s;
  }

  // Experience
  if (cv.experience.length > 0 && mainY < heightPx - 200 * s) {
    mainY = drawSectionHeading("Work Experience", mainX, mainY, mainW);
    for (const exp of cv.experience) {
      if (mainY > heightPx - 140 * s) break;
      ctx.font = `700 ${basePt * 0.98}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "left";
      ctx.fillText(exp.role, mainX, mainY, mainW * 0.72);
      ctx.font = `600 ${basePt * 0.85}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.textAlign = "right";
      ctx.fillText(exp.period, mainX + mainW, mainY);
      mainY += basePt * 1.3;
      ctx.textAlign = "left";
      ctx.font = `600 ${basePt * 0.88}px ${fontStack}`;
      ctx.fillStyle = "#475569";
      ctx.fillText(exp.company, mainX, mainY);
      mainY += basePt * 1.3;
      if (exp.description) {
        ctx.font = `400 ${basePt * 0.86}px ${fontStack}`;
        ctx.fillStyle = "#334155";
        for (const ln of wrapLines(ctx, exp.description, mainW).slice(0, 4)) {
          ctx.fillText(ln, mainX, mainY);
          mainY += basePt * 1.24;
        }
      }
      mainY += 10 * s;
    }
    mainY += 6 * s;
  }

  // Education
  if (cv.education.length > 0 && mainY < heightPx - 220 * s) {
    mainY = drawSectionHeading("Education & Qualifications", mainX, mainY, mainW);
    for (const edu of cv.education) {
      if (mainY > heightPx - 140 * s) break;
      ctx.font = `700 ${basePt * 0.96}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "left";
      ctx.fillText(edu.qualification, mainX, mainY, mainW * 0.72);
      ctx.font = `600 ${basePt * 0.85}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.textAlign = "right";
      ctx.fillText(edu.period, mainX + mainW, mainY);
      mainY += basePt * 1.28;
      ctx.textAlign = "left";
      ctx.font = `500 ${basePt * 0.88}px ${fontStack}`;
      ctx.fillStyle = "#475569";
      ctx.fillText(`${edu.institute}${edu.details ? ` — ${edu.details}` : ""}`, mainX, mainY, mainW);
      mainY += basePt * 1.5;
    }
    mainY += 8 * s;
  }

  // A/L & O/L Sri Lankan exam tables
  if (mainY < heightPx - 240 * s) {
    mainY = drawResultsTable(
      "G.C.E. Advanced Level",
      `Year: ${cv.alExam.year}  |  Index: ${cv.alExam.indexNo}${cv.alExam.stream ? `  |  ${cv.alExam.stream}` : ""}`,
      cv.alExam.results,
      mainX,
      mainY,
      mainW
    );
  }
  if (mainY < heightPx - 200 * s) {
    mainY = drawResultsTable(
      "G.C.E. Ordinary Level",
      `Year: ${cv.olExam.year}  |  Index: ${cv.olExam.indexNo}`,
      cv.olExam.results,
      mainX,
      mainY,
      mainW
    );
  }

  // Projects
  if (cv.projects.length > 0 && mainY < heightPx - 180 * s) {
    mainY = drawSectionHeading("Projects", mainX, mainY, mainW);
    for (const p of cv.projects.slice(0, 3)) {
      ctx.font = `700 ${basePt * 0.92}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "left";
      ctx.fillText(`${p.name}${p.stack ? ` (${p.stack})` : ""}`, mainX, mainY, mainW);
      mainY += basePt * 1.25;
      if (p.description) {
        ctx.font = `400 ${basePt * 0.84}px ${fontStack}`;
        ctx.fillStyle = "#334155";
        for (const ln of wrapLines(ctx, p.description, mainW).slice(0, 2)) {
          ctx.fillText(ln, mainX, mainY);
          mainY += basePt * 1.2;
        }
      }
      mainY += 8 * s;
    }
  }

  // Skills pills for non-sidebar layouts
  if (layout !== "sidebar" && mainY < heightPx - 180 * s) {
    const allSkills = [...cv.technicalSkills, ...cv.softSkills].filter(Boolean);
    if (allSkills.length > 0) {
      mainY = drawSectionHeading("Skills & Competencies", mainX, mainY, mainW);
      mainY = drawPills(allSkills.slice(0, 18), mainX, mainY, mainW, `${accent}18`, accent);
    }
  }

  // References
  if (cv.references.length > 0 && mainY < heightPx - 160 * s) {
    mainY = drawSectionHeading("Non-Related Referees", mainX, mainY, mainW);
    const refColW = mainW / 2 - 12 * s;
    cv.references.slice(0, 2).forEach((ref, idx) => {
      const rx = mainX + idx * (refColW + 24 * s);
      let ry = mainY;
      ctx.textAlign = "left";
      ctx.font = `700 ${basePt * 0.9}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(ref.name, rx, ry, refColW);
      ry += basePt * 1.22;
      ctx.font = `400 ${basePt * 0.82}px ${fontStack}`;
      ctx.fillStyle = "#475569";
      for (const ln of wrapLines(ctx, ref.role, refColW).slice(0, 2)) {
        ctx.fillText(ln, rx, ry);
        ry += basePt * 1.18;
      }
      ctx.fillText(ref.contact, rx, ry, refColW);
    });
    mainY += basePt * 5.2;
  }

  // Declaration footer pinned neatly near bottom
  const decY = Math.max(mainY + 12 * s, heightPx - 150 * s);
  if (cv.declaration.text) {
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(mainX, decY);
    ctx.lineTo(mainX + mainW, decY);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `italic ${basePt * 0.8}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    let dy = decY + 14 * s;
    for (const ln of wrapLines(ctx, cv.declaration.text, mainW).slice(0, 2)) {
      ctx.fillText(ln, mainX, dy);
      dy += basePt * 1.15;
    }

    const rowY = dy + 22 * s;
    ctx.font = `600 ${basePt * 0.84}px ${fontStack}`;
    ctx.fillStyle = "#1e293b";
    ctx.fillText(`Date: ${cv.declaration.date || "______________"}   Place: ${cv.declaration.place || "________"}`, mainX, rowY);

    if (sigImg) {
      ctx.drawImage(sigImg, mainX + mainW - 150 * s, rowY - 38 * s, 140 * s, 44 * s);
    }
    ctx.textAlign = "right";
    ctx.fillText("................................", mainX + mainW, rowY - 4 * s);
    ctx.fillText("Signature", mainX + mainW, rowY + 18 * s);
  }

  return canvas;
}

export async function exportCvToPdf(
  cv: CVData,
  layout: "sidebar" | "top-bar" | "classic" = "classic"
): Promise<void> {
  const canvas = await renderCvToCanvas(cv, layout, 1654, 2339); // Crisp 200 DPI A4
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  pdf.addImage(canvas.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, 210, 297, undefined, "FAST");
  const safeName = (cv.personal.fullName || "CV").replace(/[^a-zA-Z0-9_-]/g, "_");
  pdf.save(`${safeName}-CV.pdf`);
}
