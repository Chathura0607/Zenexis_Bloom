import {
  drawCalligraphicSignature,
  drawCredentialQrStamp,
  drawFittedTextLine,
  drawNationalEmblem,
  drawRibbonBadge,
  makeGoldGradient,
} from "./canvasHelpers";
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
  showSignature?: boolean;
  showQr?: boolean;
  lines: CanvasTextLine[];
  showGuides?: boolean;
}

function drawPaperBase(ctx: CanvasRenderingContext2D, w: number, h: number, bgColor: string, isDark = false) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  if (isDark) {
    // Luxury matte velvet radial spotlight
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.04, w * 0.5, h * 0.5, w * 0.68);
    rad.addColorStop(0, "rgba(255,245,214,0.13)");
    rad.addColorStop(0.52, "rgba(255,255,255,0.03)");
    rad.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  // Fine archival cotton-paper vignette
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.04, w * 0.5, h * 0.5, w * 0.68);
  rad.addColorStop(0, "rgba(255,255,255,0.62)");
  rad.addColorStop(0.68, "rgba(255,255,255,0.08)");
  rad.addColorStop(1, "rgba(15,23,42,0.05)");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);
}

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
  color: string,
  alpha = 0.045
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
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

  const d = 5.2 * s;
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
  ctx.globalAlpha = 0.26;
  for (let i = 0; i < 20; i++) {
    ctx.save();
    ctx.rotate((i / 20) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.6, r * 0.1, r * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.globalAlpha = 0.8;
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
  const pad = w * 0.04;
  const gold = makeGoldGradient(ctx, 0, 0, w, h);

  drawPaperBase(ctx, w, h, bgColor, Boolean(tpl.isDark));

  // Center watermark crest for formal centered layouts
  if (tpl.layout === "diploma-centered" || tpl.layout === "lk-official" || tpl.layout === "dark-gala") {
    drawWatermarkCrest(ctx, w * 0.5, h * 0.51, h * 0.34, tpl.isDark ? accentColor : frameColor, tpl.isDark ? 0.08 : 0.045);
  }

  switch (tpl.styleKind) {
    case "dark-velvet": {
      // Subtle sunburst rays behind top emblem/header
      ctx.save();
      ctx.translate(w * 0.5, h * 0.32);
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.045;
      for (let i = 0; i < 24; i++) {
        ctx.save();
        ctx.rotate((i / 24) * Math.PI * 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-w * 0.03, -w * 0.58);
        ctx.lineTo(w * 0.03, -w * 0.58);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Double luminous champagne-gold metallic foil frame + guilloché band
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(3, b * 0.9);
      ctx.strokeRect(pad * 0.72, pad * 0.72, w - pad * 1.44, h - pad * 1.44);
      drawGuillocheBorderBand(ctx, pad * 1.0, pad * 1.0, w - pad * 2.0, h - pad * 2.0, 9 * s, gold, s);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.2, b * 0.36);
      ctx.strokeRect(pad * 1.26, pad * 1.26, w - pad * 2.52, h - pad * 2.52);

      const fs = h * 0.14;
      drawCornerFlourish(ctx, pad * 1.26, pad * 1.26, fs, 1, 1, gold, accentColor, Math.max(1.2, s * 1.5));
      drawCornerFlourish(ctx, w - pad * 1.26, pad * 1.26, fs, -1, 1, gold, accentColor, Math.max(1.2, s * 1.5));
      drawCornerFlourish(ctx, pad * 1.26, h - pad * 1.26, fs, 1, -1, gold, accentColor, Math.max(1.2, s * 1.5));
      drawCornerFlourish(ctx, w - pad * 1.26, h - pad * 1.26, fs, -1, -1, gold, accentColor, Math.max(1.2, s * 1.5));
      break;
    }

    case "lk-parchment": {
      // Authentic Sri Lankan ceremonial parchment border with traditional maroon/navy + gold lotus corners
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(3.6, b * 1.05);
      ctx.strokeRect(pad * 0.65, pad * 0.65, w - pad * 1.3, h - pad * 1.3);

      drawGuillocheBorderBand(ctx, pad * 0.96, pad * 0.96, w - pad * 1.92, h - pad * 1.92, 11 * s, gold, s);

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1.5, b * 0.42);
      ctx.strokeRect(pad * 1.25, pad * 1.25, w - pad * 2.5, h - pad * 2.5);

      const lr = h * 0.095;
      drawLotusMandala(ctx, pad * 0.95, pad * 0.95, lr, frameColor, gold);
      drawLotusMandala(ctx, w - pad * 0.95, pad * 0.95, lr, frameColor, gold);
      drawLotusMandala(ctx, pad * 0.95, h - pad * 0.95, lr, frameColor, gold);
      drawLotusMandala(ctx, w - pad * 0.95, h - pad * 0.95, lr, frameColor, gold);
      break;
    }

    case "onyx-gala": {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.28)";
      ctx.shadowBlur = 24 * s;
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.165);
      ctx.bezierCurveTo(w * 0.72, h * 0.03, w * 0.28, h * 0.03, 0, h * 0.165);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.845);
      ctx.bezierCurveTo(w * 0.72, h * 0.98, w * 0.28, h * 0.98, 0, h * 0.845);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(2.6, b * 0.85);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.17);
      ctx.bezierCurveTo(w * 0.72, h * 0.035, w * 0.28, h * 0.035, w, h * 0.17);
      ctx.moveTo(0, h * 0.84);
      ctx.bezierCurveTo(w * 0.72, h * 0.975, w * 0.28, h * 0.975, w, h * 0.84);
      ctx.stroke();

      ctx.strokeStyle = `${accentColor}66`;
      ctx.lineWidth = Math.max(1, b * 0.3);
      ctx.strokeRect(pad, h * 0.135, w - pad * 2, h * 0.73);
      break;
    }

    case "scarlet-silk":
    case "bordeaux": {
      // Rich wide left pleated satin sidebar panel (0..22% width) — zero collision with right text!
      const sideW = w * 0.22;
      const sideGrad = ctx.createLinearGradient(0, 0, sideW, 0);
      sideGrad.addColorStop(0, frameColor);
      sideGrad.addColorStop(0.55, frameColor);
      sideGrad.addColorStop(1, "#0f172a");
      ctx.save();
      ctx.shadowColor = "rgba(15,23,42,0.28)";
      ctx.shadowBlur = 22 * s;
      ctx.fillStyle = sideGrad;
      ctx.fillRect(0, 0, sideW, h);
      ctx.restore();

      // Vertical gold foil divider band
      ctx.fillStyle = gold;
      ctx.fillRect(sideW, 0, Math.max(4, 6 * s), h);

      // Subtle vertical decorative pin-stripe inside satin panel
      ctx.strokeStyle = gold;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = Math.max(1, 1.4 * s);
      ctx.strokeRect(sideW * 0.12, pad * 0.8, sideW * 0.76, h - pad * 1.6);
      ctx.globalAlpha = 1;

      // Clean outer border on right open parchment
      ctx.strokeStyle = `${frameColor}32`;
      ctx.lineWidth = Math.max(1.2, b * 0.32);
      ctx.strokeRect(sideW + pad * 0.7, pad * 0.8, w - sideW - pad * 1.45, h - pad * 1.6);
      break;
    }

    case "editorial": {
      // Sleek left architectural color bar (0..21% width) matching sidebar-silk geometry
      const sideW = w * 0.21;
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, 0, sideW, h);
      ctx.fillStyle = gold;
      ctx.fillRect(sideW, 0, Math.max(4, 5 * s), h);

      // Subtle grid lines inside open white card
      ctx.strokeStyle = `${frameColor}25`;
      ctx.lineWidth = 1.2 * s;
      ctx.strokeRect(sideW + pad * 0.7, pad * 0.85, w - sideW - pad * 1.45, h - pad * 1.7);
      break;
    }

    case "navy-pennant":
    case "varsity":
    case "emerald-fold":
    case "sapphire-arch":
    case "prism": {
      // Dramatic right-side angled corporate geometric accent panel (leaving left 68% spotless!)
      ctx.save();
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(w * 0.78, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.68, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Gold metallic diagonal slice edge
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(4, 6 * s);
      ctx.beginPath();
      ctx.moveTo(w * 0.78, 0);
      ctx.lineTo(w * 0.68, h);
      ctx.stroke();

      // Secondary subtle tinted chevron stripe
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.moveTo(w * 0.745, 0);
      ctx.lineTo(w * 0.78, 0);
      ctx.lineTo(w * 0.68, h);
      ctx.lineTo(w * 0.645, h);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Delicate border on white area
      ctx.strokeStyle = `${frameColor}26`;
      ctx.lineWidth = Math.max(1.1, b * 0.3);
      ctx.strokeRect(pad * 0.8, pad * 0.8, w - pad * 1.6, h - pad * 1.6);
      break;
    }

    case "azure-tide":
    case "cascade":
    case "orbit": {
      // Flowing right-side curved waves for modern tech / online credentials
      ctx.fillStyle = `${accentColor}1c`;
      ctx.beginPath();
      ctx.moveTo(w * 0.72, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.62, h);
      ctx.bezierCurveTo(w * 0.76, h * 0.65, w * 0.62, h * 0.35, w * 0.72, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(w * 0.8, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.72, h);
      ctx.bezierCurveTo(w * 0.84, h * 0.66, w * 0.7, h * 0.34, w * 0.8, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(2, 3 * s);
      ctx.beginPath();
      ctx.moveTo(w * 0.8, 0);
      ctx.bezierCurveTo(w * 0.7, h * 0.34, w * 0.84, h * 0.66, w * 0.72, h);
      ctx.stroke();

      ctx.strokeStyle = `${frameColor}25`;
      ctx.lineWidth = Math.max(1.2, b * 0.32);
      ctx.strokeRect(pad * 0.8, pad * 0.8, w - pad * 1.6, h - pad * 1.6);
      break;
    }

    case "course-midnight":
    case "course-navy":
    case "course-ruby":
    case "course-ocean":
    case "course-merlot":
    case "course-emerald": {
      // Real Coursera/Google-style solid colored top institutional header bar!
      const barH = h * 0.18;
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, 0, w, barH);
      ctx.fillStyle = gold;
      ctx.fillRect(0, barH, w, Math.max(4, 5 * s));

      // Subtle bottom strip
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, h * 0.968, w, h * 0.032);

      // Subtle diagonal sheen inside top header bar
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.05;
      ctx.beginPath();
      ctx.moveTo(w * 0.55, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, barH);
      ctx.lineTo(w * 0.42, barH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Right-side light vertical credential card divider
      ctx.strokeStyle = `${frameColor}1f`;
      ctx.lineWidth = Math.max(1.2, 1.5 * s);
      ctx.beginPath();
      ctx.moveTo(w * 0.72, barH + h * 0.07);
      ctx.lineTo(w * 0.72, h * 0.88);
      ctx.stroke();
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
      const r = h * 0.14;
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

  // Subtle decorative stars header ONLY on centered classic / dark-gala layouts
  if (tpl.layout === "diploma-centered" || tpl.layout === "dark-gala") {
    ctx.fillStyle = gold;
    ctx.font = `400 ${15 * s}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦   ◆   ✦", w * 0.5, h * 0.14);
  }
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
  const tpl = state.template;
  const isDark = Boolean(tpl.isDark);
  const gold = makeGoldGradient(ctx, widthPx * 0.15, 0, widthPx * 0.85, 0);

  drawBackgroundStyle(
    ctx,
    widthPx,
    heightPx,
    tpl,
    state.bgColor,
    state.frameColor,
    state.accentColor,
    state.borderThickness
  );

  // Layout-matched horizontal rule under recipient name & balanced signatory lines
  const recipientLine = state.lines.find((l) => l.id === "recipient");
  const ruleY = ((recipientLine ? recipientLine.y + 6.5 : 57) / 100) * heightPx;

  const sigColor = isDark ? "#f3d57a" : "#1e3a5f";
  const lineStroke = isDark ? "rgba(243,213,122,0.6)" : `${state.frameColor}88`;

  ctx.save();
  ctx.strokeStyle = lineStroke;
  ctx.lineWidth = Math.max(1.1, s * 1.2);

  if (tpl.layout === "sidebar-silk") {
    // Gold underline strictly on open right canvas
    ctx.fillStyle = gold;
    ctx.fillRect(widthPx * 0.28, ruleY, widthPx * 0.44, Math.max(2, 2.5 * s));

    ctx.beginPath();
    ctx.moveTo(widthPx * 0.28, heightPx * 0.805);
    ctx.lineTo(widthPx * 0.47, heightPx * 0.805);
    ctx.moveTo(widthPx * 0.56, heightPx * 0.805);
    ctx.lineTo(widthPx * 0.81, heightPx * 0.805);
    ctx.stroke();

    if (state.showSignature !== false) {
      drawCalligraphicSignature(ctx, widthPx * 0.68, heightPx * 0.768, 128 * s, sigColor);
    }
  } else if (tpl.layout === "modern-left" || tpl.layout === "course-banner") {
    const startX = tpl.layout === "course-banner" ? 0.08 : 0.1;
    ctx.fillStyle = tpl.layout === "course-banner" ? state.accentColor : gold;
    ctx.fillRect(widthPx * startX, ruleY, widthPx * 0.44, Math.max(2, 2.8 * s));

    ctx.beginPath();
    ctx.moveTo(widthPx * startX, heightPx * 0.802);
    ctx.lineTo(widthPx * (startX + 0.2), heightPx * 0.802);
    ctx.moveTo(widthPx * (startX + 0.27), heightPx * 0.802);
    ctx.lineTo(widthPx * (startX + 0.5), heightPx * 0.802);
    ctx.stroke();

    if (state.showSignature !== false) {
      drawCalligraphicSignature(ctx, widthPx * (startX + 0.385), heightPx * 0.765, 130 * s, sigColor);
    }
  } else {
    // Centered diploma, dark-gala, and lk-official
    drawTaperedFlourishRule(ctx, widthPx * 0.5, ruleY, widthPx * 0.21, gold, s);

    ctx.beginPath();
    ctx.moveTo(widthPx * 0.13, heightPx * 0.802);
    ctx.lineTo(widthPx * 0.34, heightPx * 0.802);
    ctx.moveTo(widthPx * 0.66, heightPx * 0.802);
    ctx.lineTo(widthPx * 0.87, heightPx * 0.802);
    ctx.stroke();

    if (state.showSignature !== false) {
      drawCalligraphicSignature(ctx, widthPx * 0.765, heightPx * 0.765, 132 * s, sigColor);
    }
  }
  ctx.restore();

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

  // Optional deterministic QR Verification Stamp
  if (state.showQr) {
    const certIdLine = state.lines.find((l) => l.id === "certId")?.text || tpl.id;
    const qrSize = Math.round(92 * s);
    const qrX =
      tpl.layout === "course-banner"
        ? widthPx * 0.79
        : tpl.layout === "modern-left"
          ? widthPx * 0.79
          : widthPx * 0.84;
    const qrY =
      tpl.layout === "course-banner"
        ? heightPx * 0.62
        : tpl.layout === "modern-left"
          ? heightPx * 0.69
          : heightPx * 0.20;
    drawCredentialQrStamp(
      ctx,
      qrX,
      qrY,
      qrSize,
      certIdLine,
      isDark ? "#f3d57a" : state.frameColor,
      isDark ? "#13213c" : "#ffffff"
    );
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

  // Render structured text lines respecting per-line align / italic / uppercase / spacing
  for (const line of state.lines) {
    const x = (line.x / 100) * widthPx;
    const y = (line.y / 100) * heightPx;
    const maxW = (line.widthPct / 100) * widthPx;
    const sizePx = line.fontSize * s;
    const isReason = line.id === "reason";
    const isOrg = line.id === "org";

    drawFittedTextLine(
      ctx,
      line.uppercase ? line.text.toUpperCase() : line.text,
      x,
      y,
      maxW,
      line.font,
      sizePx,
      line.color,
      line.bold,
      {
        italic: line.italic ?? line.id === "lead",
        align: line.align ?? "center",
        letterSpacingPx:
          line.letterSpacing !== undefined
            ? line.letterSpacing * s
            : isOrg
              ? 3.8 * s
              : 0,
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
