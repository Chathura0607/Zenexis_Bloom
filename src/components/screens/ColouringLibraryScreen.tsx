"use client";

import React, { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { printCanvasOnA4 } from "@/lib/canvasHelpers";
import { Download, Eye, Printer, Search, Upload, X } from "lucide-react";

interface ColouringLibraryScreenProps {
  isTrial: boolean;
  onRequestUpgrade: (reason: string) => void;
}

interface ColouringSheet {
  id: string;
  title: string;
  titleSi: string;
  grade: "Grade 1" | "Grade 2" | "Grade 3" | "Grade 4" | "Additional pictures";
  lesson: string;
  svgBody: string;
}

function makeLineArtSvg(body: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220" fill="none" stroke="#111827" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect width="300" height="220" fill="#ffffff"/>${body}</svg>`
  )}`;
}

const LINE_MOTIFS: { lesson: string; title: string; titleSi: string; svg: string }[] = [
  {
    lesson: "Our home",
    title: "Village House & Garden",
    titleSi: "අපේ නිවස",
    svg: `<path d="M55 110 L150 40 L245 110 Z"/><rect x="75" y="110" width="150" height="85"/><rect x="130" y="140" width="40" height="55"/><rect x="92" y="132" width="26" height="24"/><rect x="182" y="132" width="26" height="24"/><circle cx="245" cy="48" r="20"/>`,
  },
  {
    lesson: "School",
    title: "School Bag & Books",
    titleSi: "පාසල් බෑගය සහ පොත්",
    svg: `<rect x="85" y="65" width="130" height="125" rx="22"/><path d="M120 65 V45 C120 32 180 32 180 45 V65"/><rect x="108" y="115" width="84" height="50" rx="8"/><path d="M85 95 H215"/>`,
  },
  {
    lesson: "Animals in the garden",
    title: "Garden Butterfly",
    titleSi: "සමනලයා",
    svg: `<ellipse cx="150" cy="115" rx="10" ry="52"/><circle cx="150" cy="54" r="11"/><path d="M144 45 L130 24 M156 45 L170 24"/><path d="M140 85 C85 40 48 88 92 120 C58 145 96 188 140 140"/><path d="M160 85 C215 40 252 88 208 120 C242 145 204 188 160 140"/><circle cx="102" cy="92" r="12"/><circle cx="198" cy="92" r="12"/>`,
  },
  {
    lesson: "Plants around us",
    title: "Blooming Flower Pot",
    titleSi: "මල් පෝච්චිය",
    svg: `<polygon points="105,135 195,135 180,195 120,195"/><path d="M150 135 V78"/><circle cx="150" cy="64" r="14"/><circle cx="150" cy="36" r="14"/><circle cx="176" cy="56" r="14"/><circle cx="166" cy="84" r="14"/><circle cx="134" cy="84" r="14"/><circle cx="124" cy="56" r="14"/><path d="M150 118 Q182 106 186 122 Q165 130 150 118"/>`,
  },
  {
    lesson: "Playing with water",
    title: "Paper Boat on Waves",
    titleSi: "කඩදාසි බෝට්ටුව",
    svg: `<polygon points="60,125 240,125 210,168 90,168"/><polygon points="150,42 150,125 88,125"/><polygon points="150,55 212,125 150,125"/><path d="M30 185 Q65 170 100 185 T170 185 T240 185 T280 185"/>`,
  },
  {
    lesson: "Transport",
    title: "School Bus",
    titleSi: "පාසල් බස් රථය",
    svg: `<rect x="40" y="65" width="220" height="95" rx="16"/><rect x="60" y="82" width="40" height="32" rx="4"/><rect x="112" y="82" width="40" height="32" rx="4"/><rect x="164" y="82" width="40" height="32" rx="4"/><rect x="216" y="82" width="32" height="44" rx="4"/><circle cx="90" cy="164" r="20"/><circle cx="210" cy="164" r="20"/>`,
  },
  {
    lesson: "Healthy food",
    title: "Fresh Fruit Basket",
    titleSi: "පළතුරු කූඩය",
    svg: `<path d="M65 115 H235 L212 182 H88 Z"/><path d="M90 115 C90 55 210 55 210 115"/><circle cx="120" cy="100" r="22"/><circle cx="165" cy="96" r="24"/><circle cx="195" cy="104" r="18"/>`,
  },
  {
    lesson: "Sky & weather",
    title: "Sun, Clouds & Rainbow",
    titleSi: "හිරු සහ දේදුන්න",
    svg: `<path d="M55 165 A95 95 0 0 1 245 165"/><path d="M78 165 A72 72 0 0 1 222 165"/><circle cx="235" cy="54" r="22"/><path d="M50 165 C35 165 30 142 50 138 C55 120 85 122 92 138 C110 140 110 165 92 165 Z"/>`,
  },
];

const GRADES: ColouringSheet["grade"][] = ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Additional pictures"];

const ALL_SHEETS: ColouringSheet[] = Array.from({ length: 80 }, (_, idx) => {
  const motif = LINE_MOTIFS[idx % LINE_MOTIFS.length];
  const grade = GRADES[idx % GRADES.length];
  return {
    id: `col-${idx + 1}`,
    title: `${motif.title} · Sheet ${idx + 1}`,
    titleSi: motif.titleSi,
    grade,
    lesson: motif.lesson,
    svgBody: makeLineArtSvg(motif.svg),
  };
});

export function ColouringLibraryScreen({ isTrial, onRequestUpgrade }: ColouringLibraryScreenProps) {
  const [gradeFilter, setGradeFilter] = useState<string>("All sheets");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(24);
  const [previewSheet, setPreviewSheet] = useState<ColouringSheet | null>(null);
  const [customSourceUrl, setCustomSourceUrl] = useState("");
  const [customOutlineUrl, setCustomOutlineUrl] = useState("");
  const [edgeThreshold, setEdgeThreshold] = useState(38);

  const convertToLineArt = (src: string, thresh: number) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(60, Math.round(img.width * scale));
      const h = Math.max(60, Math.round(img.height * scale));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const id = ctx.getImageData(0, 0, w, h);
      const srcData = id.data;
      const gray = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        gray[i] = 0.299 * srcData[i * 4] + 0.587 * srcData[i * 4 + 1] + 0.114 * srcData[i * 4 + 2];
      }
      const out = ctx.createImageData(w, h);
      // Clean Sobel edge detector for crisp printable colouring-page outlines
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          const gx =
            -gray[(y - 1) * w + (x - 1)] + gray[(y - 1) * w + (x + 1)] -
            2 * gray[y * w + (x - 1)] + 2 * gray[y * w + (x + 1)] -
            gray[(y + 1) * w + (x - 1)] + gray[(y + 1) * w + (x + 1)];
          const gy =
            -gray[(y - 1) * w + (x - 1)] - 2 * gray[(y - 1) * w + x] - gray[(y - 1) * w + (x + 1)] +
            gray[(y + 1) * w + (x - 1)] + 2 * gray[(y + 1) * w + x] + gray[(y + 1) * w + (x + 1)];
          const mag = Math.sqrt(gx * gx + gy * gy);
          const v = mag > thresh ? 22 : 255;
          const o = idx * 4;
          out.data[o] = v;
          out.data[o + 1] = v;
          out.data[o + 2] = v;
          out.data[o + 3] = 255;
        }
      }
      ctx.putImageData(out, 0, 0);
      setCustomOutlineUrl(c.toDataURL("image/png"));
    };
    img.src = src;
  };

  const handleDownloadPdf = (imgUrl: string, title: string) => {
    if (isTrial) {
      onRequestUpgrade("Saving colouring sheet PDF requires Full Access");
      return;
    }
    const img = new Image();
    img.onload = () => {
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      pdf.setFontSize(14);
      pdf.text(title, 105, 18, { align: "center" });
      pdf.setFontSize(10);
      pdf.text("Name: ___________________________   Grade / Date: _______________", 15, 29);
      const maxW = 180;
      const maxH = 235;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      let dw = maxW;
      let dh = dw / aspect;
      if (dh > maxH) {
        dh = maxH;
        dw = dh * aspect;
      }
      const c = document.createElement("canvas");
      c.width = img.naturalWidth || 900;
      c.height = img.naturalHeight || 660;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      pdf.addImage(c.toDataURL("image/png"), "PNG", (210 - dw) / 2, 38, dw, dh);
      pdf.save(`${title.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`);
    };
    img.src = imgUrl;
  };

  const filtered = useMemo(() => {
    let list = ALL_SHEETS;
    if (gradeFilter !== "All sheets") {
      list = list.filter((s) => s.grade === gradeFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.lesson.toLowerCase().includes(q) ||
          s.titleSi.includes(query)
      );
    }
    return list;
  }, [gradeFilter, query]);

  const handlePrint = (sheet: ColouringSheet) => {
    if (isTrial) {
      onRequestUpgrade("Printing colouring sheets requires Full Access");
      return;
    }
    setPreviewSheet(sheet);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 1240;
      c.height = 1754;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.font = '700 32px "Noto Sans Sinhala", "Inter", Arial, sans-serif';
      ctx.fillText(sheet.title, c.width / 2, 90);
      ctx.font = '500 20px "Inter", Arial, sans-serif';
      ctx.fillStyle = "#475569";
      ctx.fillText("Name: ___________________________   Grade / Date: _______________", c.width / 2, 148);
      const maxW = 1080;
      const maxH = 1420;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      let dw = maxW;
      let dh = dw / aspect;
      if (dh > maxH) {
        dh = maxH;
        dw = dh * aspect;
      }
      ctx.drawImage(img, (c.width - dw) / 2, 200, dw, dh);
      printCanvasOnA4(c, "portrait");
    };
    img.src = makeLineArtSvg(sheet.svgBody);
  };

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">ENVIRONMENT PICTURE SHEETS</p>
          <h1 className="text-xl font-extrabold mt-0.5">Picture Colouring Library</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Grade 1–4 Environment syllabus & additional line-art colouring sheets ready for A4 printing
          </p>
        </div>
      </div>

      {/* On-Device Photo -> Colouring Outline Converter */}
      <div className="no-print rounded-2xl bg-gradient-to-r from-emerald-50 to-sky-50 dark:from-emerald-950/30 dark:to-sky-950/30 border border-emerald-200 dark:border-emerald-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              ON-DEVICE AI-FREE CONVERTER
            </p>
            <h2 className="text-base font-extrabold mt-0.5">Photo → Colouring Page Outline</h2>
            <p className="text-xs text-[var(--muted)]">
              Upload any cartoon, animal, or photo — converts cleanly into black-on-white printable line art.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload photo
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const url = String(reader.result || "");
                  setCustomSourceUrl(url);
                  convertToLineArt(url, edgeThreshold);
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
        </div>

        {customSourceUrl && (
          <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-4 items-center">
            <div className="grid grid-cols-2 gap-3 bg-white rounded-xl p-3 border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={customSourceUrl} alt="Original" className="max-h-48 mx-auto object-contain rounded" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {customOutlineUrl && <img src={customOutlineUrl} alt="Colouring outline" className="max-h-48 mx-auto object-contain rounded border border-slate-100" />}
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold">Line detail threshold</span>
                  <span className="font-mono">{edgeThreshold}</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={95}
                  value={edgeThreshold}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setEdgeThreshold(v);
                    convertToLineArt(customSourceUrl, v);
                  }}
                  className="w-full accent-[var(--primary-blue)]"
                />
              </div>
              {customOutlineUrl && (
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(customOutlineUrl, "custom-colouring-page")}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Save Colouring A4 PDF
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by lesson or sheet (School, Our home, Animals)..."
            className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-9 pr-3 text-xs outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["All sheets", ...GRADES].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGradeFilter(g)}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                gradeFilter === g ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--surface-input)] text-[var(--muted)]"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.slice(0, limit).map((sheet) => (
          <div
            key={sheet.id}
            className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3"
          >
            <div className="bg-white rounded-xl border border-slate-200 p-2 h-36 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sheet.svgBody} alt={sheet.title} className="max-h-full max-w-full object-contain" />
            </div>
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-[var(--brand-soft)] text-[var(--brand-dark)] text-[10px] font-bold">
                {sheet.grade} · {sheet.lesson}
              </span>
              <p className="text-xs font-bold mt-1">{sheet.title}</p>
              <p className="text-[11px] text-[var(--muted)]">{sheet.titleSi}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPreviewSheet(sheet)}
                className="flex-1 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </button>
              <button
                type="button"
                onClick={() => handlePrint(sheet)}
                className="flex-1 py-1.5 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print sheet
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length > limit && (
        <div className="no-print text-center">
          <button
            type="button"
            onClick={() => setLimit((l) => l + 24)}
            className="px-5 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface)] text-xs font-bold cursor-pointer"
          >
            Show more sheets ({filtered.length - limit} more)
          </button>
        </div>
      )}

      {/* Preview / Printable A4 Modal */}
      {previewSheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white text-slate-900 p-6 shadow-2xl relative print-only-sheet">
            <button
              type="button"
              onClick={() => setPreviewSheet(null)}
              className="no-print absolute right-4 top-4 p-1.5 rounded-lg hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="border-b pb-3 mb-4 flex justify-between items-end">
              <div>
                <p className="text-xs font-bold uppercase text-emerald-700">{previewSheet.grade} · {previewSheet.lesson}</p>
                <h3 className="text-lg font-extrabold">{previewSheet.title} ({previewSheet.titleSi})</h3>
              </div>
              <p className="text-xs text-slate-500">Name: ________________________</p>
            </div>
            <div className="flex justify-center py-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewSheet.svgBody} alt={previewSheet.title} className="w-full max-h-[420px] object-contain" />
            </div>
            <div className="no-print flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => handleDownloadPdf(previewSheet.svgBody, previewSheet.title)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Save A4 PDF
              </button>
              <button
                type="button"
                onClick={() => handlePrint(previewSheet)}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print A4 Sheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
