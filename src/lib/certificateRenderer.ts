import { drawFittedTextLine, drawNationalEmblem, drawRibbonBadge, makeGoldGradient } from "./canvasHelpers";
import { CertificateTemplate } from "./certificatesData";
import { CanvasTextLine } from "./types";

export interface CertificateRenderState {
  template: CertificateTemplate;
  bgColor: string;
  frameColor: string;
  accentColor: string;
  borderThickness: number;
  showRibbonBadge: boolean;
  ribbonColor: string;
  badgeText: string;
  badgeSize: number;
  badgeX: number;
  badgeY: number;
  showEmblem: boolean;
  logoImg: HTMLImageElement | null;
  logoSize: number;
  logoX: number;
  logoY: number;
  lines: CanvasTextLine[];
  showGuides?: boolean;
}

function drawPaperBase(ctx: CanvasRenderingContext2D, w: number, h: number, bgColor: string) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  // Fine archival cotton-paper vignette
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.04, w * 0.5, h * 0.5, w * 0.68);
  rad.addColorStop(0, "rgba(255,255,255,0.62)");
  rad.addColorStop(0.68, "rgba(255,255,255,0.08)");
  rad.addColorStop(1, "rgba(15,23,42,0.055)");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);
}

// Micro guilloché security border weave (authentic banknote/diploma texture)
function drawGuillocheBorderBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bandWidth: number,
  color: string | CanvasGradient,
  s: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.75, 0.9 * s);
  ctx.globalAlpha = 0.55;

  const step = Math.max(8, 12 * s);
  const amp = bandWidth * 0.42;

  // Top & bottom interlocking wave bands
  const drawHorizontal = (baseY: number) => {
    for (let phase = 0; phase < 2; phase++) {
      ctx.beginPath();
      for (let px = x; px <= x + w; px += 2 * s) {
        const wave = Math.sin(((px - x) / step) * Math.PI + phase * Math.PI) * amp;
        if (px === x) ctx.moveTo(px, baseY + wave);
        else ctx.lineTo(px, baseY + wave);
      }
      ctx.stroke();
    }
  };

  // Left & right interlocking wave bands
  const drawVertical = (baseX: number) => {
    for (let phase = 0; phase < 2; phase++) {
      ctx.beginPath();
      for (let py = y; py <= y + h; py += 2 * s) {
        const wave = Math.sin(((py - y) / step) * Math.PI + phase * Math.PI) * amp;
        if (py === y) ctx.moveTo(baseX + wave, py);
        else ctx.lineTo(baseX + wave, py);
      }
      ctx.stroke();
    }
  };

  drawHorizontal(y);
  drawHorizontal(y + h);
  drawVertical(x);
  drawVertical(x + w);
  ctx.restore();
}

function drawWatermarkCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.045;
  ctx.lineWidth = Math.max(1, r * 0.012);

  for (let i = 0; i < 24; i++) {
    ctx.save();
    ctx.rotate((i / 24) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.56, r * 0.14, r * 0.44, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawTaperedFlourishRule(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfLen: number,
  color: string | CanvasGradient,
  s: number
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - halfLen, cy);
  ctx.quadraticCurveTo(cx, cy - 2.6 * s, cx + halfLen, cy);
  ctx.quadraticCurveTo(cx, cy + 2.6 * s, cx - halfLen, cy);
  ctx.closePath();
  ctx.fill();

  // Subtle crisp diamond centerpiece
  const d = 5.5 * s;
  ctx.beginPath();
  ctx.moveTo(cx, cy - d);
  ctx.lineTo(cx + d * 1.15, cy);
  ctx.lineTo(cx, cy + d);
  ctx.lineTo(cx - d * 1.15, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCornerFlourish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  sx: 1 | -1,
  sy: 1 | -1,
  color: string | CanvasGradient,
  accent: string | CanvasGradient,
  lw: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);

  ctx.strokeStyle = color;
  ctx.lineWidth = lw * 1.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, size * 0.9);
  ctx.bezierCurveTo(size * 0.04, size * 0.32, size * 0.32, size * 0.04, size * 0.9, 0);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = lw * 0.85;
  ctx.beginPath();
  ctx.moveTo(size * 0.13, size * 0.62);
  ctx.bezierCurveTo(size * 0.13, size * 0.28, size * 0.28, size * 0.13, size * 0.62, size * 0.13);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(size * 0.08, size * 0.38);
  ctx.quadraticCurveTo(size * 0.42, size * 0.38, size * 0.38, size * 0.08);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(size * 0.21, size * 0.21, Math.max(1.8, lw * 1.4), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 0.9, 0, Math.max(1.3, lw * 1.05), 0, Math.PI * 2);
  ctx.arc(0, size * 0.9, Math.max(1.3, lw * 1.05), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLotusMandala(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  primary: string,
  accent: string | CanvasGradient
) {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = primary;
  ctx.lineWidth = Math.max(0.8, r * 0.014);
  ctx.globalAlpha = 0.24;
  for (let i = 0; i < 20; i++) {
    ctx.save();
    ctx.rotate((i / 20) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.6, r * 0.1, r * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.globalAlpha = 0.78;
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1, r * 0.02);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i / 12) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.13);
    ctx.quadraticCurveTo(r * 0.19, -r * 0.48, 0, -r * 0.82);
    ctx.quadraticCurveTo(-r * 0.19, -r * 0.48, 0, -r * 0.13);
    ctx.stroke();
    ctx.restore();
  }

  ctx.globalAlpha = 0.92;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1, r * 0.024);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.19, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawLaurelWreathSide(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string | CanvasGradient,
  flip: 1 | -1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip, 1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.2, r * 0.024);
  ctx.globalAlpha = 0.65;

  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI * 0.65, Math.PI * 1.4);
  ctx.stroke();

  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.7 + i * 0.085);
    const lx = Math.cos(a) * r;
    const ly = Math.sin(a) * r;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(a + 0.48);
    ctx.beginPath();
    ctx.ellipse(-r * 0.052, -r * 0.078, r * 0.036, r * 0.115, -0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r * 0.052, -r * 0.078, r * 0.036, r * 0.115, 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawBackgroundStyle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: CertificateTemplate,
  bgColor: string,
  frameColor: string,
  accentColor: string,
  borderThickness: number
) {
  const s = w / 1120;
  const b = Math.max(0.8, borderThickness * s);
  // ISO A4 Landscape professional safe margin (~12mm ≈ 4% of width)
  const pad = w * 0.04;
  const gold = makeGoldGradient(ctx, 0, 0, w, h);

  drawPaperBase(ctx, w, h, bgColor);

  // Subtle architectural center watermark crest on Classic / Signature / Advanced / Course
  if (
    tpl.category === "Classic" ||
    tpl.category === "Advanced" ||
    tpl.category === "Signature" ||
    tpl.category === "Online Courses"
  ) {
    drawWatermarkCrest(ctx, w * 0.5, h * 0.51, h * 0.34, frameColor);
  }

  switch (tpl.styleKind) {
    case "onyx-gala": {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.28)";
      ctx.shadowBlur = 24 * s;
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.17);
      ctx.bezierCurveTo(w * 0.72, h * 0.03, w * 0.28, h * 0.03, 0, h * 0.17);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.84);
      ctx.bezierCurveTo(w * 0.72, h * 0.98, w * 0.28, h * 0.98, 0, h * 0.84);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(2.6, b * 0.85);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.175);
      ctx.bezierCurveTo(w * 0.72, h * 0.035, w * 0.28, h * 0.035, w, h * 0.175);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, h * 0.835);
      ctx.bezierCurveTo(w * 0.72, h * 0.975, w * 0.28, h * 0.975, w, h * 0.835);
      ctx.stroke();

      ctx.strokeStyle = `${accentColor}66`;
      ctx.lineWidth = Math.max(1, b * 0.3);
      ctx.strokeRect(pad, h * 0.135, w - pad * 2, h * 0.73);
      break;
    }
    case "navy-pennant":
    case "varsity": {
      ctx.save();
      ctx.shadowColor = "rgba(15,23,42,0.22)";
      ctx.shadowBlur = 18 * s;
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w * 0.76, h);
      ctx.bezierCurveTo(w * 0.88, h * 0.92, w * 0.95, h * 0.78, w, h * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.6, b * 0.52);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeStyle = `${frameColor}28`;
      ctx.lineWidth = Math.max(1, b * 0.24);
      ctx.strokeRect(pad * 1.28, pad * 1.28, w - pad * 2.56, h - pad * 2.56);

      // Left hanging satin pennant ribbon with subtle cast shadow
      ctx.save();
      ctx.shadowColor = "rgba(15,23,42,0.3)";
      ctx.shadowBlur = 14 * s;
      ctx.shadowOffsetX = 4 * s;
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(pad * 1.45, 0);
      ctx.lineTo(pad * 3.15, 0);
      ctx.lineTo(pad * 3.15, h * 0.4);
      ctx.lineTo(pad * 2.3, h * 0.33);
      ctx.lineTo(pad * 1.45, h * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.3, b * 0.36);
      ctx.beginPath();
      ctx.moveTo(pad * 1.66, 0);
      ctx.lineTo(pad * 1.66, h * 0.375);
      ctx.moveTo(pad * 2.94, 0);
      ctx.lineTo(pad * 2.94, h * 0.375);
      ctx.stroke();
      break;
    }
    case "scarlet-silk":
    case "bordeaux": {
      ctx.save();
      ctx.shadowColor = "rgba(15,23,42,0.28)";
      ctx.shadowBlur = 22 * s;
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.16, 0);
      ctx.bezierCurveTo(w * 0.08, h * 0.36, w * 0.15, h * 0.68, w * 0.2, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(3, b * 1.3);
      ctx.beginPath();
      ctx.moveTo(w * 0.16, 0);
      ctx.bezierCurveTo(w * 0.08, h * 0.36, w * 0.15, h * 0.68, w * 0.2, h);
      ctx.stroke();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.2, b * 0.34);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "azure-tide":
    case "course-ocean": {
      ctx.fillStyle = `${accentColor}1d`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.13);
      ctx.bezierCurveTo(w * 0.72, h * 0.01, w * 0.32, h * 0.22, 0, h * 0.11);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = `${frameColor}20`;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.79);
      ctx.bezierCurveTo(w * 0.68, h * 0.96, w * 0.32, h * 0.75, 0, h * 0.86);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.87);
      ctx.bezierCurveTo(w * 0.66, h * 0.99, w * 0.34, h * 0.82, 0, h * 0.91);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "course-midnight":
    case "course-navy":
    case "course-ruby":
    case "course-merlot":
    case "course-emerald": {
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, 0, w, h * 0.105);
      ctx.fillRect(0, h * 0.935, w, h * 0.065);
      ctx.fillStyle = gold;
      ctx.fillRect(0, h * 0.105, w, Math.max(3, b * 0.65));
      ctx.fillRect(0, h * 0.93, w, Math.max(2.5, b * 0.5));
      ctx.strokeStyle = `${frameColor}35`;
      ctx.lineWidth = Math.max(1.2, b * 0.3);
      ctx.strokeRect(pad, h * 0.14, w - pad * 2, h * 0.755);
      break;
    }
    case "lotus": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.2, b * 0.72);
      ctx.strokeRect(pad * 0.72, pad * 0.72, w - pad * 1.44, h - pad * 1.44);
      drawGuillocheBorderBand(ctx, pad * 0.98, pad * 0.98, w - pad * 1.96, h - pad * 1.96, 12 * s, gold, s);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.1, b * 0.32);
      ctx.strokeRect(pad * 1.24, pad * 1.24, w - pad * 2.48, h - pad * 2.48);
      const r = h * 0.165;
      drawLotusMandala(ctx, pad * 0.85, pad * 0.85, r, frameColor, accentColor);
      drawLotusMandala(ctx, w - pad * 0.85, pad * 0.85, r, frameColor, accentColor);
      drawLotusMandala(ctx, pad * 0.85, h - pad * 0.85, r, frameColor, accentColor);
      drawLotusMandala(ctx, w - pad * 0.85, h - pad * 0.85, r, frameColor, accentColor);
      break;
    }
    case "royal-lace":
    case "golden-filigree":
    case "royal-scroll": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.8, b * 0.92);
      ctx.strokeRect(pad * 0.7, pad * 0.7, w - pad * 1.4, h - pad * 1.4);
      drawGuillocheBorderBand(ctx, pad * 0.98, pad * 0.98, w - pad * 1.96, h - pad * 1.96, 11 * s, accentColor, s);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.2, b * 0.38);
      ctx.strokeRect(pad * 1.26, pad * 1.26, w - pad * 2.52, h - pad * 2.52);
      const fs = h * 0.13;
      drawCornerFlourish(ctx, pad * 1.28, pad * 1.28, fs, 1, 1, frameColor, gold, Math.max(1.2, s * 1.65));
      drawCornerFlourish(ctx, w - pad * 1.28, pad * 1.28, fs, -1, 1, frameColor, gold, Math.max(1.2, s * 1.65));
      drawCornerFlourish(ctx, pad * 1.28, h - pad * 1.28, fs, 1, -1, frameColor, gold, Math.max(1.2, s * 1.65));
      drawCornerFlourish(ctx, w - pad * 1.28, h - pad * 1.28, fs, -1, -1, frameColor, gold, Math.max(1.2, s * 1.65));
      break;
    }
    case "jubilee":
    case "botanical": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.2, b * 0.7);
      ctx.strokeRect(pad * 0.74, pad * 0.74, w - pad * 1.48, h - pad * 1.48);
      drawGuillocheBorderBand(ctx, pad * 1.0, pad * 1.0, w - pad * 2.0, h - pad * 2.0, 9 * s, gold, s);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.1, b * 0.34);
      ctx.strokeRect(pad * 1.24, pad * 1.24, w - pad * 2.48, h - pad * 2.48);
      drawLaurelWreathSide(ctx, w * 0.145, h * 0.52, h * 0.22, accentColor, 1);
      drawLaurelWreathSide(ctx, w * 0.855, h * 0.52, h * 0.22, accentColor, -1);
      break;
    }
    case "emerald-fold":
    case "sapphire-arch":
    case "prism": {
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.17, 0);
      ctx.lineTo(0, h * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w * 0.83, h);
      ctx.lineTo(w, h * 0.74);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(w * 0.17, 0);
      ctx.lineTo(w * 0.2, 0);
      ctx.lineTo(0, h * 0.31);
      ctx.lineTo(0, h * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.83, h);
      ctx.lineTo(w * 0.8, h);
      ctx.lineTo(w, h * 0.69);
      ctx.lineTo(w, h * 0.74);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = `${frameColor}38`;
      ctx.lineWidth = Math.max(1.2, b * 0.38);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "cascade":
    case "orbit": {
      ctx.strokeStyle = `${accentColor}22`;
      ctx.lineWidth = Math.max(14, b * 2.8);
      ctx.beginPath();
      ctx.arc(w * 0.06, h * 0.12, h * 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.94, h * 0.88, h * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(1.8, b * 0.56);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "laurel":
    case "rose-laurel": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.4, b * 0.76);
      ctx.strokeRect(pad * 0.74, pad * 0.74, w - pad * 1.48, h - pad * 1.48);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.1, b * 0.32);
      ctx.strokeRect(pad * 1.12, pad * 1.12, w - pad * 2.24, h - pad * 2.24);
      drawLaurelWreathSide(ctx, w * 0.16, h * 0.52, h * 0.22, gold, 1);
      drawLaurelWreathSide(ctx, w * 0.84, h * 0.52, h * 0.22, gold, -1);
      break;
    }
    case "art-deco":
    case "deco-diamonds": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.2, b * 0.82);
      ctx.strokeRect(pad * 0.72, pad * 0.72, w - pad * 1.44, h - pad * 1.44);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.4, b * 0.44);
      ctx.strokeRect(pad * 1.28, pad * 1.28, w - pad * 2.56, h - pad * 2.56);
      const ds = pad * 0.56;
      for (const [cx, cy] of [
        [pad * 0.72, pad * 0.72],
        [w - pad * 0.72, pad * 0.72],
        [pad * 0.72, h - pad * 0.72],
        [w - pad * 0.72, h - pad * 0.72],
      ]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = frameColor;
        ctx.fillRect(-ds / 2, -ds / 2, ds, ds);
        ctx.strokeStyle = gold;
        ctx.lineWidth = Math.max(1.2, s * 1.5);
        ctx.strokeRect(-ds / 2, -ds / 2, ds, ds);
        ctx.restore();
      }
      break;
    }
    case "editorial": {
      // Swiss grid left accent bar + minimalist hairlines
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, 0, pad * 0.95, h);
      ctx.fillStyle = gold;
      ctx.fillRect(pad * 0.95, 0, Math.max(3, b * 0.65), h);
      ctx.strokeStyle = `${frameColor}30`;
      ctx.lineWidth = 1.4 * s;
      ctx.strokeRect(pad * 1.75, pad, w - pad * 2.55, h - pad * 2);
      break;
    }
    case "fine-lines": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(1.6, b * 0.48);
      ctx.strokeRect(pad * 0.76, pad * 0.76, w - pad * 1.52, h - pad * 1.52);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1, b * 0.28);
      ctx.strokeRect(pad * 1.12, pad * 1.12, w - pad * 2.24, h - pad * 2.24);
      break;
    }
    case "classic-corners":
    default: {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.6, b * 0.85);
      ctx.strokeRect(pad * 0.72, pad * 0.72, w - pad * 1.44, h - pad * 1.44);
      drawGuillocheBorderBand(ctx, pad * 0.98, pad * 0.98, w - pad * 1.96, h - pad * 1.96, 8 * s, gold, s);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.3, b * 0.4);
      ctx.strokeRect(pad * 1.24, pad * 1.24, w - pad * 2.48, h - pad * 2.48);

      const fs = h * 0.13;
      drawCornerFlourish(ctx, pad * 1.24, pad * 1.24, fs, 1, 1, frameColor, gold, Math.max(1.2, s * 1.6));
      drawCornerFlourish(ctx, w - pad * 1.24, pad * 1.24, fs, -1, 1, frameColor, gold, Math.max(1.2, s * 1.6));
      drawCornerFlourish(ctx, pad * 1.24, h - pad * 1.24, fs, 1, -1, frameColor, gold, Math.max(1.2, s * 1.6));
      drawCornerFlourish(ctx, w - pad * 1.24, h - pad * 1.24, fs, -1, -1, frameColor, gold, Math.max(1.2, s * 1.6));
      break;
    }
  }

  // Subtle balanced signature rules (left: Date, right: Authorized Signatory)
  ctx.strokeStyle = `${frameColor}8c`;
  ctx.lineWidth = Math.max(1.1, s * 1.15);
  ctx.beginPath();
  ctx.moveTo(w * 0.13, h * 0.80);
  ctx.lineTo(w * 0.34, h * 0.80);
  ctx.moveTo(w * 0.66, h * 0.80);
  ctx.lineTo(w * 0.87, h * 0.80);
  ctx.stroke();

  // Subtle micro emblem stars header ornament (only if no logo/emblem occupies top)
  ctx.fillStyle = gold;
  ctx.font = `400 ${15 * s}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✦   ◆   ✦", w * 0.5, h * 0.138);
}

export function renderCertificateToCanvas(
  canvas: HTMLCanvasElement,
  state: CertificateRenderState,
  widthPx = 1120,
  heightPx = 792
) {
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const s = widthPx / 1120;
  const gold = makeGoldGradient(ctx, widthPx * 0.25, 0, widthPx * 0.75, 0);

  drawBackgroundStyle(
    ctx,
    widthPx,
    heightPx,
    state.template,
    state.bgColor,
    state.frameColor,
    state.accentColor,
    state.borderThickness
  );

  // Tapered ornamental foil rule anchored cleanly BELOW the recipient name line!
  const recipientLine = state.lines.find((l) => l.id === "recipient");
  const ruleY = ((recipientLine ? recipientLine.y + 6.5 : 57) / 100) * heightPx;
  drawTaperedFlourishRule(ctx, widthPx * 0.5, ruleY, widthPx * 0.21, gold, s);

  // Authentic national emblem or uploaded logo
  const logoPx = (state.logoSize / 100) * heightPx;
  const lx = (state.logoX / 100) * widthPx;
  const ly = (state.logoY / 100) * heightPx;
  if (state.logoImg) {
    const aspect = state.logoImg.naturalWidth / Math.max(1, state.logoImg.naturalHeight);
    const drawW = aspect >= 1 ? logoPx : logoPx * aspect;
    const drawH = aspect >= 1 ? logoPx / aspect : logoPx;
    ctx.drawImage(state.logoImg, lx - drawW / 2, ly - drawH / 2, drawW, drawH);
  } else if (state.showEmblem) {
    drawNationalEmblem(ctx, lx, ly, logoPx);
  }

  // Embossed foil ribbon badge
  if (state.showRibbonBadge) {
    const bd = (state.badgeSize / 100) * heightPx;
    drawRibbonBadge(
      ctx,
      (state.badgeX / 100) * widthPx,
      (state.badgeY / 100) * heightPx,
      bd,
      state.ribbonColor,
      state.badgeText
    );
  }

  // Typographically structured text lines
  for (const line of state.lines) {
    const x = (line.x / 100) * widthPx;
    const y = (line.y / 100) * heightPx;
    const maxW = (line.widthPct / 100) * widthPx;
    const sizePx = line.fontSize * s;
    const isOrg = line.id === "org";
    const isLead = line.id === "lead";
    const isReason = line.id === "reason";
    const isMeta = line.id === "date" || line.id === "sig" || line.id === "certId";

    drawFittedTextLine(
      ctx,
      isOrg ? line.text.toUpperCase() : line.text,
      x,
      y,
      maxW,
      line.font,
      sizePx,
      line.color,
      line.bold,
      {
        italic: isLead,
        letterSpacingPx: isOrg ? 4.2 * s : isMeta ? 0.9 * s : 0,
        wrap: isReason,
        lineHeight: 1.44,
      }
    );
  }

  // Optional non-printing ISO trim / safe margin guide overlay
  if (state.showGuides) {
    ctx.save();
    ctx.setLineDash([8 * s, 6 * s]);
    ctx.strokeStyle = "rgba(14, 165, 233, 0.55)";
    ctx.lineWidth = Math.max(1, 1.4 * s);
    const gm = widthPx * 0.055;
    ctx.strokeRect(gm, gm, widthPx - gm * 2, heightPx - gm * 2);
    ctx.restore();
  }
}
