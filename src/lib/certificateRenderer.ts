import { drawFittedTextLine, drawNationalEmblem, drawRibbonBadge } from "./canvasHelpers";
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

function drawLotusCorner(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, r * 0.025);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i / 12) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.14, r * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawLaurelSprig(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, flip: 1 | -1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip, 1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.2, r * 0.03);
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI * 0.65, Math.PI * 1.45);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.7 + i * 0.11);
    const lx = Math.cos(a) * r;
    const ly = Math.sin(a) * r;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(a + 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.09, r * 0.06, r * 0.14, 0, 0, Math.PI * 2);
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
  const b = Math.max(0, borderThickness) * (w / 1120);
  const pad = w * 0.036;

  // Base paper
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  switch (tpl.styleKind) {
    case "onyx-gala": {
      // Dramatic dark angled side bands + gold swooshes
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.22);
      ctx.quadraticCurveTo(w * 0.5, h * 0.05, 0, h * 0.22);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.72);
      ctx.quadraticCurveTo(w * 0.5, h * 0.96, 0, h * 0.72);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(2, b * 0.9);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.22);
      ctx.quadraticCurveTo(w * 0.5, h * 0.06, w, h * 0.22);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, h * 0.73);
      ctx.quadraticCurveTo(w * 0.5, h * 0.96, w, h * 0.73);
      ctx.stroke();
      break;
    }
    case "navy-pennant":
    case "varsity": {
      // Top-left diagonal pennant ribbon + bottom-right sweep
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.22, 0);
      ctx.lineTo(0, h * 0.34);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w * 0.74, h);
      ctx.quadraticCurveTo(w * 0.92, h * 0.85, w, h * 0.62);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(2, b * 0.75);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

      // Left vertical hanging pennant
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(pad * 1.6, 0);
      ctx.lineTo(pad * 3.1, 0);
      ctx.lineTo(pad * 3.1, h * 0.38);
      ctx.lineTo(pad * 2.35, h * 0.32);
      ctx.lineTo(pad * 1.6, h * 0.38);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "scarlet-silk":
    case "bordeaux": {
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.19, 0);
      ctx.quadraticCurveTo(w * 0.11, h * 0.5, w * 0.24, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(3, b * 1.4);
      ctx.beginPath();
      ctx.moveTo(w * 0.19, 0);
      ctx.quadraticCurveTo(w * 0.11, h * 0.5, w * 0.24, h);
      ctx.stroke();

      ctx.lineWidth = Math.max(1.5, b * 0.45);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "azure-tide":
    case "course-ocean": {
      ctx.fillStyle = `${accentColor}26`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.16);
      ctx.bezierCurveTo(w * 0.72, h * 0.02, w * 0.3, h * 0.28, 0, h * 0.14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, h * 0.8);
      ctx.bezierCurveTo(w * 0.72, h * 0.96, w * 0.28, h * 0.74, 0, h * 0.84);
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
      ctx.fillRect(0, 0, w, h * 0.12);
      ctx.fillRect(0, h * 0.92, w, h * 0.08);
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, h * 0.12, w, Math.max(3, b * 0.6));
      ctx.fillRect(0, h * 0.915, w, Math.max(3, b * 0.5));
      ctx.strokeStyle = `${accentColor}88`;
      ctx.lineWidth = Math.max(1.5, b * 0.4);
      ctx.strokeRect(pad, h * 0.16, w - pad * 2, h * 0.71);
      break;
    }
    case "lotus": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2, b * 0.65);
      ctx.strokeRect(pad * 0.7, pad * 0.7, w - pad * 1.4, h - pad * 1.4);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1, b * 0.3);
      ctx.strokeRect(pad * 1.15, pad * 1.15, w - pad * 2.3, h - pad * 2.3);
      const r = h * 0.18;
      drawLotusCorner(ctx, pad * 0.8, pad * 0.8, r, frameColor);
      drawLotusCorner(ctx, w - pad * 0.8, pad * 0.8, r, frameColor);
      drawLotusCorner(ctx, pad * 0.8, h - pad * 0.8, r, frameColor);
      drawLotusCorner(ctx, w - pad * 0.8, h - pad * 0.8, r, frameColor);
      break;
    }
    case "royal-lace":
    case "golden-filigree":
    case "royal-scroll": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.5, b * 0.9);
      ctx.strokeRect(pad * 0.75, pad * 0.75, w - pad * 1.5, h - pad * 1.5);
      ctx.setLineDash([8, 5]);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1.5, b * 0.45);
      ctx.strokeRect(pad * 1.25, pad * 1.25, w - pad * 2.5, h - pad * 2.5);
      ctx.setLineDash([]);
      // Scalloped inner corner arcs
      const cr = h * 0.11;
      for (const [cx, cy] of [
        [pad * 1.25, pad * 1.25],
        [w - pad * 1.25, pad * 1.25],
        [pad * 1.25, h - pad * 1.25],
        [w - pad * 1.25, h - pad * 1.25],
      ]) {
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(cx, cy, cr * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = frameColor;
        ctx.beginPath();
        ctx.arc(cx, cy, cr * 0.65, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case "jubilee":
    case "botanical": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2, b * 0.75);
      ctx.strokeRect(pad * 0.8, pad * 0.8, w - pad * 1.6, h - pad * 1.6);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1, b * 0.35);
      ctx.strokeRect(pad * 1.2, pad * 1.2, w - pad * 2.4, h - pad * 2.4);
      // Leaf accents at middle left & right
      drawLaurelSprig(ctx, pad * 2.6, h * 0.5, h * 0.24, accentColor, 1);
      drawLaurelSprig(ctx, w - pad * 2.6, h * 0.5, h * 0.24, accentColor, -1);
      break;
    }
    case "emerald-fold":
    case "sapphire-arch":
    case "prism": {
      // Geometric corner facets
      ctx.fillStyle = frameColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.18, 0);
      ctx.lineTo(0, h * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w * 0.82, h);
      ctx.lineTo(w, h * 0.72);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = `${accentColor}44`;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.28);
      ctx.lineTo(w * 0.12, 0);
      ctx.lineTo(w * 0.25, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1.5, b * 0.5);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "cascade":
    case "orbit": {
      ctx.strokeStyle = `${accentColor}30`;
      ctx.lineWidth = Math.max(14, b * 3);
      ctx.beginPath();
      ctx.arc(w * 0.08, h * 0.15, h * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.94, h * 0.88, h * 0.38, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2, b * 0.65);
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      break;
    }
    case "laurel":
    case "rose-laurel": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.5, b * 0.75);
      ctx.strokeRect(pad * 0.8, pad * 0.8, w - pad * 1.6, h - pad * 1.6);
      drawLaurelSprig(ctx, w * 0.18, h * 0.55, h * 0.26, accentColor, 1);
      drawLaurelSprig(ctx, w * 0.82, h * 0.55, h * 0.26, accentColor, -1);
      break;
    }
    case "art-deco":
    case "deco-diamonds": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2, b * 0.8);
      ctx.strokeRect(pad * 0.8, pad * 0.8, w - pad * 1.6, h - pad * 1.6);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1.5, b * 0.45);
      ctx.strokeRect(pad * 1.35, pad * 1.35, w - pad * 2.7, h - pad * 2.7);
      // Diamond corners
      const ds = pad * 0.55;
      for (const [cx, cy] of [
        [pad * 0.8, pad * 0.8],
        [w - pad * 0.8, pad * 0.8],
        [pad * 0.8, h - pad * 0.8],
        [w - pad * 0.8, h - pad * 0.8],
      ]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = frameColor;
        ctx.fillRect(-ds / 2, -ds / 2, ds, ds);
        ctx.restore();
      }
      break;
    }
    case "editorial": {
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, 0, pad * 1.1, h);
      ctx.fillStyle = accentColor;
      ctx.fillRect(pad * 1.1, 0, Math.max(3, b * 0.6), h);
      ctx.strokeStyle = `${frameColor}33`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pad * 1.8, pad, w - pad * 2.6, h - pad * 2);
      break;
    }
    case "fine-lines": {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(1.5, b * 0.45);
      ctx.strokeRect(pad * 0.8, pad * 0.8, w - pad * 1.6, h - pad * 1.6);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1, b * 0.28);
      ctx.strokeRect(pad * 1.2, pad * 1.2, w - pad * 2.4, h - pad * 2.4);
      break;
    }
    case "classic-corners":
    default: {
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = Math.max(2.5, b * 0.85);
      ctx.strokeRect(pad * 0.7, pad * 0.7, w - pad * 1.4, h - pad * 1.4);

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1.5, b * 0.4);
      ctx.strokeRect(pad * 1.1, pad * 1.1, w - pad * 2.2, h - pad * 2.2);

      // Bold square corner blocks + gold diagonal accents
      const sq = pad * 0.85;
      ctx.fillStyle = frameColor;
      ctx.fillRect(pad * 0.7 - sq * 0.2, pad * 0.7 - sq * 0.2, sq, sq);
      ctx.fillRect(w - pad * 0.7 - sq * 0.8, pad * 0.7 - sq * 0.2, sq, sq);
      ctx.fillRect(pad * 0.7 - sq * 0.2, h - pad * 0.7 - sq * 0.8, sq, sq);
      ctx.fillRect(w - pad * 0.7 - sq * 0.8, h - pad * 0.7 - sq * 0.8, sq, sq);

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(2, b * 0.5);
      const diag = h * 0.14;
      ctx.beginPath();
      ctx.moveTo(pad * 1.1, pad * 1.1 + diag);
      ctx.lineTo(pad * 1.1 + diag, pad * 1.1);
      ctx.moveTo(w - pad * 1.1, pad * 1.1 + diag);
      ctx.lineTo(w - pad * 1.1 - diag, pad * 1.1);
      ctx.moveTo(pad * 1.1, h - pad * 1.1 - diag);
      ctx.lineTo(pad * 1.1 + diag, h - pad * 1.1);
      ctx.moveTo(w - pad * 1.1, h - pad * 1.1 - diag);
      ctx.lineTo(w - pad * 1.1 - diag, h - pad * 1.1);
      ctx.stroke();

      // Three decorative dots at top center
      ctx.fillStyle = frameColor;
      for (const ox of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.arc(w / 2 + ox * (w / 1120), h * 0.135, 3.5 * (w / 1120), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }

  // Signature lines under Date & Signature
  ctx.strokeStyle = `${frameColor}80`;
  ctx.lineWidth = Math.max(1.2, w / 900);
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
  heightPx = 792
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

  // Emblem or uploaded logo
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

  // Ribbon badge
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
