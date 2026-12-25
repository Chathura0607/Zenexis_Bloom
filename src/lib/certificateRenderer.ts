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
}

function drawPaperBase(ctx: CanvasRenderingContext2D, w: number, h: number, bgColor: string) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  // Subtle luxury parchment radial sheen (gives print depth without muddiness)
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.5, w * 0.65);
  rad.addColorStop(0, "rgba(255,255,255,0.48)");
  rad.addColorStop(0.65, "rgba(255,255,255,0.06)");
  rad.addColorStop(1, "rgba(15,23,42,0.06)");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);
}

function drawFineOrnamentalDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfLen: number,
  color: string | CanvasGradient,
  lw: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(cx - halfLen, cy);
  ctx.lineTo(cx - lw * 5, cy);
  ctx.moveTo(cx + lw * 5, cy);
  ctx.lineTo(cx + halfLen, cy);
  ctx.stroke();

  // Center diamond & flanking dots
  const d = lw * 3.2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - d);
  ctx.lineTo(cx + d, cy);
  ctx.lineTo(cx, cy + d);
  ctx.lineTo(cx - d, cy);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx - halfLen, cy, lw * 1.4, 0, Math.PI * 2);
  ctx.arc(cx + halfLen, cy, lw * 1.4, 0, Math.PI * 2);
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

  // Outer scrolled acanthus curves
  ctx.strokeStyle = color;
  ctx.lineWidth = lw * 1.15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, size * 0.92);
  ctx.bezierCurveTo(size * 0.05, size * 0.35, size * 0.35, size * 0.05, size * 0.92, 0);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = lw * 0.85;
  ctx.beginPath();
  ctx.moveTo(size * 0.14, size * 0.65);
  ctx.bezierCurveTo(size * 0.14, size * 0.28, size * 0.28, size * 0.14, size * 0.65, size * 0.14);
  ctx.stroke();

  // Inner spiral curl
  ctx.beginPath();
  ctx.moveTo(size * 0.1, size * 0.42);
  ctx.quadraticCurveTo(size * 0.44, size * 0.42, size * 0.42, size * 0.1);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(size * 0.22, size * 0.22, Math.max(1.8, lw * 1.5), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 0.92, 0, Math.max(1.2, lw * 1.1), 0, Math.PI * 2);
  ctx.arc(0, size * 0.92, Math.max(1.2, lw * 1.1), 0, Math.PI * 2);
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

  // Outer fine scalloped halo
  ctx.strokeStyle = primary;
  ctx.lineWidth = Math.max(0.8, r * 0.015);
  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 20; i++) {
    ctx.save();
    ctx.rotate((i / 20) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.11, r * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Main golden petal layer
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1, r * 0.02);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i / 12) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.14);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.5, 0, -r * 0.85);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.5, 0, -r * 0.14);
    ctx.stroke();
    ctx.restore();
  }

  // Inner rosette ring
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1, r * 0.025);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.21, 0, Math.PI * 2);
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
  ctx.lineWidth = Math.max(1.2, r * 0.028);

  // Curved stem
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI * 0.62, Math.PI * 1.44);
  ctx.stroke();

  // Pairs of pointed leaves
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.68 + i * 0.09);
    const lx = Math.cos(a) * r;
    const ly = Math.sin(a) * r;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(a + 0.5);
    ctx.beginPath();
    ctx.ellipse(-r * 0.055, -r * 0.08, r * 0.042, r * 0.125, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r * 0.055, -r * 0.08, r * 0.042, r * 0.125, 0.45, 0, Math.PI * 2);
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
  const pad = w * 0.036;
  const gold = makeGoldGradient(ctx, 0, 0, w, h);

  drawPaperBase(ctx, w, h, bgColor);

  switch (tpl.styleKind) {
    case "onyx-gala": {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.28)";
      ctx.shadowBlur = 22 * s;
      // Top sculpted sweeping dark canopy
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.24);
      ctx.bezierCurveTo(w * 0.72, h * 0.06, w * 0.28, h * 0.06, 0, h * 0.24);
      ctx.closePath();
      ctx.fill();

      // Bottom sweeping tuxedo band
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.72);
      ctx.bezierCurveTo(w * 0.72, h * 0.96, w * 0.28, h * 0.96, 0, h * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Double gold-foil trim curves
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(2.5, b * 0.9);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.245);
      ctx.bezierCurveTo(w * 0.72, h * 0.065, w * 0.28, h * 0.065, w, h * 0.245);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, h * 0.718);
      ctx.bezierCurveTo(w * 0.72, h * 0.958, w * 0.28, h * 0.958, w, h * 0.718);
      ctx.stroke();

      ctx.lineWidth = Math.max(1, b * 0.35);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.265);
      ctx.bezierCurveTo(w * 0.72, h * 0.088, w * 0.28, h * 0.088, w, h * 0.265);
      ctx.stroke();
      break;
    }
    case "navy-pennant":
    case "varsity": {
      ctx.save();
      ctx.shadowColor = "rgba(15,23,42,0.22)";
      ctx.shadowBlur = 18 * s;
      // Right sweeping corner wave
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w * 0.72, h);
      ctx.bezierCurveTo(w * 0.86, h * 0.92, w * 0.94, h * 0.78, w, h * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Subtle double hairline frame
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.5, b * 0.5);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeStyle = `${frameColor}33`;
      ctx.lineWidth = Math.max(1, b * 0.25);
      ctx.strokeRect(pad * 1.32, pad * 1.32, w - pad * 2.64, h - pad * 2.64);

      // Left royal hanging ribbon pennant with cast shadow
      ctx.save();
      ctx.shadowColor = "rgba(15,23,42,0.32)";
      ctx.shadowBlur = 16 * s;
      ctx.shadowOffsetX = 4 * s;
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(pad * 1.5, 0);
      ctx.lineTo(pad * 3.3, 0);
      ctx.lineTo(pad * 3.3, h * 0.42);
      ctx.lineTo(pad * 2.4, h * 0.34);
      ctx.lineTo(pad * 1.5, h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.4, b * 0.38);
      ctx.beginPath();
      ctx.moveTo(pad * 1.72, 0);
      ctx.lineTo(pad * 1.72, h * 0.39);
      ctx.moveTo(pad * 3.08, 0);
      ctx.lineTo(pad * 3.08, h * 0.39);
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
      ctx.lineTo(w * 0.22, 0);
      ctx.bezierCurveTo(w * 0.1, h * 0.36, w * 0.2, h * 0.68, w * 0.26, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Gold silk ribbon sheen along edge
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(3, b * 1.45);
      ctx.beginPath();
      ctx.moveTo(w * 0.22, 0);
      ctx.bezierCurveTo(w * 0.1, h * 0.36, w * 0.2, h * 0.68, w * 0.26, h);
      ctx.stroke();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.2, b * 0.35);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "azure-tide":
    case "course-ocean": {
      // Translucent layered silk ocean waves top & bottom
      ctx.fillStyle = `${accentColor}22`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.16);
      ctx.bezierCurveTo(w * 0.7, h * 0.01, w * 0.32, h * 0.27, 0, h * 0.13);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = `${frameColor}24`;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.73);
      ctx.bezierCurveTo(w * 0.68, h * 0.94, w * 0.32, h * 0.69, 0, h * 0.8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.81);
      ctx.bezierCurveTo(w * 0.66, h * 0.97, w * 0.34, h * 0.74, 0, h * 0.85);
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
      ctx.fillRect(0, 0, w, h * 0.115);
      ctx.fillRect(0, h * 0.915, w, h * 0.085);
      ctx.fillStyle = gold;
      ctx.fillRect(0, h * 0.115, w, Math.max(3, b * 0.65));
      ctx.fillRect(0, h * 0.91, w, Math.max(3, b * 0.55));
      ctx.strokeStyle = `${accentColor}aa`;
      ctx.lineWidth = Math.max(1.2, b * 0.32);
      ctx.strokeRect(pad, h * 0.155, w - pad * 2, h * 0.715);
      drawCornerFlourish(ctx, pad * 1.1, h * 0.165, h * 0.11, 1, 1, gold, frameColor, Math.max(1, s * 1.6));
      drawCornerFlourish(ctx, w - pad * 1.1, h * 0.165, h * 0.11, -1, 1, gold, frameColor, Math.max(1, s * 1.6));
      break;
    }
    case "lotus": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2, b * 0.7);
      ctx.strokeRect(pad * 0.7, pad * 0.7, w - pad * 1.4, h - pad * 1.4);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.2, b * 0.35);
      ctx.strokeRect(pad * 1.12, pad * 1.12, w - pad * 2.24, h - pad * 2.24);
      const r = h * 0.185;
      drawLotusMandala(ctx, pad * 0.78, pad * 0.78, r, frameColor, accentColor);
      drawLotusMandala(ctx, w - pad * 0.78, pad * 0.78, r, frameColor, accentColor);
      drawLotusMandala(ctx, pad * 0.78, h - pad * 0.78, r, frameColor, accentColor);
      drawLotusMandala(ctx, w - pad * 0.78, h - pad * 0.78, r, frameColor, accentColor);
      break;
    }
    case "royal-lace":
    case "golden-filigree":
    case "royal-scroll": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.6, b * 0.9);
      ctx.strokeRect(pad * 0.72, pad * 0.72, w - pad * 1.44, h - pad * 1.44);
      ctx.strokeStyle = gold;
      ctx.setLineDash([7 * s, 4 * s]);
      ctx.lineWidth = Math.max(1.4, b * 0.48);
      ctx.strokeRect(pad * 1.2, pad * 1.2, w - pad * 2.4, h - pad * 2.4);
      ctx.setLineDash([]);
      const fs = h * 0.15;
      drawCornerFlourish(ctx, pad * 1.25, pad * 1.25, fs, 1, 1, frameColor, gold, Math.max(1.2, s * 1.8));
      drawCornerFlourish(ctx, w - pad * 1.25, pad * 1.25, fs, -1, 1, frameColor, gold, Math.max(1.2, s * 1.8));
      drawCornerFlourish(ctx, pad * 1.25, h - pad * 1.25, fs, 1, -1, frameColor, gold, Math.max(1.2, s * 1.8));
      drawCornerFlourish(ctx, w - pad * 1.25, h - pad * 1.25, fs, -1, -1, frameColor, gold, Math.max(1.2, s * 1.8));
      break;
    }
    case "jubilee":
    case "botanical": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2, b * 0.7);
      ctx.strokeRect(pad * 0.78, pad * 0.78, w - pad * 1.56, h - pad * 1.56);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.2, b * 0.35);
      ctx.strokeRect(pad * 1.18, pad * 1.18, w - pad * 2.36, h - pad * 2.36);
      drawLaurelWreathSide(ctx, w * 0.16, h * 0.54, h * 0.25, accentColor, 1);
      drawLaurelWreathSide(ctx, w * 0.84, h * 0.54, h * 0.25, accentColor, -1);
      break;
    }
    case "emerald-fold":
    case "sapphire-arch":
    case "prism": {
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.2, 0);
      ctx.lineTo(0, h * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w * 0.8, h);
      ctx.lineTo(w, h * 0.7);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(w * 0.2, 0);
      ctx.lineTo(w * 0.235, 0);
      ctx.lineTo(0, h * 0.355);
      ctx.lineTo(0, h * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.8, h);
      ctx.lineTo(w * 0.765, h);
      ctx.lineTo(w, h * 0.645);
      ctx.lineTo(w, h * 0.7);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = `${frameColor}40`;
      ctx.lineWidth = Math.max(1.2, b * 0.4);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "cascade":
    case "orbit": {
      ctx.strokeStyle = `${accentColor}26`;
      ctx.lineWidth = Math.max(14, b * 3);
      ctx.beginPath();
      ctx.arc(w * 0.08, h * 0.14, h * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.93, h * 0.88, h * 0.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(1.8, b * 0.6);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "laurel":
    case "rose-laurel": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.4, b * 0.78);
      ctx.strokeRect(pad * 0.78, pad * 0.78, w - pad * 1.56, h - pad * 1.56);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.1, b * 0.32);
      ctx.strokeRect(pad * 1.15, pad * 1.15, w - pad * 2.3, h - pad * 2.3);
      drawLaurelWreathSide(ctx, w * 0.18, h * 0.56, h * 0.25, gold, 1);
      drawLaurelWreathSide(ctx, w * 0.82, h * 0.56, h * 0.25, gold, -1);
      break;
    }
    case "art-deco":
    case "deco-diamonds": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.2, b * 0.82);
      ctx.strokeRect(pad * 0.76, pad * 0.76, w - pad * 1.52, h - pad * 1.52);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.4, b * 0.45);
      ctx.strokeRect(pad * 1.32, pad * 1.32, w - pad * 2.64, h - pad * 2.64);
      const ds = pad * 0.62;
      for (const [cx, cy] of [
        [pad * 0.76, pad * 0.76],
        [w - pad * 0.76, pad * 0.76],
        [pad * 0.76, h - pad * 0.76],
        [w - pad * 0.76, h - pad * 0.76],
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
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, 0, pad * 1.15, h);
      ctx.fillStyle = gold;
      ctx.fillRect(pad * 1.15, 0, Math.max(3, b * 0.65), h);
      ctx.strokeStyle = `${frameColor}35`;
      ctx.lineWidth = 1.5 * s;
      ctx.strokeRect(pad * 1.85, pad, w - pad * 2.65, h - pad * 2);
      break;
    }
    case "fine-lines": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(1.6, b * 0.5);
      ctx.strokeRect(pad * 0.78, pad * 0.78, w - pad * 1.56, h - pad * 1.56);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1, b * 0.3);
      ctx.strokeRect(pad * 1.18, pad * 1.18, w - pad * 2.36, h - pad * 2.36);
      break;
    }
    case "classic-corners":
    default: {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.6, b * 0.85);
      ctx.strokeRect(pad * 0.72, pad * 0.72, w - pad * 1.44, h - pad * 1.44);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.4, b * 0.42);
      ctx.strokeRect(pad * 1.14, pad * 1.14, w - pad * 2.28, h - pad * 2.28);

      const fs = h * 0.145;
      drawCornerFlourish(ctx, pad * 1.14, pad * 1.14, fs, 1, 1, frameColor, gold, Math.max(1.2, s * 1.7));
      drawCornerFlourish(ctx, w - pad * 1.14, pad * 1.14, fs, -1, 1, frameColor, gold, Math.max(1.2, s * 1.7));
      drawCornerFlourish(ctx, pad * 1.14, h - pad * 1.14, fs, 1, -1, frameColor, gold, Math.max(1.2, s * 1.7));
      drawCornerFlourish(ctx, w - pad * 1.14, h - pad * 1.14, fs, -1, -1, frameColor, gold, Math.max(1.2, s * 1.7));
      break;
    }
  }

  // Ornamental divider beneath title/name header
  drawFineOrnamentalDivider(ctx, w / 2, h * 0.615, w * 0.19, gold, Math.max(1.1, s * 1.5));

  // Signature hairlines
  ctx.strokeStyle = `${frameColor}88`;
  ctx.lineWidth = Math.max(1.2, s * 1.2);
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h * 0.79);
  ctx.lineTo(w * 0.34, h * 0.79);
  ctx.moveTo(w * 0.66, h * 0.79);
  ctx.lineTo(w * 0.86, h * 0.79);
  ctx.stroke();
}

export function renderCertificateToCanvas(
  canvas: HTMLCanvasElement,
  state: CertificateRenderState,
  widthPx = 1120,
  heightPx = 792,
  onAsyncAssetLoad?: () => void
) {
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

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
    drawNationalEmblem(ctx, lx, ly, logoPx, onAsyncAssetLoad);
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

  // Text lines
  for (const line of state.lines) {
    const x = (line.x / 100) * widthPx;
    const y = (line.y / 100) * heightPx;
    const maxW = (line.widthPct / 100) * widthPx;
    const sizePx = line.fontSize * (widthPx / 1120);
    drawFittedTextLine(ctx, line.text, x, y, maxW, line.font, sizePx, line.color, line.bold);
  }
}
