import { jsPDF } from "jspdf";
import { CvLayoutKind } from "./cvTemplatesData";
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

function hexWithAlpha(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(30, 58, 138, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function lightenHex(hex: string, factor = 0.92): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#f8fafc";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const nr = Math.round(r + (255 - r) * factor);
  const ng = Math.round(g + (255 - g) * factor);
  const nb = Math.round(b + (255 - b) * factor);
  return `rgb(${nr}, ${ng}, ${nb})`;
}

function darkenHex(hex: string, factor = 0.25): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#0f172a";
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - factor)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - factor)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

type MiniIconKind = "phone" | "mail" | "pin" | "link" | "globe" | "calendar" | "id" | "user";

function drawMiniIcon(
  ctx: CanvasRenderingContext2D,
  kind: MiniIconKind,
  x: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1, size * 0.14);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const r = size * 0.45;
  const cx = x + size / 2;

  if (kind === "phone") {
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.55, cy - r * 0.85, r * 1.1, r * 1.7, r * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.55, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "mail") {
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.9, cy - r * 0.62, r * 1.8, r * 1.24, r * 0.18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.85, cy - r * 0.52);
    ctx.lineTo(cx, cy + r * 0.15);
    ctx.lineTo(cx + r * 0.85, cy - r * 0.52);
    ctx.stroke();
  } else if (kind === "pin") {
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.22, r * 0.52, Math.PI, 0, false);
    ctx.lineTo(cx, cy + r * 0.9);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.22, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "globe") {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.36, r * 0.78, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.75, cy);
    ctx.lineTo(cx + r * 0.75, cy);
    ctx.stroke();
  } else if (kind === "link") {
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.85, cy - r * 0.32, r * 0.95, r * 0.64, r * 0.3);
    ctx.roundRect(cx - r * 0.1, cy - r * 0.32, r * 0.95, r * 0.64, r * 0.3);
    ctx.stroke();
  } else if (kind === "calendar") {
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.78, cy - r * 0.62, r * 1.56, r * 1.38, r * 0.18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.78, cy - r * 0.18);
    ctx.lineTo(cx + r * 0.78, cy - r * 0.18);
    ctx.moveTo(cx - r * 0.35, cy - r * 0.85);
    ctx.lineTo(cx - r * 0.35, cy - r * 0.45);
    ctx.moveTo(cx + r * 0.35, cy - r * 0.85);
    ctx.lineTo(cx + r * 0.35, cy - r * 0.45);
    ctx.stroke();
  } else if (kind === "id") {
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.88, cy - r * 0.58, r * 1.76, r * 1.16, r * 0.16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - r * 0.36, cy - r * 0.08, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.05, cy - r * 0.16);
    ctx.lineTo(cx + r * 0.62, cy - r * 0.16);
    ctx.moveTo(cx + r * 0.05, cy + r * 0.18);
    ctx.lineTo(cx + r * 0.52, cy + r * 0.18);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.32, r * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.75, r * 0.62, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  ctx.restore();
}

function collectContactItems(cv: CVData): { icon: MiniIconKind; text: string }[] {
  const show = cv.personal.show || {};
  const isShown = (k: string) => show[k] !== false;
  const list: { icon: MiniIconKind; text: string }[] = [];
  if (isShown("mobile") && cv.personal.mobile) list.push({ icon: "phone", text: cv.personal.mobile });
  if (isShown("altPhone") && cv.personal.altPhone) list.push({ icon: "phone", text: cv.personal.altPhone });
  if (isShown("email") && cv.personal.email) list.push({ icon: "mail", text: cv.personal.email });
  if (isShown("address") && cv.personal.address) list.push({ icon: "pin", text: cv.personal.address });
  if (isShown("cityCountry") && cv.personal.cityCountry && !cv.personal.address.includes(cv.personal.cityCountry)) {
    list.push({ icon: "globe", text: cv.personal.cityCountry });
  }
  if (isShown("linkedin") && cv.personal.linkedin) list.push({ icon: "link", text: cv.personal.linkedin });
  if (isShown("github") && cv.personal.github) list.push({ icon: "link", text: cv.personal.github });
  if (isShown("portfolio") && cv.personal.portfolio) list.push({ icon: "globe", text: cv.personal.portfolio });
  return list;
}

function collectPersonalItems(cv: CVData): { icon: MiniIconKind; label: string; value: string }[] {
  const show = cv.personal.show || {};
  const isShown = (k: string) => show[k] !== false;
  const list: { icon: MiniIconKind; label: string; value: string }[] = [];
  if (isShown("dob") && cv.personal.dob) list.push({ icon: "calendar", label: "DOB", value: cv.personal.dob });
  if (isShown("nic") && cv.personal.nic) list.push({ icon: "id", label: "NIC", value: cv.personal.nic });
  if (isShown("gender") && cv.personal.gender) list.push({ icon: "user", label: "Gender", value: cv.personal.gender });
  if (isShown("nationality") && cv.personal.nationality) list.push({ icon: "globe", label: "Nationality", value: cv.personal.nationality });
  if (isShown("maritalStatus") && cv.personal.maritalStatus) list.push({ icon: "user", label: "Status", value: cv.personal.maritalStatus });
  return list;
}

async function ensureFontsReady(fontFamily: string) {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load(`400 16px "${fontFamily}"`),
      document.fonts.load(`600 16px "${fontFamily}"`),
      document.fonts.load(`700 16px "${fontFamily}"`),
      document.fonts.load(`400 16px "Noto Sans Sinhala"`),
      document.fonts.load(`700 16px "Noto Sans Sinhala"`),
    ]);
    await document.fonts.ready;
  } catch {
    // Fallback fonts handle rendering safely
  }
}

export interface RenderCvOptions {
  showPhotoPlaceholder?: boolean;
}

export async function renderCvPages(
  cv: CVData,
  layout: CvLayoutKind = "classic",
  widthPx = 1240,
  heightPx = 1754,
  options?: RenderCvOptions
): Promise<HTMLCanvasElement[]> {
  const showPlaceholder = Boolean(options?.showPhotoPlaceholder);
  const fontName = cv.fontFamily || "Inter";
  await ensureFontsReady(fontName);

  const s = widthPx / 1240;
  const fontStack = `"${fontName}", "Noto Sans Sinhala", "Noto Sans Tamil", Arial, sans-serif`;
  const accent = cv.accentColor || "#1e3a8a";
  const accentDark = darkenHex(accent, 0.28);
  const accentSoft = lightenHex(accent, 0.92);
  const isSidebarLayout = layout === "sidebar" || layout === "sidebar-right";
  const sideW = 378 * s;
  const basePt = Math.max(8.5, Math.min(12, cv.fontSizePt || 10)) * 1.88 * s;
  const pagePadX = 62 * s;
  const footerReserve = 66 * s;
  const bottomLimit = heightPx - footerReserve;

  const photoImg = await loadImage(cv.personal.photoUrl);
  const sigImg = await loadImage(cv.declaration.signatureDataUrl);

  const contactItems = collectContactItems(cv);
  const personalItems = collectPersonalItems(cv);

  // Page manager supporting seamless multi-page A4 flow
  const pages: HTMLCanvasElement[] = [];
  let canvas = document.createElement("canvas");
  let ctx!: CanvasRenderingContext2D;
  let mainX = pagePadX;
  let mainW = widthPx - pagePadX * 2;
  let mainY = 58 * s;

  const paintSidebarRailBg = (c: CanvasRenderingContext2D, pageIdx: number) => {
    if (!isSidebarLayout) return;
    const rx = layout === "sidebar" ? 0 : widthPx - sideW;
    if (pageIdx === 0) {
      const grad = c.createLinearGradient(rx, 0, rx, heightPx);
      grad.addColorStop(0, accent);
      grad.addColorStop(1, accentDark);
      c.fillStyle = grad;
      c.fillRect(rx, 0, sideW, heightPx);
      // Subtle geometric accent ring in top corner
      c.save();
      c.strokeStyle = "rgba(255,255,255,0.08)";
      c.lineWidth = 28 * s;
      c.beginPath();
      c.arc(rx + sideW * 0.85, 40 * s, 110 * s, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    } else {
      // Continuation pages keep subtle tinted thin rail strip for clean polish
      c.fillStyle = accentSoft;
      c.fillRect(rx, 0, sideW * 0.14, heightPx);
      c.fillStyle = accent;
      c.fillRect(rx, 0, 10 * s, heightPx);
    }
  };

  const createNewPage = (isContinuation = false) => {
    canvas = document.createElement("canvas");
    canvas.width = widthPx;
    canvas.height = heightPx;
    const nextCtx = canvas.getContext("2d");
    if (!nextCtx) throw new Error("2D canvas unavailable");
    ctx = nextCtx;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, widthPx, heightPx);
    const pageIdx = pages.length;
    pages.push(canvas);

    if (layout === "sidebar") {
      paintSidebarRailBg(ctx, pageIdx);
      if (isContinuation) {
        mainX = sideW * 0.14 + 48 * s;
        mainW = widthPx - mainX - pagePadX;
      } else {
        mainX = sideW + 46 * s;
        mainW = widthPx - sideW - 46 * s - pagePadX;
      }
    } else if (layout === "sidebar-right") {
      paintSidebarRailBg(ctx, pageIdx);
      if (isContinuation) {
        mainX = pagePadX;
        mainW = widthPx - pagePadX - sideW * 0.14 - 48 * s;
      } else {
        mainX = pagePadX;
        mainW = widthPx - pagePadX - sideW - 44 * s;
      }
    } else {
      mainX = pagePadX;
      mainW = widthPx - pagePadX * 2;
    }

    if (isContinuation) {
      // Subtle top continuation header
      ctx.save();
      ctx.fillStyle = accent;
      ctx.fillRect(mainX, 42 * s, 32 * s, 4 * s);
      ctx.font = `700 ${basePt * 0.88}px ${fontStack}`;
      ctx.fillStyle = "#334155";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(cv.personal.fullName || "Curriculum Vitae", mainX + 44 * s, 44 * s);
      ctx.font = `500 ${basePt * 0.78}px ${fontStack}`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "right";
      ctx.fillText("CURRICULUM VITAE (CONTINUED)", mainX + mainW, 44 * s);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(mainX, 64 * s);
      ctx.lineTo(mainX + mainW, 64 * s);
      ctx.stroke();
      ctx.restore();
      mainY = 86 * s;
    } else {
      mainY = 58 * s;
    }
  };

  const ensureSpace = (neededPx: number) => {
    if (mainY + neededPx > bottomLimit) {
      createNewPage(true);
      return true;
    }
    return false;
  };

  const traceFramePath = (
    x: number,
    y: number,
    w: number,
    h: number,
    mode: "circle" | "square" | "arch" | "squircle" | "fullbleed"
  ) => {
    ctx.beginPath();
    if (mode === "circle") {
      ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    } else if (mode === "arch") {
      const r = w / 2;
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + r);
      ctx.arc(x + r, y + r, r, Math.PI, 0, false);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
    } else if (mode === "squircle") {
      ctx.roundRect(x, y, w, h, Math.min(w, h) * 0.2);
    } else if (mode === "fullbleed") {
      ctx.rect(x, y, w, h);
    } else {
      ctx.roundRect(x, y, w, h, 10 * s);
    }
  };

  const drawPhoto = (
    x: number,
    y: number,
    w: number,
    h: number,
    isCircle: boolean,
    borderHex = accent,
    frameOpts?: {
      shape?: "circle" | "square" | "arch" | "squircle" | "fullbleed";
      shadow?: boolean;
      doubleRing?: boolean;
      outerRingColor?: string;
    }
  ) => {
    const mode = frameOpts?.shape ?? (isCircle ? "circle" : "square");
    if (!photoImg && !showPlaceholder) return;

    // Optional soft ambient cast shadow behind frame
    if (frameOpts?.shadow !== false && mode !== "fullbleed") {
      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
      ctx.shadowBlur = 24 * s;
      ctx.shadowOffsetY = 10 * s;
      ctx.fillStyle = "#ffffff";
      traceFramePath(x, y, w, h, mode);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    traceFramePath(x, y, w, h, mode);
    ctx.clip();

    if (photoImg) {
      const aspect = photoImg.naturalWidth / Math.max(1, photoImg.naturalHeight);
      let dw = w;
      let dh = h;
      if (aspect > w / h) dw = h * aspect;
      else dh = w / aspect;
      // Bias slightly toward top so head/eyes stay framed cleanly
      const oy = dh > h ? (h - dh) * 0.2 : 0;
      ctx.drawImage(photoImg, x + (w - dw) / 2, y + oy, dw, dh);
    } else {
      // Tasteful neutral studio guide (only shown in preview mode)
      ctx.fillStyle = lightenHex(accent, 0.9);
      ctx.fillRect(x, y, w, h);
      const cx = x + w / 2;
      const headR = Math.min(w, h) * 0.16;
      ctx.fillStyle = hexWithAlpha(accent, 0.28);
      ctx.beginPath();
      ctx.arc(cx, y + h * 0.36, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, y + h * 0.96, headR * 2.2, Math.PI, 0, false);
      ctx.fill();
      ctx.font = `700 ${Math.max(10 * s, Math.min(w, h) * 0.08)}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("YOUR PHOTO", cx, y + h * 0.72);
    }
    ctx.restore();

    if (mode !== "fullbleed") {
      if (frameOpts?.doubleRing) {
        ctx.save();
        ctx.strokeStyle = frameOpts.outerRingColor || accent;
        ctx.lineWidth = 3 * s;
        traceFramePath(x - 6 * s, y - 6 * s, w + 12 * s, h + 12 * s, mode);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = (mode === "arch" || mode === "squircle" ? 5 : 4) * s;
      if (!photoImg && showPlaceholder) ctx.setLineDash([7 * s, 5 * s]);
      traceFramePath(x, y, w, h, mode);
      ctx.stroke();
      ctx.restore();
    }
  };

  const getPhotoDims = (maxSize: number) => {
    const rw = Math.max(16, cv.personal.photoWidthMm || 28);
    const rh = Math.max(16, cv.personal.photoHeightMm || 34);
    if (cv.personal.photoShape === "circle") {
      const sz = Math.min(maxSize, maxSize * (rw / 30));
      return { w: Math.max(92 * s, sz), h: Math.max(92 * s, sz) };
    }
    const ratio = rw / rh;
    const h = Math.min(maxSize * 1.06, Math.max(100 * s, maxSize * (rh / 34)));
    const w = Math.min(maxSize, h * ratio);
    return { w, h: w / ratio };
  };

  const drawSectionHeading = (title: string, x: number, y: number, w: number) => {
    ctx.save();
    const label = title.toUpperCase();
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    if (layout === "minimal-ats") {
      ctx.font = `700 ${basePt * 1.02}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(label, x, y);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(x, y + basePt * 1.38, w, 1.8 * s);
      ctx.restore();
      return y + basePt * 2.0;
    }

    if (layout === "executive" || layout === "arch-photo" || layout === "card-photo") {
      ctx.font = `700 ${basePt * 1.02}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(label, x, y);
      ctx.fillStyle = accent;
      ctx.fillRect(x, y + basePt * 1.38, w, 2 * s);
      ctx.fillStyle = hexWithAlpha(accent, 0.25);
      ctx.fillRect(x, y + basePt * 1.56, w, 1.2 * s);
      ctx.restore();
      return y + basePt * 2.15;
    }

    if (layout === "split-header" || layout === "top-bar" || layout === "curved-photo" || layout === "editorial-photo" || layout === "offset-photo") {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(x, y + 2 * s, 5 * s, basePt * 1.1, 2.5 * s);
      ctx.fill();
      ctx.font = `700 ${basePt * 1.04}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(label, x + 15 * s, y);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(x, y + basePt * 1.48, w, 1.6 * s);
      ctx.fillStyle = hexWithAlpha(accent, 0.65);
      ctx.fillRect(x, y + basePt * 1.48, Math.min(w * 0.28, 120 * s), 1.6 * s);
      ctx.restore();
      return y + basePt * 2.12;
    }

    // sidebar / sidebar-right / classic
    ctx.font = `700 ${basePt * 1.04}px ${fontStack}`;
    ctx.fillStyle = accent;
    ctx.fillText(label, x, y);
    ctx.fillStyle = accent;
    ctx.fillRect(x, y + basePt * 1.4, Math.min(62 * s, w), 3 * s);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(x + Math.min(62 * s, w), y + basePt * 1.47, w - Math.min(62 * s, w), 1.5 * s);
    ctx.restore();
    return y + basePt * 2.12;
  };

  const drawPills = (items: string[], x: number, y: number, maxW: number, bg: string, fg: string, border?: string) => {
    let cx = x;
    let cy = y;
    const h = basePt * 1.58;
    ctx.font = `600 ${basePt * 0.82}px ${fontStack}`;
    for (const item of items.filter(Boolean)) {
      const tw = ctx.measureText(item).width;
      const pw = Math.min(maxW, tw + 22 * s);
      if (cx + pw > x + maxW && cx > x) {
        cx = x;
        cy += h + 8 * s;
        if (cy + h > bottomLimit) {
          createNewPage(true);
          cx = mainX;
          cy = mainY;
        }
      }
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(cx, cy, pw, h, layout === "minimal-ats" ? 4 * s : h / 2);
      ctx.fill();
      if (border) {
        ctx.strokeStyle = border;
        ctx.lineWidth = 1.2 * s;
        ctx.stroke();
      }
      ctx.fillStyle = fg;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(item, cx + 11 * s, cy + h / 2 + 0.5 * s, pw - 22 * s);
      cx += pw + 8 * s;
    }
    return cy + h + 14 * s;
  };

  const drawSidebarContent = () => {
    const rx = layout === "sidebar" ? 0 : widthPx - sideW;
    const sPad = 32 * s;
    const sMax = sideW - sPad * 2;
    let sy = 50 * s;

    if (photoImg || showPlaceholder) {
      const pd = getPhotoDims(Math.min(182 * s, sMax - 24 * s));
      drawPhoto(rx + (sideW - pd.w) / 2, sy, pd.w, pd.h, cv.personal.photoShape === "circle", "rgba(255,255,255,0.95)", {
        doubleRing: true,
        outerRingColor: "rgba(255,255,255,0.32)",
      });
      sy += pd.h + 28 * s;
    }

    const sideHeading = (title: string) => {
      if (sy > bottomLimit - 60 * s) return false;
      ctx.font = `700 ${basePt * 0.88}px ${fontStack}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(title.toUpperCase(), rx + sPad, sy);
      ctx.fillStyle = "rgba(255,255,255,0.38)";
      ctx.fillRect(rx + sPad, sy + basePt * 1.26, sMax, 1.6 * s);
      sy += basePt * 1.82;
      return true;
    };

    if (contactItems.length > 0 && sideHeading("Contact")) {
      ctx.font = `400 ${basePt * 0.8}px ${fontStack}`;
      ctx.fillStyle = "rgba(255,255,255,0.94)";
      for (const it of contactItems) {
        if (sy > bottomLimit - 40 * s) break;
        drawMiniIcon(ctx, it.icon, rx + sPad, sy + basePt * 0.56, 17 * s, "rgba(255,255,255,0.9)");
        const lines = wrapLines(ctx, it.text, sMax - 26 * s);
        for (const ln of lines.slice(0, 2)) {
          ctx.fillText(ln, rx + sPad + 26 * s, sy);
          sy += basePt * 1.18;
        }
        sy += 5 * s;
      }
      sy += 12 * s;
    }

    if (personalItems.length > 0 && sideHeading("Personal Details")) {
      ctx.font = `400 ${basePt * 0.79}px ${fontStack}`;
      for (const p of personalItems) {
        if (sy > bottomLimit - 36 * s) break;
        ctx.fillStyle = "rgba(255,255,255,0.72)";
        ctx.fillText(`${p.label}: `, rx + sPad, sy);
        const lw = ctx.measureText(`${p.label}: `).width;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(p.value, rx + sPad + lw, sy, sMax - lw);
        sy += basePt * 1.28;
      }
      sy += 14 * s;
    }

    const sidePillsOrList = (title: string, items: string[], asPills = false) => {
      const valid = items.filter(Boolean);
      if (valid.length === 0 || !sideHeading(title)) return;
      if (asPills) {
        let cx = rx + sPad;
        const ph = basePt * 1.38;
        ctx.font = `600 ${basePt * 0.74}px ${fontStack}`;
        for (const item of valid) {
          const pw = Math.min(sMax, ctx.measureText(item).width + 18 * s);
          if (cx + pw > rx + sPad + sMax && cx > rx + sPad) {
            cx = rx + sPad;
            sy += ph + 6 * s;
          }
          if (sy + ph > bottomLimit - 24 * s) break;
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          ctx.beginPath();
          ctx.roundRect(cx, sy, pw, ph, ph / 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(item, cx + 9 * s, sy + ph / 2, pw - 18 * s);
          cx += pw + 6 * s;
        }
        ctx.textBaseline = "top";
        sy += ph + 16 * s;
      } else {
        ctx.font = `400 ${basePt * 0.79}px ${fontStack}`;
        ctx.fillStyle = "rgba(255,255,255,0.94)";
        for (const it of valid) {
          if (sy > bottomLimit - 30 * s) break;
          for (const ln of wrapLines(ctx, `•  ${it}`, sMax).slice(0, 2)) {
            ctx.fillText(ln, rx + sPad, sy);
            sy += basePt * 1.18;
          }
          sy += 2 * s;
        }
        sy += 12 * s;
      }
    };

    sidePillsOrList("Technical Skills", cv.technicalSkills, true);
    sidePillsOrList("Soft Skills", cv.softSkills, false);
    sidePillsOrList("Languages", cv.languages, false);
    sidePillsOrList("Certifications", cv.certifications, false);
    sidePillsOrList("Awards", cv.awards, false);
  };

  // Start Page 1
  createNewPage(false);

  // Header drawing per layout
  if (isSidebarLayout) {
    drawSidebarContent();
    mainY = 58 * s;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `800 ${basePt * 2.15}px ${fontStack}`;
    ctx.fillStyle = "#0f172a";
    for (const ln of wrapLines(ctx, cv.personal.fullName || "Curriculum Vitae", mainW)) {
      ctx.fillText(ln, mainX, mainY);
      mainY += basePt * 2.38;
    }
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.14}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(cv.personal.title, mainX, mainY + 2 * s, mainW);
      mainY += basePt * 1.75;
    }
    ctx.fillStyle = accent;
    ctx.fillRect(mainX, mainY + 4 * s, 88 * s, 4 * s);
    mainY += 28 * s;
  } else if (layout === "curved-photo") {
    // Dramatic sweeping Bezier wave header + overlapping double-halo circular portrait
    const waveH = 266 * s;
    const grad = ctx.createLinearGradient(0, 0, widthPx, waveH);
    grad.addColorStop(0, accentDark);
    grad.addColorStop(1, accent);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(widthPx, 0);
    ctx.lineTo(widthPx, waveH - 78 * s);
    ctx.bezierCurveTo(widthPx * 0.72, waveH + 14 * s, widthPx * 0.36, waveH - 122 * s, 0, waveH - 22 * s);
    ctx.closePath();
    ctx.fill();

    // Soft translucent secondary wave accent
    ctx.fillStyle = hexWithAlpha(accent, 0.14);
    ctx.beginPath();
    ctx.moveTo(0, waveH - 22 * s);
    ctx.bezierCurveTo(widthPx * 0.36, waveH - 122 * s, widthPx * 0.72, waveH + 14 * s, widthPx, waveH - 78 * s);
    ctx.lineTo(widthPx, waveH - 52 * s);
    ctx.bezierCurveTo(widthPx * 0.72, waveH + 34 * s, widthPx * 0.36, waveH - 96 * s, 0, waveH - 2 * s);
    ctx.closePath();
    ctx.fill();

    const pSize = Math.max(182 * s, Math.min(220 * s, (cv.personal.photoWidthMm || 28) * 6.8 * s));
    const px = pagePadX + 10 * s;
    const py = 54 * s;
    drawPhoto(px, py, pSize, pSize, true, "#ffffff", {
      shape: "circle",
      shadow: true,
      doubleRing: true,
      outerRingColor: hexWithAlpha(accent, 0.38),
    });

    const tx = px + pSize + 44 * s;
    const tw = widthPx - tx - pagePadX;
    let ty = 48 * s;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `800 ${basePt * 2.2}px ${fontStack}`;
    ctx.fillStyle = "#ffffff";
    for (const ln of wrapLines(ctx, cv.personal.fullName || "Curriculum Vitae", tw).slice(0, 2)) {
      ctx.fillText(ln, tx, ty);
      ty += basePt * 2.4;
    }
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.12}px ${fontStack}`;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillText(cv.personal.title, tx, ty + 2 * s, tw);
    }

    // Contact strip cleanly below the right curve edge
    let cy = Math.max(py + pSize + 18 * s, waveH - 36 * s);
    const colW = (widthPx - pagePadX * 2) / 3 - 8 * s;
    ctx.font = `500 ${basePt * 0.78}px ${fontStack}`;
    ctx.fillStyle = "#334155";
    contactItems.slice(0, 6).forEach((it, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const ix = pagePadX + col * (colW + 12 * s);
      const iy = cy + row * (basePt * 1.32);
      drawMiniIcon(ctx, it.icon, ix, iy + basePt * 0.48, 16 * s, accent);
      ctx.fillText(it.text, ix + 22 * s, iy, colW - 24 * s);
    });
    cy += Math.ceil(Math.min(6, contactItems.length) / 3) * (basePt * 1.32) + 12 * s;
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(mainX, cy, mainW, 1.5 * s);
    mainY = cy + 20 * s;
  } else if (layout === "arch-photo") {
    // Editorial arch-topped portrait studio card + bold magazine typography
    const hdrH = 296 * s;
    ctx.fillStyle = accentSoft;
    ctx.fillRect(0, 0, widthPx, hdrH);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, widthPx, 10 * s);
    ctx.fillStyle = hexWithAlpha(accent, 0.25);
    ctx.fillRect(0, hdrH - 2 * s, widthPx, 2 * s);

    // Tall arch portrait cutout on left with delicate outer arch frame
    const aw = 204 * s;
    const ah = 240 * s;
    const ax = pagePadX;
    const ay = 36 * s;
    ctx.save();
    ctx.strokeStyle = hexWithAlpha(accent, 0.45);
    ctx.lineWidth = 2.2 * s;
    traceFramePath(ax - 9 * s, ay - 9 * s, aw + 18 * s, ah + 9 * s, "arch");
    ctx.stroke();
    ctx.restore();
    drawPhoto(ax, ay, aw, ah, false, "#ffffff", { shape: "arch", shadow: true });

    // Right typographic header block
    const tx = ax + aw + 52 * s;
    const tw = widthPx - tx - pagePadX;
    let ty = 48 * s;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    if (cv.personal.title) {
      const badgeText = cv.personal.title.toUpperCase();
      ctx.font = `700 ${basePt * 0.78}px ${fontStack}`;
      const bw = Math.min(tw, ctx.measureText(badgeText).width + 26 * s);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(tx, ty, bw, basePt * 1.48, basePt * 0.74);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, tx + 13 * s, ty + basePt * 0.74, bw - 26 * s);
      ctx.textBaseline = "top";
      ty += basePt * 2.1;
    }

    ctx.font = `800 ${basePt * 2.45}px ${fontStack}`;
    ctx.fillStyle = "#0f172a";
    for (const ln of wrapLines(ctx, cv.personal.fullName || "Curriculum Vitae", tw).slice(0, 2)) {
      ctx.fillText(ln, tx, ty);
      ty += basePt * 2.65;
    }
    ctx.fillStyle = accent;
    ctx.fillRect(tx, ty + 4 * s, 72 * s, 4 * s);
    ty += 26 * s;

    ctx.font = `500 ${basePt * 0.8}px ${fontStack}`;
    ctx.fillStyle = "#334155";
    const cColW = tw / 2 - 8 * s;
    contactItems.slice(0, 6).forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = tx + col * (cColW + 14 * s);
      const iy = ty + row * (basePt * 1.32);
      drawMiniIcon(ctx, it.icon, ix, iy + basePt * 0.48, 16 * s, accent);
      ctx.fillText(it.text, ix + 22 * s, iy, cColW - 24 * s);
    });
    mainY = hdrH + 28 * s;
  } else if (layout === "editorial-photo") {
    // Magazine full-bleed left portrait panel + bold dark right executive header
    const hdrH = 294 * s;
    const panelW = widthPx * 0.34;
    ctx.fillStyle = accentDark;
    ctx.fillRect(panelW, 0, widthPx - panelW, hdrH);
    ctx.fillStyle = accent;
    ctx.fillRect(panelW, 0, 12 * s, hdrH);
    ctx.fillStyle = accent;
    ctx.fillRect(0, hdrH, widthPx, 5 * s);

    drawPhoto(0, 0, panelW, hdrH, false, "transparent", { shape: "fullbleed", shadow: false });

    // Subtle right gradient edge on portrait panel for seamless magazine transition
    if (photoImg) {
      const fade = ctx.createLinearGradient(panelW - 40 * s, 0, panelW, 0);
      fade.addColorStop(0, "rgba(15,23,42,0)");
      fade.addColorStop(1, "rgba(15,23,42,0.32)");
      ctx.fillStyle = fade;
      ctx.fillRect(panelW - 40 * s, 0, 40 * s, hdrH);
    }

    const tx = panelW + 52 * s;
    const tw = widthPx - tx - pagePadX;
    let ty = 46 * s;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `700 ${basePt * 2.25}px ${fontStack}`;
    ctx.fillStyle = "#ffffff";
    for (const ln of wrapLines(ctx, (cv.personal.fullName || "Curriculum Vitae").toUpperCase(), tw).slice(0, 2)) {
      ctx.fillText(ln, tx, ty);
      ty += basePt * 2.48;
    }
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.05}px ${fontStack}`;
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.fillText(cv.personal.title, tx, ty + 2 * s, tw);
      ty += basePt * 1.85;
    }
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(tx, ty, tw, 1.5 * s);
    ty += 22 * s;

    ctx.font = `400 ${basePt * 0.8}px ${fontStack}`;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    const cColW = tw / 2 - 8 * s;
    contactItems.slice(0, 6).forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = tx + col * (cColW + 14 * s);
      const iy = ty + row * (basePt * 1.38);
      drawMiniIcon(ctx, it.icon, ix, iy + basePt * 0.48, 16 * s, "rgba(255,255,255,0.85)");
      ctx.fillText(it.text, ix + 22 * s, iy, cColW - 24 * s);
    });
    mainY = hdrH + 30 * s;
  } else if (layout === "card-photo") {
    // Rich gradient banner + elevated floating white profile card with squircle portrait
    const bannerH = 175 * s;
    const grad = ctx.createLinearGradient(0, 0, widthPx, bannerH);
    grad.addColorStop(0, accentDark);
    grad.addColorStop(0.6, accent);
    grad.addColorStop(1, accentDark);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, widthPx, bannerH);

    // Subtle geometric accent dot matrix inside banner
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    for (let dx = 40 * s; dx < widthPx; dx += 44 * s) {
      for (let dy = 26 * s; dy < bannerH; dy += 38 * s) {
        ctx.beginPath();
        ctx.arc(dx, dy, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const cardX = pagePadX;
    const cardY = 58 * s;
    const cardW = widthPx - pagePadX * 2;
    const cardH = 228 * s;
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
    ctx.shadowBlur = 32 * s;
    ctx.shadowOffsetY = 12 * s;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 20 * s);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 20 * s);
    ctx.stroke();

    const pSize = 174 * s;
    drawPhoto(cardX + 28 * s, cardY + (cardH - pSize) / 2, pSize, pSize, cv.personal.photoShape === "circle", "#ffffff", {
      shape: cv.personal.photoShape === "circle" ? "circle" : "squircle",
      shadow: true,
      doubleRing: true,
      outerRingColor: hexWithAlpha(accent, 0.4),
    });

    const tx = cardX + 28 * s + pSize + 36 * s;
    const tw = cardX + cardW - tx - 28 * s;
    let ty = cardY + 34 * s;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `800 ${basePt * 2.1}px ${fontStack}`;
    ctx.fillStyle = "#0f172a";
    ctx.fillText(cv.personal.fullName || "Curriculum Vitae", tx, ty, tw);
    ty += basePt * 2.45;
    if (cv.personal.title) {
      ctx.font = `700 ${basePt * 1.05}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(cv.personal.title, tx, ty, tw);
      ty += basePt * 1.72;
    }
    ctx.fillStyle = hexWithAlpha(accent, 0.16);
    ctx.fillRect(tx, ty, tw, 1.5 * s);
    ty += 16 * s;

    ctx.font = `500 ${basePt * 0.79}px ${fontStack}`;
    ctx.fillStyle = "#334155";
    const cColW = tw / 2 - 8 * s;
    contactItems.slice(0, 6).forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = tx + col * (cColW + 12 * s);
      const iy = ty + row * (basePt * 1.28);
      drawMiniIcon(ctx, it.icon, ix, iy + basePt * 0.48, 16 * s, accent);
      ctx.fillText(it.text, ix + 22 * s, iy, cColW - 24 * s);
    });
    mainY = cardY + cardH + 30 * s;
  } else if (layout === "offset-photo") {
    // Crisp white agency header with geometric solid matte backing rectangle behind photo
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, widthPx, 10 * s);

    const pw = 186 * s;
    const ph = 216 * s;
    const px = widthPx - pagePadX - pw - 16 * s;
    const py = 46 * s;

    // Solid offset matte layer shifted down-right
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(px + 16 * s, py + 16 * s, pw, ph, 12 * s);
    ctx.fill();
    ctx.fillStyle = hexWithAlpha(accent, 0.16);
    ctx.beginPath();
    ctx.roundRect(px - 12 * s, py - 12 * s, pw * 0.55, ph * 0.42, 8 * s);
    ctx.fill();

    drawPhoto(px, py, pw, ph, false, "#ffffff", { shape: "square", shadow: true });

    const tw = px - pagePadX - 40 * s;
    let ty = 56 * s;
    ctx.fillStyle = accent;
    ctx.fillRect(pagePadX, ty + 4 * s, 8 * s, 108 * s);
    const tx = pagePadX + 26 * s;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `800 ${basePt * 2.25}px ${fontStack}`;
    ctx.fillStyle = "#0f172a";
    for (const ln of wrapLines(ctx, cv.personal.fullName || "Curriculum Vitae", tw - 26 * s).slice(0, 2)) {
      ctx.fillText(ln, tx, ty);
      ty += basePt * 2.45;
    }
    if (cv.personal.title) {
      ctx.font = `700 ${basePt * 1.05}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(cv.personal.title.toUpperCase(), tx, ty + 4 * s, tw - 26 * s);
    }

    const cy = Math.max(ty + basePt * 2.2, 184 * s);
    ctx.font = `500 ${basePt * 0.8}px ${fontStack}`;
    ctx.fillStyle = "#334155";
    const cColW = tw / 2 - 8 * s;
    contactItems.slice(0, 6).forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = pagePadX + col * (cColW + 12 * s);
      const iy = cy + row * (basePt * 1.32);
      drawMiniIcon(ctx, it.icon, ix, iy + basePt * 0.48, 16 * s, accent);
      ctx.fillText(it.text, ix + 22 * s, iy, cColW - 24 * s);
    });
    mainY = Math.max(py + ph + 34 * s, cy + 88 * s);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(mainX, mainY - 12 * s, mainW, 1.5 * s);
    mainY += 12 * s;
  } else if (layout === "top-bar") {
    const barH = 228 * s;
    const grad = ctx.createLinearGradient(0, 0, widthPx, barH);
    grad.addColorStop(0, accentDark);
    grad.addColorStop(1, accent);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, widthPx, barH);

    // Decorative diagonal accent stripe
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.moveTo(widthPx * 0.65, 0);
    ctx.lineTo(widthPx, 0);
    ctx.lineTo(widthPx, barH);
    ctx.lineTo(widthPx * 0.52, barH);
    ctx.closePath();
    ctx.fill();

    const pd = getPhotoDims(156 * s);
    const textMax = photoImg ? widthPx - pagePadX * 2 - pd.w - 30 * s : widthPx - pagePadX * 2;
    let ty = 44 * s;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `800 ${basePt * 2.15}px ${fontStack}`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(cv.personal.fullName || "Curriculum Vitae", pagePadX, ty, textMax);
    ty += basePt * 2.52;
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.12}px ${fontStack}`;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillText(cv.personal.title, pagePadX, ty, textMax);
      ty += basePt * 1.72;
    }

    // Two-column compact contact items with crisp mini icons
    ctx.font = `400 ${basePt * 0.8}px ${fontStack}`;
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    const cColW = textMax / 2 - 12 * s;
    contactItems.slice(0, 6).forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = pagePadX + col * (cColW + 20 * s);
      const cy = ty + row * (basePt * 1.28);
      drawMiniIcon(ctx, it.icon, cx, cy + basePt * 0.5, 16 * s, "rgba(255,255,255,0.88)");
      ctx.fillText(it.text, cx + 22 * s, cy, cColW - 24 * s);
    });

    if (photoImg || showPlaceholder) {
      drawPhoto(widthPx - pagePadX - pd.w, (barH - pd.h) / 2, pd.w, pd.h, cv.personal.photoShape === "circle", "#ffffff", {
        doubleRing: true,
        outerRingColor: "rgba(255,255,255,0.35)",
      });
    }
    mainY = barH + 34 * s;
  } else if (layout === "split-header") {
    const hdrH = 212 * s;
    const leftBlockW = photoImg || showPlaceholder ? 265 * s : 26 * s;
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, leftBlockW, hdrH);
    ctx.fillStyle = accentSoft;
    ctx.fillRect(leftBlockW, 0, widthPx - leftBlockW, hdrH);
    ctx.fillStyle = accent;
    ctx.fillRect(0, hdrH - 5 * s, widthPx, 5 * s);

    if (photoImg || showPlaceholder) {
      const pd = getPhotoDims(156 * s);
      drawPhoto((leftBlockW - pd.w) / 2, (hdrH - pd.h) / 2, pd.w, pd.h, cv.personal.photoShape === "circle", "#ffffff", {
        doubleRing: true,
        outerRingColor: "rgba(255,255,255,0.35)",
      });
    }

    const tx = leftBlockW + 42 * s;
    const tw = widthPx - tx - pagePadX;
    let ty = 38 * s;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `800 ${basePt * 2.15}px ${fontStack}`;
    ctx.fillStyle = "#0f172a";
    ctx.fillText(cv.personal.fullName || "Curriculum Vitae", tx, ty, tw);
    ty += basePt * 2.52;
    if (cv.personal.title) {
      ctx.font = `700 ${basePt * 1.1}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.fillText(cv.personal.title.toUpperCase(), tx, ty, tw);
      ty += basePt * 1.72;
    }

    ctx.font = `500 ${basePt * 0.79}px ${fontStack}`;
    ctx.fillStyle = "#334155";
    const cColW = tw / 2 - 10 * s;
    contactItems.slice(0, 6).forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = tx + col * (cColW + 18 * s);
      const cy = ty + row * (basePt * 1.28);
      drawMiniIcon(ctx, it.icon, cx, cy + basePt * 0.5, 16 * s, accent);
      ctx.fillText(it.text, cx + 22 * s, cy, cColW - 24 * s);
    });
    mainY = hdrH + 34 * s;
  } else if (layout === "executive") {
    // Double accent top rule & centered formal header
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, widthPx, 14 * s);
    ctx.fillStyle = hexWithAlpha(accent, 0.3);
    ctx.fillRect(0, 18 * s, widthPx, 3 * s);

    mainY = 48 * s;
    if (photoImg) {
      const pd = getPhotoDims(116 * s);
      drawPhoto((widthPx - pd.w) / 2, mainY, pd.w, pd.h, cv.personal.photoShape === "circle", accent);
      mainY += pd.h + 16 * s;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `700 ${basePt * 2.25}px ${fontStack}`;
    ctx.fillStyle = accent;
    ctx.fillText((cv.personal.fullName || "Curriculum Vitae").toUpperCase(), widthPx / 2, mainY, mainW);
    mainY += basePt * 2.6;
    if (cv.personal.title) {
      ctx.font = `500 ${basePt * 1.12}px ${fontStack}`;
      ctx.fillStyle = "#334155";
      ctx.fillText(cv.personal.title, widthPx / 2, mainY, mainW);
      mainY += basePt * 1.65;
    }
    const lineParts = contactItems.slice(0, 5).map((c) => c.text).join("   |   ");
    ctx.font = `400 ${basePt * 0.8}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    for (const ln of wrapLines(ctx, lineParts, mainW).slice(0, 2)) {
      ctx.fillText(ln, widthPx / 2, mainY);
      mainY += basePt * 1.24;
    }
    ctx.fillStyle = accent;
    ctx.fillRect(mainX, mainY + 10 * s, mainW, 2.5 * s);
    ctx.fillStyle = hexWithAlpha(accent, 0.3);
    ctx.fillRect(mainX, mainY + 15 * s, mainW, 1.2 * s);
    mainY += 36 * s;
    ctx.textAlign = "left";
  } else if (layout === "minimal-ats") {
    const pd = photoImg ? getPhotoDims(104 * s) : { w: 0, h: 0 };
    const textMax = photoImg ? mainW - pd.w - 24 * s : mainW;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `700 ${basePt * 2.1}px ${fontStack}`;
    ctx.fillStyle = "#0f172a";
    ctx.fillText(cv.personal.fullName || "Curriculum Vitae", mainX, mainY, textMax);
    mainY += basePt * 2.4;
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.06}px ${fontStack}`;
      ctx.fillStyle = "#334155";
      ctx.fillText(cv.personal.title, mainX, mainY, textMax);
      mainY += basePt * 1.55;
    }
    const atsLine = contactItems.map((c) => c.text).join("  •  ");
    ctx.font = `400 ${basePt * 0.8}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    for (const ln of wrapLines(ctx, atsLine, textMax)) {
      ctx.fillText(ln, mainX, mainY);
      mainY += basePt * 1.2;
    }
    if (photoImg) {
      drawPhoto(widthPx - pagePadX - pd.w, 54 * s, pd.w, pd.h, cv.personal.photoShape === "circle", "#cbd5e1");
      mainY = Math.max(mainY, 54 * s + pd.h + 12 * s);
    }
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(mainX, mainY + 8 * s, mainW, 2 * s);
    mainY += 28 * s;
  } else {
    // Classic Sri Lankan Formal
    const pd = getPhotoDims(140 * s);
    const textMax = photoImg ? mainW - pd.w - 28 * s : mainW;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `800 ${basePt * 2.2}px ${fontStack}`;
    ctx.fillStyle = accent;
    ctx.fillText(cv.personal.fullName || "Curriculum Vitae", mainX, mainY, textMax);
    mainY += basePt * 2.52;
    if (cv.personal.title) {
      ctx.font = `600 ${basePt * 1.12}px ${fontStack}`;
      ctx.fillStyle = "#334155";
      ctx.fillText(cv.personal.title, mainX, mainY, textMax);
      mainY += basePt * 1.68;
    }
    ctx.font = `400 ${basePt * 0.82}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    const cColW = textMax / 2 - 8 * s;
    contactItems.slice(0, 6).forEach((it, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = mainX + col * (cColW + 14 * s);
      const cy = mainY + row * (basePt * 1.3);
      drawMiniIcon(ctx, it.icon, cx, cy + basePt * 0.5, 16 * s, accent);
      ctx.fillText(it.text, cx + 22 * s, cy, cColW - 24 * s);
    });
    mainY += Math.ceil(Math.min(6, contactItems.length) / 2) * (basePt * 1.3) + 6 * s;
    if (photoImg || showPlaceholder) {
      drawPhoto(widthPx - pagePadX - pd.w, 52 * s, pd.w, pd.h, cv.personal.photoShape === "circle", accent);
      mainY = Math.max(mainY, 52 * s + pd.h + 12 * s);
    }
    ctx.fillStyle = accent;
    ctx.fillRect(mainX, mainY + 6 * s, mainW, 4 * s);
    mainY += 28 * s;
  }

  // Personal Info Strip (for non-sidebar layouts where personal details exist)
  if (!isSidebarLayout && personalItems.length > 0) {
    ensureSpace(basePt * 3.8);
    ctx.save();
    const stripH = Math.ceil(personalItems.length / 3) * (basePt * 1.45) + 18 * s;
    if (layout !== "minimal-ats") {
      ctx.fillStyle = accentSoft;
      ctx.beginPath();
      ctx.roundRect(mainX, mainY, mainW, stripH, 8 * s);
      ctx.fill();
      ctx.strokeStyle = hexWithAlpha(accent, 0.22);
      ctx.lineWidth = 1.2 * s;
      ctx.stroke();
    }
    const pColW = (mainW - 28 * s) / 3;
    personalItems.forEach((p, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const px = mainX + 14 * s + col * pColW;
      const py = mainY + 10 * s + row * (basePt * 1.45);
      ctx.font = `700 ${basePt * 0.78}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      const lbl = `${p.label}: `;
      ctx.fillText(lbl, px, py);
      const lw = ctx.measureText(lbl).width;
      ctx.font = `500 ${basePt * 0.78}px ${fontStack}`;
      ctx.fillStyle = "#1e293b";
      ctx.fillText(p.value, px + lw, py, pColW - lw - 10 * s);
    });
    ctx.restore();
    mainY += stripH + 22 * s;
  }

  // Profile Summary
  if (cv.personal.summary?.trim()) {
    ctx.font = `400 ${basePt * 0.91}px ${fontStack}`;
    const sumLines = wrapLines(ctx, cv.personal.summary, mainW);
    ensureSpace(basePt * 2.5 + sumLines.length * basePt * 1.38);
    mainY = drawSectionHeading("Profile Summary", mainX, mainY, mainW);
    ctx.font = `400 ${basePt * 0.91}px ${fontStack}`;
    ctx.fillStyle = "#1e293b";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    for (const ln of sumLines) {
      ensureSpace(basePt * 1.45);
      ctx.fillText(ln, mainX, mainY);
      mainY += basePt * 1.38;
    }
    mainY += 16 * s;
  }

  // Work Experience
  if (cv.experience.length > 0) {
    ensureSpace(basePt * 6.5);
    mainY = drawSectionHeading("Work Experience", mainX, mainY, mainW);
    for (const exp of cv.experience) {
      ctx.font = `400 ${basePt * 0.84}px ${fontStack}`;
      const descLines = exp.description ? wrapLines(ctx, exp.description, mainW - 14 * s) : [];
      ensureSpace(basePt * 3.8 + Math.min(descLines.length, 6) * basePt * 1.24);

      if (layout !== "minimal-ats") {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(mainX + 5 * s, mainY + basePt * 0.56, 4.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      const ix = layout === "minimal-ats" ? mainX : mainX + 16 * s;
      const iw = layout === "minimal-ats" ? mainW : mainW - 16 * s;

      ctx.font = `700 ${basePt * 0.96}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(exp.role || "Role", ix, mainY, iw * 0.72);
      ctx.font = `600 ${basePt * 0.82}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.textAlign = "right";
      ctx.fillText(exp.period || "", ix + iw, mainY + 2 * s);
      mainY += basePt * 1.3;

      ctx.textAlign = "left";
      ctx.font = `600 ${basePt * 0.86}px ${fontStack}`;
      ctx.fillStyle = "#475569";
      ctx.fillText(exp.company || "", ix, mainY, iw);
      mainY += basePt * 1.3;

      if (descLines.length > 0) {
        ctx.font = `400 ${basePt * 0.84}px ${fontStack}`;
        ctx.fillStyle = "#334155";
        for (const ln of descLines) {
          ensureSpace(basePt * 1.3);
          ctx.fillText(ln, ix, mainY);
          mainY += basePt * 1.25;
        }
      }
      mainY += 12 * s;
    }
    mainY += 6 * s;
  }

  // Higher Education
  if (cv.education.length > 0) {
    ensureSpace(basePt * 5.8);
    mainY = drawSectionHeading("Education & Qualifications", mainX, mainY, mainW);
    for (const edu of cv.education) {
      ensureSpace(basePt * 3.8);
      ctx.font = `700 ${basePt * 0.94}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(edu.qualification || "Qualification", mainX, mainY, mainW * 0.72);
      ctx.font = `600 ${basePt * 0.82}px ${fontStack}`;
      ctx.fillStyle = accent;
      ctx.textAlign = "right";
      ctx.fillText(edu.period || "", mainX + mainW, mainY + 2 * s);
      mainY += basePt * 1.28;
      ctx.textAlign = "left";
      ctx.font = `500 ${basePt * 0.85}px ${fontStack}`;
      ctx.fillStyle = "#475569";
      const subLine = `${edu.institute || ""}${edu.details ? ` — ${edu.details}` : ""}`;
      for (const ln of wrapLines(ctx, subLine, mainW)) {
        ctx.fillText(ln, mainX, mainY);
        mainY += basePt * 1.22;
      }
      mainY += 10 * s;
    }
    mainY += 6 * s;
  }

  // Sri Lankan Exam Result Table helper
  const drawResultsTable = (
    heading: string,
    sub: string,
    rows: { subject: string; grade: string }[]
  ) => {
    const valid = rows.filter((r) => r.subject?.trim() || r.grade?.trim());
    if (valid.length === 0) return;
    const totalRows = Math.ceil(valid.length / 2);
    const rowH = basePt * 1.46;
    const estH = basePt * 3.8 + totalRows * (rowH + 5 * s);
    ensureSpace(Math.min(estH, basePt * 9));
    mainY = drawSectionHeading(heading, mainX, mainY, mainW);
    if (sub.trim()) {
      ctx.font = `600 ${basePt * 0.82}px ${fontStack}`;
      ctx.fillStyle = "#475569";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(sub, mainX, mainY);
      mainY += basePt * 1.38;
    }
    const colW = mainW / 2 - 7 * s;
    for (let i = 0; i < valid.length; i += 2) {
      ensureSpace(rowH + 8 * s);
      for (let col = 0; col < 2; col++) {
        const item = valid[i + col];
        if (!item) continue;
        const rx = mainX + col * (colW + 14 * s);
        ctx.fillStyle = layout === "minimal-ats" ? "#ffffff" : "#f8fafc";
        ctx.fillRect(rx, mainY, colW, rowH);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1.1 * s;
        ctx.strokeRect(rx, mainY, colW, rowH);

        ctx.font = `500 ${basePt * 0.82}px ${fontStack}`;
        ctx.fillStyle = "#1e293b";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(item.subject, rx + 9 * s, mainY + rowH / 2, colW - 58 * s);

        ctx.font = `700 ${basePt * 0.85}px ${fontStack}`;
        ctx.fillStyle = accent;
        ctx.textAlign = "right";
        ctx.fillText(item.grade, rx + colW - 10 * s, mainY + rowH / 2);
      }
      mainY += rowH + 5 * s;
    }
    mainY += 14 * s;
  };

  drawResultsTable(
    "G.C.E. Advanced Level (A/L)",
    [
      cv.alExam.year ? `Year: ${cv.alExam.year}` : "",
      cv.alExam.indexNo ? `Index: ${cv.alExam.indexNo}` : "",
      cv.alExam.stream || "",
    ]
      .filter(Boolean)
      .join("   |   "),
    cv.alExam.results
  );

  drawResultsTable(
    "G.C.E. Ordinary Level (O/L)",
    [
      cv.olExam.year ? `Year: ${cv.olExam.year}` : "",
      cv.olExam.indexNo ? `Index: ${cv.olExam.indexNo}` : "",
    ]
      .filter(Boolean)
      .join("   |   "),
    cv.olExam.results
  );

  // Projects
  if (cv.projects.length > 0) {
    ensureSpace(basePt * 5.2);
    mainY = drawSectionHeading("Key Projects", mainX, mainY, mainW);
    for (const p of cv.projects) {
      ctx.font = `400 ${basePt * 0.83}px ${fontStack}`;
      const pLines = p.description ? wrapLines(ctx, p.description, mainW) : [];
      ensureSpace(basePt * 2.8 + pLines.length * basePt * 1.2);
      ctx.font = `700 ${basePt * 0.91}px ${fontStack}`;
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`${p.name}${p.stack ? `  ·  ${p.stack}` : ""}`, mainX, mainY, mainW);
      mainY += basePt * 1.24;
      if (pLines.length > 0) {
        ctx.font = `400 ${basePt * 0.83}px ${fontStack}`;
        ctx.fillStyle = "#334155";
        for (const ln of pLines) {
          ensureSpace(basePt * 1.24);
          ctx.fillText(ln, mainX, mainY);
          mainY += basePt * 1.2;
        }
      }
      mainY += 10 * s;
    }
    mainY += 4 * s;
  }

  // Skills, Languages, Certifications, Awards (for non-sidebar layouts)
  if (!isSidebarLayout) {
    const techSkills = cv.technicalSkills.filter(Boolean);
    const softSkills = cv.softSkills.filter(Boolean);
    if (techSkills.length > 0) {
      ensureSpace(basePt * 4.5);
      mainY = drawSectionHeading("Technical Skills", mainX, mainY, mainW);
      mainY = drawPills(
        techSkills,
        mainX,
        mainY,
        mainW,
        layout === "minimal-ats" ? "#f1f5f9" : accentSoft,
        layout === "minimal-ats" ? "#0f172a" : accent,
        layout === "minimal-ats" ? "#cbd5e1" : hexWithAlpha(accent, 0.28)
      );
    }
    if (softSkills.length > 0) {
      ensureSpace(basePt * 4.2);
      mainY = drawSectionHeading("Soft Skills & Competencies", mainX, mainY, mainW);
      mainY = drawPills(softSkills, mainX, mainY, mainW, "#f8fafc", "#334155", "#cbd5e1");
    }
    if (cv.languages.filter(Boolean).length > 0) {
      ensureSpace(basePt * 3.8);
      mainY = drawSectionHeading("Languages", mainX, mainY, mainW);
      mainY = drawPills(cv.languages.filter(Boolean), mainX, mainY, mainW, "#f1f5f9", "#1e293b");
    }
    const drawBulletSection = (title: string, items: string[]) => {
      const valid = items.filter(Boolean);
      if (valid.length === 0) return;
      ensureSpace(basePt * 4);
      mainY = drawSectionHeading(title, mainX, mainY, mainW);
      ctx.font = `400 ${basePt * 0.85}px ${fontStack}`;
      ctx.fillStyle = "#1e293b";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      for (const it of valid) {
        ensureSpace(basePt * 1.4);
        for (const ln of wrapLines(ctx, `•  ${it}`, mainW)) {
          ctx.fillText(ln, mainX, mainY);
          mainY += basePt * 1.24;
        }
        mainY += 3 * s;
      }
      mainY += 12 * s;
    };
    drawBulletSection("Certifications & Training", cv.certifications);
    drawBulletSection("Awards & Achievements", cv.awards);
  }

  // Non-Related Referees
  const validRefs = cv.references.filter((r) => r.name?.trim());
  if (validRefs.length > 0) {
    ensureSpace(basePt * 7.2);
    mainY = drawSectionHeading("Non-Related Referees", mainX, mainY, mainW);
    const refColW = mainW / 2 - 12 * s;
    for (let i = 0; i < validRefs.length; i += 2) {
      ensureSpace(basePt * 5.2);
      let rowBottom = mainY;
      for (let col = 0; col < 2; col++) {
        const ref = validRefs[i + col];
        if (!ref) continue;
        const rx = mainX + col * (refColW + 24 * s);
        let ry = mainY;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.font = `700 ${basePt * 0.9}px ${fontStack}`;
        ctx.fillStyle = "#0f172a";
        ctx.fillText(ref.name, rx, ry, refColW);
        ry += basePt * 1.26;
        ctx.font = `400 ${basePt * 0.82}px ${fontStack}`;
        ctx.fillStyle = "#475569";
        for (const ln of wrapLines(ctx, ref.role || "", refColW)) {
          ctx.fillText(ln, rx, ry);
          ry += basePt * 1.18;
        }
        if (ref.contact) {
          ctx.font = `600 ${basePt * 0.82}px ${fontStack}`;
          ctx.fillStyle = accent;
          ctx.fillText(ref.contact, rx, ry + 2 * s, refColW);
          ry += basePt * 1.3;
        }
        rowBottom = Math.max(rowBottom, ry);
      }
      mainY = rowBottom + 14 * s;
    }
  }

  // Declaration + Signature (pinned nicely at bottom of final page if space allows, else flows onto new page)
  if (cv.declaration.text?.trim()) {
    const decBlockH = 128 * s;
    ensureSpace(decBlockH + 8 * s);
    const decY = Math.max(mainY + 14 * s, bottomLimit - decBlockH);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(mainX, decY);
    ctx.lineTo(mainX + mainW, decY);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `italic ${basePt * 0.8}px ${fontStack}`;
    ctx.fillStyle = "#475569";
    let dy = decY + 12 * s;
    for (const ln of wrapLines(ctx, cv.declaration.text, mainW).slice(0, 2)) {
      ctx.fillText(ln, mainX, dy);
      dy += basePt * 1.18;
    }

    const rowY = dy + 32 * s;
    ctx.font = `600 ${basePt * 0.82}px ${fontStack}`;
    ctx.fillStyle = "#1e293b";
    ctx.fillText(
      `Date: ${cv.declaration.date || "______________"}     Place: ${cv.declaration.place || "____________"}`,
      mainX,
      rowY + 8 * s,
      mainW * 0.62
    );

    if (sigImg) {
      ctx.drawImage(sigImg, mainX + mainW - 180 * s, rowY - 38 * s, 165 * s, 50 * s);
    }
    ctx.textAlign = "right";
    ctx.fillStyle = "#64748b";
    ctx.fillText("........................................", mainX + mainW, rowY + 2 * s);
    ctx.fillStyle = "#1e293b";
    ctx.fillText("Signature", mainX + mainW, rowY + 22 * s);
  }

  // Stamp subtle page numbers when multi-page
  if (pages.length > 1) {
    pages.forEach((pCanvas, idx) => {
      const pCtx = pCanvas.getContext("2d");
      if (!pCtx) return;
      pCtx.save();
      pCtx.font = `500 ${13 * s}px ${fontStack}`;
      pCtx.fillStyle = "#94a3b8";
      pCtx.textAlign = "right";
      pCtx.textBaseline = "bottom";
      pCtx.fillText(`Page ${idx + 1} of ${pages.length}`, widthPx - pagePadX, heightPx - 24 * s);
      pCtx.restore();
    });
  }

  return pages;
}

export async function renderCvToCanvas(
  cv: CVData,
  layout: CvLayoutKind = "classic",
  widthPx = 1240,
  heightPx = 1754
): Promise<HTMLCanvasElement> {
  const pages = await renderCvPages(cv, layout, widthPx, heightPx);
  return pages[0];
}

export async function exportCvToPdf(
  cv: CVData,
  layout: CvLayoutKind = "classic"
): Promise<number> {
  const pages = await renderCvPages(cv, layout, 1654, 2339); // Crisp 200 DPI A4
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  pages.forEach((c, idx) => {
    if (idx > 0) pdf.addPage("a4", "portrait");
    pdf.addImage(c.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, 210, 297, undefined, "FAST");
  });
  const safeName = (cv.personal.fullName || "CV").replace(/[^a-zA-Z0-9_-]/g, "_");
  pdf.save(`${safeName}-CV.pdf`);
  return pages.length;
}

export function printCvPages(pages: HTMLCanvasElement[]): void {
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
        <title>Print CV — A4</title>
        <style>
          @page { size: A4 portrait; margin: 0; }
          * { box-sizing: border-box; }
          html, body { margin: 0; padding: 0; background: #fff; }
          .page { width: 210mm; height: 297mm; page-break-after: always; overflow: hidden; }
          .page:last-child { page-break-after: auto; }
          img { width: 100%; height: 100%; object-fit: contain; display: block; }
        </style>
      </head>
      <body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},220);};</script></body>
    </html>
  `);
  win.document.close();
}
