"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { downloadCanvasPng } from "@/lib/canvasHelpers";
import { exportCvToPdf, printCvPages, renderCvPages } from "@/lib/cvRenderer";
import {
  CV_ACCENT_SWATCHES,
  CV_CATEGORIES,
  CV_FONT_OPTIONS,
  CV_LAYOUT_LABELS,
  CV_SAMPLE_PORTRAITS,
  CV_SAMPLE_PRESETS,
  CV_TEMPLATES_60,
  CvLayoutKind,
  CvTemplateDef,
  computeCvScore,
  createBlankCv,
} from "@/lib/cvTemplatesData";
import { CVData } from "@/lib/types";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  LayoutTemplate,
  PenTool,
  Plus,
  Printer,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  User,
  Briefcase,
  GraduationCap,
  Palette,
  AlertCircle,
} from "lucide-react";

interface CvBuilderScreenProps {
  savedCvs: CVData[];
  isTrial: boolean;
  onSaveCv: (cv: CVData) => void;
  onDeleteCv?: (id: string) => void;
  onRequestUpgrade: (reason: string) => void;
}

type EditorTab = "templates" | "personal" | "edu" | "exp" | "extras" | "style";

function TemplateWireframe({ tpl }: { tpl: CvTemplateDef }) {
  const { layout, accent, secondary } = tpl;
  return (
    <div className="w-full aspect-[210/280] rounded-lg overflow-hidden bg-white border border-slate-200 shadow-xs relative">
      {layout === "curved-photo" && (
        <div className="w-full h-full flex flex-col">
          <div className="relative h-[30%] overflow-hidden">
            <div className="w-full h-[85%] rounded-br-[60%]" style={{ backgroundColor: accent }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/art/cv-sample-male.jpg"
              alt=""
              className="w-8 h-8 rounded-full object-cover object-top border-2 border-white shadow-sm absolute left-2 top-2"
            />
            <div className="absolute left-11 right-2 top-2.5 space-y-1">
              <div className="h-1.5 w-4/5 bg-white rounded-full" />
              <div className="h-0.5 w-3/5 bg-white/80 rounded-full" />
            </div>
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="grid grid-cols-3 gap-1">
              <div className="h-1 bg-slate-200 rounded-full" />
              <div className="h-1 bg-slate-200 rounded-full" />
              <div className="h-1 bg-slate-200 rounded-full" />
            </div>
            <div className="h-px w-full bg-slate-200 my-0.5" />
            <div className="h-1 w-2/5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-5/6 bg-slate-200 rounded-full" />
            <div className="grid grid-cols-2 gap-1 mt-1">
              <div className="h-2.5 bg-slate-100 rounded-xs" />
              <div className="h-2.5 bg-slate-100 rounded-xs" />
            </div>
          </div>
        </div>
      )}

      {layout === "arch-photo" && (
        <div className="w-full h-full flex flex-col">
          <div className="h-[34%] p-1.5 flex items-end gap-1.5 border-b" style={{ backgroundColor: secondary, borderColor: accent }}>
            <div className="w-8 h-10 rounded-t-full overflow-hidden border-2 border-white shadow-xs shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/cv-sample-female.jpg" alt="" className="w-full h-full object-cover object-top" />
            </div>
            <div className="flex-1 space-y-1 pb-1">
              <div className="h-1.5 w-8 rounded-full" style={{ backgroundColor: accent }} />
              <div className="h-1.5 w-full bg-slate-800 rounded-full" />
              <div className="h-0.5 w-4/5 bg-slate-400 rounded-full" />
              <div className="h-0.5 w-3/5 bg-slate-400 rounded-full" />
            </div>
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-1 w-2/5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-11/12 bg-slate-200 rounded-full" />
            <div className="h-1 w-2/5 rounded-full mt-1" style={{ backgroundColor: accent }} />
            <div className="grid grid-cols-2 gap-1">
              <div className="h-2.5 bg-slate-100 rounded-xs" />
              <div className="h-2.5 bg-slate-100 rounded-xs" />
            </div>
          </div>
        </div>
      )}

      {layout === "editorial-photo" && (
        <div className="w-full h-full flex flex-col">
          <div className="h-[34%] flex border-b-2" style={{ borderColor: accent }}>
            <div className="w-[36%] h-full overflow-hidden shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/cv-sample-male.jpg" alt="" className="w-full h-full object-cover object-top" />
            </div>
            <div className="flex-1 p-1.5 flex flex-col justify-center gap-1" style={{ backgroundColor: accent }}>
              <div className="h-1.5 w-4/5 bg-white rounded-full" />
              <div className="h-0.5 w-3/5 bg-white/75 rounded-full" />
              <div className="h-px w-full bg-white/30 my-0.5" />
              <div className="h-0.5 w-full bg-white/60 rounded-full" />
              <div className="h-0.5 w-2/3 bg-white/60 rounded-full" />
            </div>
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-1 w-2/5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-5/6 bg-slate-200 rounded-full" />
            <div className="grid grid-cols-2 gap-1 mt-1">
              <div className="h-2.5 bg-slate-100 rounded-xs" />
              <div className="h-2.5 bg-slate-100 rounded-xs" />
            </div>
          </div>
        </div>
      )}

      {layout === "card-photo" && (
        <div className="w-full h-full flex flex-col">
          <div className="relative h-[34%] px-1.5 pt-2">
            <div className="absolute inset-x-0 top-0 h-[62%]" style={{ backgroundColor: accent }} />
            <div className="relative z-10 h-full bg-white rounded-md border border-slate-200 shadow-xs p-1 flex items-center gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/art/cv-sample-female.jpg"
                alt=""
                className={`w-7 h-7 object-cover object-top border border-white shadow-xs shrink-0 ${
                  tpl.photoShape === "circle" ? "rounded-full" : "rounded-md"
                }`}
              />
              <div className="flex-1 space-y-1">
                <div className="h-1.5 w-4/5 bg-slate-800 rounded-full" />
                <div className="h-0.5 w-3/5 rounded-full" style={{ backgroundColor: accent }} />
                <div className="h-0.5 w-full bg-slate-200 rounded-full" />
              </div>
            </div>
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-1 w-2/5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-4/5 bg-slate-200 rounded-full" />
            <div className="grid grid-cols-2 gap-1 mt-1">
              <div className="h-2.5 bg-slate-100 rounded-xs" />
              <div className="h-2.5 bg-slate-100 rounded-xs" />
            </div>
          </div>
        </div>
      )}

      {layout === "offset-photo" && (
        <div className="w-full h-full flex flex-col">
          <div className="h-1 w-full" style={{ backgroundColor: accent }} />
          <div className="h-[31%] p-1.5 flex items-center justify-between gap-1 border-b border-slate-200">
            <div className="flex items-start gap-1 flex-1">
              <div className="w-1 h-7 rounded-full shrink-0" style={{ backgroundColor: accent }} />
              <div className="space-y-1 flex-1">
                <div className="h-1.5 w-4/5 bg-slate-900 rounded-full" />
                <div className="h-0.5 w-3/5 rounded-full" style={{ backgroundColor: accent }} />
                <div className="h-0.5 w-full bg-slate-300 rounded-full" />
              </div>
            </div>
            <div className="relative w-7 h-8 shrink-0 mr-1">
              <div className="absolute inset-0 translate-x-0.5 translate-y-0.5 rounded-xs" style={{ backgroundColor: accent }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/cv-sample-male.jpg" alt="" className="relative w-full h-full object-cover object-top rounded-xs border border-white" />
            </div>
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-1 w-2/5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-5/6 bg-slate-200 rounded-full" />
            <div className="grid grid-cols-2 gap-1 mt-1">
              <div className="h-2.5 bg-slate-100 rounded-xs" />
              <div className="h-2.5 bg-slate-100 rounded-xs" />
            </div>
          </div>
        </div>
      )}

      {layout === "sidebar" && (
        <div className="w-full h-full flex">
          <div className="w-[33%] h-full p-1.5 flex flex-col gap-1" style={{ backgroundColor: accent }}>
            <div className={`w-6 h-6 mx-auto bg-white/85 ${tpl.photoShape === "circle" ? "rounded-full" : "rounded-sm"}`} />
            <div className="h-1 w-full bg-white/50 rounded-full mt-1" />
            <div className="h-0.5 w-4/5 bg-white/35 rounded-full" />
            <div className="h-0.5 w-3/4 bg-white/35 rounded-full" />
            <div className="h-1 w-2/3 bg-white/50 rounded-full mt-1.5" />
            <div className="h-0.5 w-full bg-white/30 rounded-full" />
            <div className="h-0.5 w-4/5 bg-white/30 rounded-full" />
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-1.5 w-4/5 bg-slate-800 rounded-full" />
            <div className="h-0.5 w-1/2 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-px w-full bg-slate-200 my-0.5" />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-11/12 bg-slate-200 rounded-full" />
            <div className="h-1 w-1/3 rounded-full mt-1.5" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-5/6 bg-slate-200 rounded-full" />
            <div className="h-1 w-1/3 rounded-full mt-1.5" style={{ backgroundColor: accent }} />
            <div className="grid grid-cols-2 gap-1 mt-0.5">
              <div className="h-2 bg-slate-100 rounded-xs" />
              <div className="h-2 bg-slate-100 rounded-xs" />
            </div>
          </div>
        </div>
      )}

      {layout === "sidebar-right" && (
        <div className="w-full h-full flex">
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-1.5 w-4/5 bg-slate-800 rounded-full" />
            <div className="h-0.5 w-1/2 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-px w-full bg-slate-200 my-0.5" />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-10/12 bg-slate-200 rounded-full" />
            <div className="h-1 w-2/5 rounded-full mt-1.5" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-3/4 bg-slate-200 rounded-full" />
            <div className="h-1 w-2/5 rounded-full mt-1.5" style={{ backgroundColor: accent }} />
            <div className="grid grid-cols-2 gap-1">
              <div className="h-2 bg-slate-100 rounded-xs" />
              <div className="h-2 bg-slate-100 rounded-xs" />
            </div>
          </div>
          <div className="w-[33%] h-full p-1.5 flex flex-col gap-1" style={{ backgroundColor: accent }}>
            <div className={`w-6 h-6 mx-auto bg-white/85 ${tpl.photoShape === "circle" ? "rounded-full" : "rounded-sm"}`} />
            <div className="h-1 w-full bg-white/50 rounded-full mt-1" />
            <div className="h-0.5 w-4/5 bg-white/35 rounded-full" />
            <div className="h-1 w-2/3 bg-white/50 rounded-full mt-1.5" />
            <div className="h-0.5 w-full bg-white/30 rounded-full" />
          </div>
        </div>
      )}

      {layout === "top-bar" && (
        <div className="w-full h-full flex flex-col">
          <div className="h-[24%] p-1.5 flex items-center justify-between" style={{ backgroundColor: accent }}>
            <div className="space-y-1 flex-1 pr-1">
              <div className="h-1.5 w-4/5 bg-white rounded-full" />
              <div className="h-0.5 w-3/5 bg-white/75 rounded-full" />
              <div className="h-0.5 w-full bg-white/45 rounded-full" />
            </div>
            <div className={`w-5 h-5 shrink-0 bg-white/90 ${tpl.photoShape === "circle" ? "rounded-full" : "rounded-sm"}`} />
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-1 w-1/3 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-5/6 bg-slate-200 rounded-full" />
            <div className="h-1 w-2/5 rounded-full mt-1" style={{ backgroundColor: accent }} />
            <div className="grid grid-cols-2 gap-1">
              <div className="h-2.5 bg-slate-100 rounded-xs" />
              <div className="h-2.5 bg-slate-100 rounded-xs" />
            </div>
            <div className="flex gap-1 mt-1">
              <div className="h-2 w-6 rounded-full" style={{ backgroundColor: secondary }} />
              <div className="h-2 w-5 rounded-full" style={{ backgroundColor: secondary }} />
            </div>
          </div>
        </div>
      )}

      {layout === "split-header" && (
        <div className="w-full h-full flex flex-col">
          <div className="h-[24%] flex border-b-2" style={{ borderColor: accent }}>
            <div className="w-[30%] h-full flex items-center justify-center" style={{ backgroundColor: accent }}>
              <div className={`w-5 h-5 bg-white/90 ${tpl.photoShape === "circle" ? "rounded-full" : "rounded-sm"}`} />
            </div>
            <div className="flex-1 p-1.5 flex flex-col justify-center gap-1" style={{ backgroundColor: secondary }}>
              <div className="h-1.5 w-4/5 bg-slate-900 rounded-full" />
              <div className="h-0.5 w-3/5 rounded-full" style={{ backgroundColor: accent }} />
              <div className="h-0.5 w-full bg-slate-400/60 rounded-full" />
            </div>
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-1 w-1/3 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-1 w-2/5 rounded-full mt-1" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-5/6 bg-slate-200 rounded-full" />
            <div className="grid grid-cols-2 gap-1 mt-0.5">
              <div className="h-2.5 bg-slate-100 rounded-xs" />
              <div className="h-2.5 bg-slate-100 rounded-xs" />
            </div>
          </div>
        </div>
      )}

      {layout === "executive" && (
        <div className="w-full h-full flex flex-col">
          <div className="h-1.5 w-full" style={{ backgroundColor: accent }} />
          <div className="p-1.5 flex flex-col items-center gap-1 border-b" style={{ borderColor: accent }}>
            <div className={`w-4 h-4 bg-slate-200 border ${tpl.photoShape === "circle" ? "rounded-full" : "rounded-sm"}`} style={{ borderColor: accent }} />
            <div className="h-1.5 w-3/4 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-1/2 bg-slate-500 rounded-full" />
          </div>
          <div className="flex-1 p-1.5 flex flex-col gap-1">
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-1 w-2/5 rounded-full mt-1" style={{ backgroundColor: accent }} />
            <div className="h-0.5 w-full bg-slate-200 rounded-full" />
            <div className="h-0.5 w-4/5 bg-slate-200 rounded-full" />
            <div className="h-1 w-2/5 rounded-full mt-1" style={{ backgroundColor: accent }} />
            <div className="grid grid-cols-2 gap-1">
              <div className="h-2.5 bg-slate-100 rounded-xs" />
              <div className="h-2.5 bg-slate-100 rounded-xs" />
            </div>
          </div>
        </div>
      )}

      {layout === "classic" && (
        <div className="w-full h-full p-1.5 flex flex-col gap-1">
          <div className="flex items-start justify-between pb-1 border-b-2" style={{ borderColor: accent }}>
            <div className="space-y-1 flex-1 pr-1">
              <div className="h-1.5 w-4/5 rounded-full" style={{ backgroundColor: accent }} />
              <div className="h-0.5 w-1/2 bg-slate-600 rounded-full" />
              <div className="h-0.5 w-full bg-slate-300 rounded-full" />
            </div>
            <div className={`w-5 h-6 shrink-0 bg-slate-100 border ${tpl.photoShape === "circle" ? "rounded-full !h-5" : "rounded-xs"}`} style={{ borderColor: accent }} />
          </div>
          <div className="h-3 rounded-xs w-full" style={{ backgroundColor: secondary }} />
          <div className="h-1 w-1/3 rounded-full mt-0.5" style={{ backgroundColor: accent }} />
          <div className="h-0.5 w-full bg-slate-200 rounded-full" />
          <div className="h-0.5 w-5/6 bg-slate-200 rounded-full" />
          <div className="h-1 w-2/5 rounded-full mt-0.5" style={{ backgroundColor: accent }} />
          <div className="grid grid-cols-2 gap-1">
            <div className="h-2.5 bg-slate-100 rounded-xs" />
            <div className="h-2.5 bg-slate-100 rounded-xs" />
          </div>
        </div>
      )}

      {layout === "minimal-ats" && (
        <div className="w-full h-full p-2 flex flex-col gap-1">
          <div className="h-1.5 w-3/5 bg-slate-900 rounded-full" />
          <div className="h-0.5 w-2/5 bg-slate-500 rounded-full" />
          <div className="h-0.5 w-4/5 bg-slate-300 rounded-full" />
          <div className="h-px w-full bg-slate-900 my-0.5" />
          <div className="h-0.5 w-1/3 bg-slate-800 rounded-full" />
          <div className="h-0.5 w-full bg-slate-200 rounded-full" />
          <div className="h-0.5 w-11/12 bg-slate-200 rounded-full" />
          <div className="h-px w-full bg-slate-300 my-0.5" />
          <div className="h-0.5 w-2/5 bg-slate-800 rounded-full" />
          <div className="h-0.5 w-full bg-slate-200 rounded-full" />
          <div className="h-0.5 w-3/4 bg-slate-200 rounded-full" />
          <div className="h-px w-full bg-slate-300 my-0.5" />
          <div className="h-0.5 w-1/3 bg-slate-800 rounded-full" />
          <div className="h-0.5 w-full bg-slate-200 rounded-full" />
        </div>
      )}

      <span
        className="absolute top-1 right-1 px-1 py-0.5 rounded text-[8px] font-bold text-white leading-none shadow-xs"
        style={{ backgroundColor: accent }}
      >
        {tpl.tag}
      </span>
    </div>
  );
}

function TagListEditor({
  title,
  items,
  placeholder,
  onChange,
}: {
  title: string;
  items: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  const [val, setVal] = useState("");
  const addItem = () => {
    const trimmed = val.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setVal("");
  };
  return (
    <div className="space-y-2">
      <h4 className="font-bold text-xs">{title}</h4>
      <div className="flex gap-2">
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 text-xs"
        />
        <button
          type="button"
          onClick={addItem}
          className="px-3 h-8 rounded-lg bg-[var(--brand)] text-white text-xs font-bold cursor-pointer"
        >
          Add
        </button>
      </div>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {items.map((sk, idx) => (
            <button
              key={`${sk}-${idx}`}
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="px-2.5 py-1 rounded-full bg-[var(--surface-input)] border border-[var(--line-blue)] text-[11px] hover:border-rose-400 hover:text-rose-600 cursor-pointer transition-colors"
              title="Click to remove"
            >
              {sk} ×
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CvBuilderScreen({
  savedCvs,
  isTrial,
  onSaveCv,
  onDeleteCv,
  onRequestUpgrade,
}: CvBuilderScreenProps) {
  const [cv, setCv] = useState<CVData>(() => {
    const base = CV_SAMPLE_PRESETS[1].build();
    return {
      ...base,
      templateId: "photo-wave-navy",
      accentColor: "#1e3a8a",
      fontFamily: "Inter",
      personal: {
        ...base.personal,
        photoUrl: "/art/cv-sample-male.jpg",
        photoShape: "circle",
      },
    };
  });
  const [layoutOverride, setLayoutOverride] = useState<CvLayoutKind | null>(null);
  const [catFilter, setCatFilter] = useState<string>("All Templates");
  const [tplSearch, setTplSearch] = useState("");
  const [sectionTab, setSectionTab] = useState<EditorTab>("templates");
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [showScorePanel, setShowScorePanel] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const renderedPagesRef = useRef<HTMLCanvasElement[]>([]);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const activeTpl = useMemo(
    () => CV_TEMPLATES_60.find((t) => t.id === cv.templateId) || CV_TEMPLATES_60[0],
    [cv.templateId]
  );
  const activeLayout: CvLayoutKind = layoutOverride || activeTpl.layout;
  const usingDemoPhoto = cv.personal.photoUrl.startsWith("/art/cv-sample-");

  const filteredTemplates = useMemo(() => {
    const q = tplSearch.trim().toLowerCase();
    return CV_TEMPLATES_60.filter((tpl) => {
      const catOk = catFilter === "All Templates" || tpl.cat === catFilter;
      const qOk =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.cat.toLowerCase().includes(q) ||
        tpl.tag.toLowerCase().includes(q) ||
        tpl.layout.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [catFilter, tplSearch]);

  const { score, checks } = useMemo(() => computeCvScore(cv), [cv]);

  // Live canvas preview (debounced so typing stays smooth; shows photo guide if empty)
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setRendering(true);
      try {
        const pages = await renderCvPages(cv, activeLayout, 827, 1169, { showPhotoPlaceholder: true });
        if (cancelled) return;
        renderedPagesRef.current = pages;
        setPageCount(pages.length);
        setPageIdx((prev) => {
          const safeIdx = Math.min(prev, Math.max(0, pages.length - 1));
          const dst = previewCanvasRef.current;
          if (dst && pages[safeIdx]) {
            dst.width = pages[safeIdx].width;
            dst.height = pages[safeIdx].height;
            const ctx = dst.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, dst.width, dst.height);
              ctx.drawImage(pages[safeIdx], 0, 0);
            }
          }
          return safeIdx;
        });
      } finally {
        if (!cancelled) setRendering(false);
      }
    }, 140);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [cv, activeLayout]);

  // Restore saved signature stroke when reopening the Skills/Refs/Sign tab
  useEffect(() => {
    if (sectionTab !== "extras" || !cv.declaration.signatureDataUrl || !sigCanvasRef.current) return;
    const canvas = sigCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = cv.declaration.signatureDataUrl;
  }, [sectionTab, cv.declaration.signatureDataUrl]);

  // Instant swap when user clicks Prev/Next page
  const goPage = (nextIdx: number) => {
    const pages = renderedPagesRef.current;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    setPageIdx(nextIdx);
    const dst = previewCanvasRef.current;
    if (dst && pages[nextIdx]) {
      dst.width = pages[nextIdx].width;
      dst.height = pages[nextIdx].height;
      const ctx = dst.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, dst.width, dst.height);
        ctx.drawImage(pages[nextIdx], 0, 0);
      }
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      setCv((prev) => ({ ...prev, personal: { ...prev.personal, photoUrl: reader.result as string } }));
    reader.readAsDataURL(file);
  };

  const updateShow = (key: string, visible: boolean) => {
    setCv((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        show: { ...(prev.personal.show || {}), [key]: visible },
      },
    }));
  };

  const isShown = (key: string) => cv.personal.show?.[key] !== false;

  const handleSave = () => {
    onSaveCv({ ...cv, updatedAt: Date.now() });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  const handleDownloadPdf = async () => {
    if (isTrial) {
      onRequestUpgrade("Downloading CV PDF requires Full Access");
      return;
    }
    setExporting(true);
    try {
      await exportCvToPdf(cv, activeLayout);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPng = async () => {
    if (isTrial) {
      onRequestUpgrade("Downloading CV PNG requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const pages = await renderCvPages(cv, activeLayout, 1654, 2339);
      const safeName = (cv.personal.fullName || "CV").replace(/[^a-zA-Z0-9_-]/g, "_");
      pages.forEach((canvas, idx) => {
        downloadCanvasPng(canvas, pages.length > 1 ? `${safeName}-CV-p${idx + 1}` : `${safeName}-CV`);
      });
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = async () => {
    if (isTrial) {
      onRequestUpgrade("Printing CV requires Full Access");
      return;
    }
    setExporting(true);
    try {
      const pages = await renderCvPages(cv, activeLayout, 1654, 2339);
      printCvPages(pages);
    } finally {
      setExporting(false);
    }
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const handleSigDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    const ctx = sigCanvasRef.current?.getContext("2d");
    if (!pos || !ctx) return;
    drawingRef.current = true;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handleSigMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pos = getPointerPos(e);
    const ctx = sigCanvasRef.current?.getContext("2d");
    if (!pos || !ctx) return;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handleSigEnd = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (sigCanvasRef.current) {
      setCv((prev) => ({
        ...prev,
        declaration: { ...prev.declaration, signatureDataUrl: sigCanvasRef.current!.toDataURL("image/png") },
      }));
    }
  };

  const clearSignature = () => {
    const canvas = sigCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setCv((prev) => ({ ...prev, declaration: { ...prev.declaration, signatureDataUrl: "" } }));
  };

  const scoreTone =
    score >= 80
      ? "bg-emerald-100 text-emerald-900 border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700"
      : score >= 55
      ? "bg-amber-100 text-amber-900 border-amber-400 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700"
      : "bg-rose-100 text-rose-900 border-rose-400 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700";

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            PROFESSIONAL MULTI-PAGE · SINHALA, TAMIL & ENGLISH
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">CV Builder · 60 Templates</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowScorePanel((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer ${scoreTone}`}
            title="Check CV completeness & ATS readiness"
          >
            {score >= 80 ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            ATS {score}%
          </button>

          <select
            aria-label="Load sample CV preset"
            defaultValue=""
            onChange={(e) => {
              const preset = CV_SAMPLE_PRESETS.find((p) => p.id === e.target.value);
              if (preset) {
                const next = preset.build();
                const sampleSrc =
                  preset.id === "accounts-finance" || preset.id === "teacher-lecturer" || preset.id === "school-leaver"
                    ? "/art/cv-sample-female.jpg"
                    : "/art/cv-sample-male.jpg";
                setCv({ ...next, personal: { ...next.personal, photoUrl: sampleSrc } });
                setLayoutOverride(null);
                setPageIdx(0);
              }
              e.target.value = "";
            }}
            className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 text-xs font-semibold cursor-pointer"
          >
            <option value="" disabled>
              Load Sample CV...
            </option>
            {CV_SAMPLE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setCv(createBlankCv(cv.templateId));
              setPageIdx(0);
            }}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer hover:border-[var(--primary-blue)]"
            title="Start a blank CV"
          >
            <FilePlus2 className="w-3.5 h-3.5" /> New
          </button>

          <button
            type="button"
            onClick={() => setShowSavedDrawer((s) => !s)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer hover:border-[var(--primary-blue)]"
          >
            <FolderOpen className="w-3.5 h-3.5" /> Saved ({savedCvs.length})
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--brand)] text-white text-xs font-bold cursor-pointer"
          >
            {savedToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedToast ? "Saved!" : "Save"}
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> PNG
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--primary-blue)] text-[var(--primary-blue)] text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? "Exporting..." : "PDF"}
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handlePrint}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" /> Print A4
          </button>
        </div>
      </div>

      {/* Expandable ATS Checklist */}
      {showScorePanel && (
        <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--brand)]" /> CV Completeness & ATS Readiness ({score}%)
            </h3>
            <button type="button" onClick={() => setShowScorePanel(false)} className="text-[11px] text-[var(--muted)] cursor-pointer">
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {checks.map((c) => (
              <div
                key={c.label}
                className={`p-2 rounded-xl border text-[11px] ${
                  c.passed
                    ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30"
                    : "border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/30"
                }`}
              >
                <p className="font-bold flex items-center gap-1">
                  {c.passed ? <Check className="w-3 h-3 text-emerald-600 shrink-0" /> : <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />}
                  <span className="truncate">{c.label}</span>
                </p>
                {!c.passed && <p className="text-[10px] text-[var(--muted)] mt-0.5">{c.tip}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Saved CVs Drawer */}
      {showSavedDrawer && (
        <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-2">
          <p className="text-xs font-bold">My Saved CVs (Stored privately in this browser)</p>
          {savedCvs.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">No saved CVs yet. Click &ldquo;Save&rdquo; to keep a copy here.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {savedCvs.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCv(item);
                      setLayoutOverride(null);
                      setShowSavedDrawer(false);
                      setPageIdx(0);
                    }}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <p className="text-xs font-bold truncate">{item.personal.fullName || "Untitled CV"}</p>
                    <p className="text-[10px] text-[var(--muted)] truncate">
                      {item.personal.title || "No title"} · {new Date(item.updatedAt).toLocaleDateString()}
                    </p>
                  </button>
                  <button
                    type="button"
                    title="Duplicate CV"
                    onClick={() => {
                      const dup: CVData = {
                        ...item,
                        id: `cv-${Date.now()}`,
                        personal: { ...item.personal, fullName: `${item.personal.fullName} (Copy)` },
                        updatedAt: Date.now(),
                      };
                      onSaveCv(dup);
                    }}
                    className="p-1.5 rounded-lg hover:bg-[var(--surface)] text-[var(--muted)] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {onDeleteCv && (
                    <button
                      type="button"
                      title="Delete CV"
                      onClick={() => onDeleteCv(item.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Editor Column */}
        <div className="no-print xl:col-span-6 space-y-3">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["templates", "Templates (60)", LayoutTemplate],
                ["personal", "Personal", User],
                ["edu", "Education & Exams", GraduationCap],
                ["exp", "Experience & Projects", Briefcase],
                ["extras", "Skills, Refs & Sign", PenTool],
                ["style", "Style & Fonts", Palette],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSectionTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  sectionTab === id
                    ? "bg-[var(--primary-blue)] text-white shadow-xs"
                    : "bg-[var(--surface)] border border-[var(--line-blue)] hover:border-[var(--primary-blue)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Tab 1: 48 Templates Gallery */}
          {sectionTab === "templates" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tplSearch}
                  onChange={(e) => setTplSearch(e.target.value)}
                  placeholder="Search templates (e.g., photo, arch, curved, banking, ATS, Sinhala)..."
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-8 pr-3 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] text-[11px]">
                <span className="font-semibold">Quick portrait preview:</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--brand)] text-white font-bold cursor-pointer">
                    <Upload className="w-3 h-3" /> Upload Photo
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                  </label>
                  {CV_SAMPLE_PORTRAITS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setCv((prev) => ({ ...prev, personal: { ...prev.personal, photoUrl: sp.src } }))}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border font-semibold cursor-pointer ${
                        cv.personal.photoUrl === sp.src
                          ? "border-[var(--primary-blue)] bg-[var(--primary-blue)]/10 text-[var(--primary-blue)]"
                          : "border-[var(--line-blue)] bg-[var(--surface)]"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={sp.src} alt="" className="w-4 h-4 rounded-full object-cover object-top" />
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CV_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCatFilter(c)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      catFilter === c ? "bg-[var(--brand)] text-white" : "bg-[var(--surface-input)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[600px] overflow-y-auto pr-1">
                {filteredTemplates.map((tpl) => {
                  const sel = cv.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setCv((prev) => ({
                          ...prev,
                          templateId: tpl.id,
                          accentColor: tpl.accent,
                          fontFamily: tpl.fontFamily,
                          personal: { ...prev.personal, photoShape: tpl.photoShape },
                        }));
                        setLayoutOverride(null);
                        setPageIdx(0);
                      }}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        sel
                          ? "border-[var(--primary-blue)] ring-2 ring-[var(--primary-blue)]/25 bg-[var(--surface-input)]"
                          : "border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)]"
                      }`}
                    >
                      <TemplateWireframe tpl={tpl} />
                      <p className="text-[11px] font-bold mt-1.5 truncate">{tpl.name}</p>
                      <p className="text-[9.5px] text-[var(--muted)] truncate flex items-center justify-between">
                        <span>{tpl.cat}</span>
                        {sel && (
                          <span className="inline-flex items-center gap-0.5 text-[var(--primary-blue)] font-bold">
                            <Check className="w-2.5 h-2.5" /> Active
                          </span>
                        )}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 2: Personal Details & Photo */}
          {sectionTab === "personal" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center gap-3 pb-3 border-b border-[var(--line-blue)]">
                {cv.personal.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cv.personal.photoUrl}
                    alt="Profile"
                    className={`w-14 h-14 object-cover border-2 ${cv.personal.photoShape === "circle" ? "rounded-full" : "rounded-lg"}`}
                    style={{ borderColor: cv.accentColor }}
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-[var(--surface-input)] border border-dashed border-[var(--line-blue)] flex items-center justify-center text-[10px] text-[var(--muted)]">
                    Photo
                  </div>
                )}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Upload Photo
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                    </label>
                    {CV_SAMPLE_PORTRAITS.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setCv((prev) => ({ ...prev, personal: { ...prev.personal, photoUrl: sp.src } }))}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] font-semibold cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={sp.src} alt="" className="w-4 h-4 rounded-full object-cover object-top" />
                        {sp.label}
                      </button>
                    ))}
                    {cv.personal.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setCv((prev) => ({ ...prev, personal: { ...prev.personal, photoUrl: "" } }))}
                        className="px-2.5 py-1.5 rounded-xl border border-rose-200 text-rose-600 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--muted)]">
                    <label className="inline-flex items-center gap-1">
                      Shape:
                      <select
                        value={cv.personal.photoShape}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, photoShape: e.target.value as "circle" | "square" },
                          }))
                        }
                        className="rounded-md border border-[var(--line-blue)] bg-[var(--surface-input)] px-1.5 py-0.5 text-[var(--ink)]"
                      >
                        <option value="circle">Circle</option>
                        <option value="square">Square / Passport</option>
                      </select>
                    </label>
                    <label className="inline-flex items-center gap-1">
                      Size: {cv.personal.photoWidthMm}mm
                      <input
                        type="range"
                        min={20}
                        max={40}
                        value={cv.personal.photoWidthMm}
                        onChange={(e) => {
                          const w = Number(e.target.value);
                          setCv((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, photoWidthMm: w, photoHeightMm: Math.round(w * 1.18) },
                          }));
                        }}
                        className="w-20"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={cv.personal.fullName}
                    onChange={(e) => setCv((p) => ({ ...p, personal: { ...p.personal, fullName: e.target.value } }))}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Target Role / Title *</label>
                  <input
                    type="text"
                    value={cv.personal.title}
                    onChange={(e) => setCv((p) => ({ ...p, personal: { ...p.personal, title: e.target.value } }))}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                  />
                </div>

                {(
                  [
                    ["email", "Email Address", "email"],
                    ["mobile", "Mobile Number", "text"],
                    ["altPhone", "Alternate / WhatsApp", "text"],
                    ["cityCountry", "City & Country", "text"],
                    ["dob", "Date of Birth", "text"],
                    ["nic", "NIC / Passport No.", "text"],
                    ["gender", "Gender", "text"],
                    ["nationality", "Nationality", "text"],
                    ["maritalStatus", "Marital Status", "text"],
                    ["linkedin", "LinkedIn URL", "text"],
                    ["github", "GitHub URL", "text"],
                    ["portfolio", "Portfolio / Website", "text"],
                  ] as const
                ).map(([field, label, type]) => (
                  <div key={field}>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold">{label}</label>
                      <label className="inline-flex items-center gap-1 text-[10px] text-[var(--muted)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isShown(field)}
                          onChange={(e) => updateShow(field, e.target.checked)}
                        />
                        Show
                      </label>
                    </div>
                    <input
                      type={type}
                      value={cv.personal[field]}
                      onChange={(e) =>
                        setCv((p) => ({ ...p, personal: { ...p.personal, [field]: e.target.value } }))
                      }
                      className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                    />
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold">Street Address</label>
                    <label className="inline-flex items-center gap-1 text-[10px] text-[var(--muted)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isShown("address")}
                        onChange={(e) => updateShow("address", e.target.checked)}
                      />
                      Show
                    </label>
                  </div>
                  <input
                    type="text"
                    value={cv.personal.address}
                    onChange={(e) => setCv((p) => ({ ...p, personal: { ...p.personal, address: e.target.value } }))}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Career Objective / Profile Summary</label>
                  <textarea
                    rows={3}
                    value={cv.personal.summary}
                    onChange={(e) => setCv((p) => ({ ...p, personal: { ...p.personal, summary: e.target.value } }))}
                    className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-3"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Education, A/L & O/L */}
          {sectionTab === "edu" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-5 text-xs">
              {/* Higher Education */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">Higher Education / Degrees / Diplomas</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCv((p) => ({
                        ...p,
                        education: [
                          ...p.education,
                          { id: `edu-${Date.now()}`, qualification: "", institute: "", period: "", details: "" },
                        ],
                      }))
                    }
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Education
                  </button>
                </div>
                {cv.education.length === 0 && (
                  <p className="text-[11px] text-[var(--muted)]">No degrees or diplomas added yet.</p>
                )}
                {cv.education.map((edu) => (
                  <div key={edu.id} className="p-3 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Degree / Diploma name"
                        value={edu.qualification}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === edu.id ? { ...x, qualification: e.target.value } : x)),
                          }))
                        }
                        className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                      <button
                        type="button"
                        onClick={() => setCv((p) => ({ ...p, education: p.education.filter((x) => x.id !== edu.id) }))}
                        className="p-1.5 text-rose-500 cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="University / Institute"
                        value={edu.institute}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === edu.id ? { ...x, institute: e.target.value } : x)),
                          }))
                        }
                        className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                      <input
                        type="text"
                        placeholder="Period (e.g., 2020 – 2024)"
                        value={edu.period}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            education: p.education.map((x) => (x.id === edu.id ? { ...x, period: e.target.value } : x)),
                          }))
                        }
                        className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Class / GPA / Details (optional)"
                      value={edu.details}
                      onChange={(e) =>
                        setCv((p) => ({
                          ...p,
                          education: p.education.map((x) => (x.id === edu.id ? { ...x, details: e.target.value } : x)),
                        }))
                      }
                      className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                    />
                  </div>
                ))}
              </div>

              {/* A/L Results */}
              <div className="border-t border-[var(--line-blue)] pt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">G.C.E. Advanced Level (A/L)</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCv((p) => ({
                        ...p,
                        alExam: { ...p.alExam, results: [...p.alExam.results, { subject: "", grade: "A" }] },
                      }))
                    }
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Subject
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={cv.alExam.year}
                    onChange={(e) => setCv((p) => ({ ...p, alExam: { ...p.alExam, year: e.target.value } }))}
                    placeholder="Year"
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                  <input
                    type="text"
                    value={cv.alExam.indexNo}
                    onChange={(e) => setCv((p) => ({ ...p, alExam: { ...p.alExam, indexNo: e.target.value } }))}
                    placeholder="Index No."
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                  <input
                    type="text"
                    value={cv.alExam.stream}
                    onChange={(e) => setCv((p) => ({ ...p, alExam: { ...p.alExam, stream: e.target.value } }))}
                    placeholder="Stream (e.g., Commerce)"
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                </div>
                {cv.alExam.results.map((r, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Subject"
                      value={r.subject}
                      onChange={(e) =>
                        setCv((p) => ({
                          ...p,
                          alExam: {
                            ...p.alExam,
                            results: p.alExam.results.map((x, idx) => (idx === i ? { ...x, subject: e.target.value } : x)),
                          },
                        }))
                      }
                      className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                    />
                    <input
                      type="text"
                      placeholder="Grade"
                      value={r.grade}
                      onChange={(e) =>
                        setCv((p) => ({
                          ...p,
                          alExam: {
                            ...p.alExam,
                            results: p.alExam.results.map((x, idx) => (idx === i ? { ...x, grade: e.target.value } : x)),
                          },
                        }))
                      }
                      className="w-16 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCv((p) => ({
                          ...p,
                          alExam: { ...p.alExam, results: p.alExam.results.filter((_, idx) => idx !== i) },
                        }))
                      }
                      className="p-1.5 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* O/L Results */}
              <div className="border-t border-[var(--line-blue)] pt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">G.C.E. Ordinary Level (O/L)</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCv((p) => ({
                        ...p,
                        olExam: { ...p.olExam, results: [...p.olExam.results, { subject: "", grade: "A" }] },
                      }))
                    }
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Subject
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={cv.olExam.year}
                    onChange={(e) => setCv((p) => ({ ...p, olExam: { ...p.olExam, year: e.target.value } }))}
                    placeholder="Year"
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                  <input
                    type="text"
                    value={cv.olExam.indexNo}
                    onChange={(e) => setCv((p) => ({ ...p, olExam: { ...p.olExam, indexNo: e.target.value } }))}
                    placeholder="Index No."
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                </div>
                {cv.olExam.results.map((r, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Subject"
                      value={r.subject}
                      onChange={(e) =>
                        setCv((p) => ({
                          ...p,
                          olExam: {
                            ...p.olExam,
                            results: p.olExam.results.map((x, idx) => (idx === i ? { ...x, subject: e.target.value } : x)),
                          },
                        }))
                      }
                      className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                    />
                    <input
                      type="text"
                      placeholder="Grade"
                      value={r.grade}
                      onChange={(e) =>
                        setCv((p) => ({
                          ...p,
                          olExam: {
                            ...p.olExam,
                            results: p.olExam.results.map((x, idx) => (idx === i ? { ...x, grade: e.target.value } : x)),
                          },
                        }))
                      }
                      className="w-16 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCv((p) => ({
                          ...p,
                          olExam: { ...p.olExam, results: p.olExam.results.filter((_, idx) => idx !== i) },
                        }))
                      }
                      className="p-1.5 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Experience & Projects */}
          {sectionTab === "exp" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-5 text-xs">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">Work Experience</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCv((p) => ({
                        ...p,
                        experience: [
                          ...p.experience,
                          { id: `exp-${Date.now()}`, role: "", company: "", period: "", description: "" },
                        ],
                      }))
                    }
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Experience
                  </button>
                </div>
                {cv.experience.length === 0 && (
                  <p className="text-[11px] text-[var(--muted)]">Freshers can leave this blank or add internships/volunteer work.</p>
                )}
                {cv.experience.map((exp) => (
                  <div key={exp.id} className="p-3 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Job Title / Role"
                        value={exp.role}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            experience: p.experience.map((x) => (x.id === exp.id ? { ...x, role: e.target.value } : x)),
                          }))
                        }
                        className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                      <button
                        type="button"
                        onClick={() => setCv((p) => ({ ...p, experience: p.experience.filter((x) => x.id !== exp.id) }))}
                        className="p-1.5 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Company / Organization"
                        value={exp.company}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            experience: p.experience.map((x) => (x.id === exp.id ? { ...x, company: e.target.value } : x)),
                          }))
                        }
                        className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                      <input
                        type="text"
                        placeholder="Period (e.g., 2023 – Present)"
                        value={exp.period}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            experience: p.experience.map((x) => (x.id === exp.id ? { ...x, period: e.target.value } : x)),
                          }))
                        }
                        className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Key responsibilities and measurable achievements..."
                      value={exp.description}
                      onChange={(e) =>
                        setCv((p) => ({
                          ...p,
                          experience: p.experience.map((x) => (x.id === exp.id ? { ...x, description: e.target.value } : x)),
                        }))
                      }
                      className="w-full rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] p-2"
                    />
                  </div>
                ))}
              </div>

              <div className="border-t border-[var(--line-blue)] pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">Projects / Portfolio</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCv((p) => ({
                        ...p,
                        projects: [...p.projects, { id: `prj-${Date.now()}`, name: "", stack: "", description: "" }],
                      }))
                    }
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Project
                  </button>
                </div>
                {cv.projects.map((prj) => (
                  <div key={prj.id} className="p-3 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Project Name"
                        value={prj.name}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            projects: p.projects.map((x) => (x.id === prj.id ? { ...x, name: e.target.value } : x)),
                          }))
                        }
                        className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                      <input
                        type="text"
                        placeholder="Tools / Stack"
                        value={prj.stack}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            projects: p.projects.map((x) => (x.id === prj.id ? { ...x, stack: e.target.value } : x)),
                          }))
                        }
                        className="w-36 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                      <button
                        type="button"
                        onClick={() => setCv((p) => ({ ...p, projects: p.projects.filter((x) => x.id !== prj.id) }))}
                        className="p-1.5 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Short summary of what you built and impact..."
                      value={prj.description}
                      onChange={(e) =>
                        setCv((p) => ({
                          ...p,
                          projects: p.projects.map((x) => (x.id === prj.id ? { ...x, description: e.target.value } : x)),
                        }))
                      }
                      className="w-full rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] p-2"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 5: Skills, Languages, Certs, Awards, Referees & Signature */}
          {sectionTab === "extras" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-5 text-xs">
              <TagListEditor
                title="Technical / Job Skills"
                items={cv.technicalSkills}
                placeholder="e.g., MS Excel, React, QuickBooks, CAD..."
                onChange={(technicalSkills) => setCv((p) => ({ ...p, technicalSkills }))}
              />
              <TagListEditor
                title="Soft Skills & Strengths"
                items={cv.softSkills}
                placeholder="e.g., Leadership, Teamwork, Time Management..."
                onChange={(softSkills) => setCv((p) => ({ ...p, softSkills }))}
              />
              <TagListEditor
                title="Languages"
                items={cv.languages}
                placeholder="e.g., Sinhala (Native), English (Fluent)..."
                onChange={(languages) => setCv((p) => ({ ...p, languages }))}
              />
              <TagListEditor
                title="Certifications & Professional Courses"
                items={cv.certifications}
                placeholder="e.g., AAT Passed Finalist, AWS Cloud..."
                onChange={(certifications) => setCv((p) => ({ ...p, certifications }))}
              />
              <TagListEditor
                title="Awards & Extra-Curricular Achievements"
                items={cv.awards}
                placeholder="e.g., School Prefect (2023), Best Speaker..."
                onChange={(awards) => setCv((p) => ({ ...p, awards }))}
              />

              {/* Referees */}
              <div className="border-t border-[var(--line-blue)] pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold">Non-Related Referees</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setCv((p) => ({
                        ...p,
                        references: [...p.references, { id: `ref-${Date.now()}`, name: "", role: "", contact: "" }],
                      }))
                    }
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Referee
                  </button>
                </div>
                {cv.references.map((ref) => (
                  <div key={ref.id} className="p-2.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Referee Name"
                        value={ref.name}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.map((x) => (x.id === ref.id ? { ...x, name: e.target.value } : x)),
                          }))
                        }
                        className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                      <button
                        type="button"
                        onClick={() => setCv((p) => ({ ...p, references: p.references.filter((x) => x.id !== ref.id) }))}
                        className="p-1.5 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Designation & Organization"
                        value={ref.role}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.map((x) => (x.id === ref.id ? { ...x, role: e.target.value } : x)),
                          }))
                        }
                        className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                      <input
                        type="text"
                        placeholder="Phone / Email"
                        value={ref.contact}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.map((x) => (x.id === ref.id ? { ...x, contact: e.target.value } : x)),
                          }))
                        }
                        className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-2"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Declaration + Pointer-accurate Signature Pad */}
              <div className="border-t border-[var(--line-blue)] pt-4 space-y-2.5">
                <h4 className="font-bold">Declaration & Digital Signature Pad</h4>
                <textarea
                  rows={2}
                  value={cv.declaration.text}
                  onChange={(e) => setCv((p) => ({ ...p, declaration: { ...p.declaration, text: e.target.value } }))}
                  className="w-full rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] p-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Date (e.g., 2026-12-27)"
                    value={cv.declaration.date}
                    onChange={(e) => setCv((p) => ({ ...p, declaration: { ...p.declaration, date: e.target.value } }))}
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                  <input
                    type="text"
                    placeholder="Place (e.g., Colombo)"
                    value={cv.declaration.place}
                    onChange={(e) => setCv((p) => ({ ...p, declaration: { ...p.declaration, place: e.target.value } }))}
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                </div>
                <div className="border border-dashed border-[var(--line-blue)] rounded-xl bg-white p-2">
                  <canvas
                    ref={sigCanvasRef}
                    width={520}
                    height={140}
                    className="w-full h-24 cursor-crosshair touch-none block"
                    onPointerDown={handleSigDown}
                    onPointerMove={handleSigMove}
                    onPointerUp={handleSigEnd}
                    onPointerCancel={handleSigEnd}
                  />
                  <div className="flex justify-between items-center text-[11px] text-slate-500 px-1 pt-1 border-t border-slate-100">
                    <span>
                      {cv.declaration.signatureDataUrl ? "Signature captured ✓ (draw again to add)" : "Sign using mouse, stylus, or finger"}
                    </span>
                    <button
                      type="button"
                      onClick={clearSignature}
                      className="text-rose-600 font-semibold cursor-pointer"
                    >
                      Clear signature
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 6: Style, Layout Override & Fonts */}
          {sectionTab === "style" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4 text-xs">
              <div>
                <p className="font-bold mb-2">Layout Archetype (Switch Anytime)</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CV_LAYOUT_LABELS.map((item) => {
                    const active = activeLayout === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLayoutOverride(item.id)}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                          active
                            ? "border-[var(--primary-blue)] bg-[var(--primary-blue)]/8 ring-1 ring-[var(--primary-blue)]"
                            : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                        }`}
                      >
                        <p className="font-bold text-[11px]">{item.label}</p>
                        <p className="text-[10px] text-[var(--muted)]">{item.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="font-bold mb-2">Accent Color</p>
                <div className="flex flex-wrap items-center gap-2">
                  {CV_ACCENT_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      title={sw.name}
                      onClick={() => setCv((p) => ({ ...p, accentColor: sw.hex }))}
                      className={`w-7 h-7 rounded-full border border-white shadow-xs cursor-pointer ${
                        cv.accentColor === sw.hex ? "ring-2 ring-offset-2 ring-[var(--primary-blue)]" : ""
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--line-blue)] bg-[var(--surface-input)] cursor-pointer text-[11px] font-semibold">
                    Custom
                    <input
                      type="color"
                      value={cv.accentColor}
                      onChange={(e) => setCv((p) => ({ ...p, accentColor: e.target.value }))}
                      className="w-5 h-5 border-0 bg-transparent p-0 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block font-bold mb-1">Typography Font</label>
                  <select
                    value={cv.fontFamily}
                    onChange={(e) => setCv((p) => ({ ...p, fontFamily: e.target.value }))}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  >
                    {CV_FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Base Font Size ({cv.fontSizePt}pt)</label>
                  <input
                    type="range"
                    min={8.5}
                    max={11.5}
                    step={0.5}
                    value={cv.fontSizePt}
                    onChange={(e) => setCv((p) => ({ ...p, fontSizePt: Number(e.target.value) }))}
                    className="w-full mt-2"
                  />
                  <div className="flex justify-between text-[10px] text-[var(--muted)]">
                    <span>Compact (1 Page)</span>
                    <span>Spacious</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Live Canvas Preview (100% Parity with PNG / PDF / Print) */}
        <div className="xl:col-span-6 xl:sticky xl:top-20 space-y-2.5">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-[11px] font-semibold text-[var(--muted)] flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--line-blue)] text-[var(--ink)] font-bold">
                {CV_LAYOUT_LABELS.find((l) => l.id === activeLayout)?.label}
              </span>
              <span>{cv.fontFamily}</span>
              <span>·</span>
              <span>{activeTpl.name}</span>
            </div>

            {pageCount > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pageIdx === 0}
                  onClick={() => goPage(pageIdx - 1)}
                  className="p-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-bold px-1">
                  Page {pageIdx + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={pageIdx >= pageCount - 1}
                  onClick={() => goPage(pageIdx + 1)}
                  className="p-1 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-200/70 dark:bg-slate-900/60 border border-[var(--line-blue)] p-3 sm:p-4 flex flex-col items-center relative">
            {rendering && (
              <span className="absolute top-5 right-5 z-10 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                Updating preview...
              </span>
            )}
            <canvas
              ref={previewCanvasRef}
              className="w-full max-w-[600px] h-auto rounded-lg shadow-xl bg-white"
              style={{ aspectRatio: "210 / 297" }}
            />
            {usingDemoPhoto && (
              <div className="no-print mt-2.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200 text-[11px] font-semibold flex flex-wrap items-center justify-center gap-2">
                <span>Demo studio portrait active — swap with your customer&apos;s photo before printing</span>
                <label className="underline cursor-pointer font-bold">
                  Upload now
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                </label>
              </div>
            )}
            <p className="no-print text-[10px] text-[var(--muted)] mt-2 text-center">
              Exact A4 live canvas preview — downloaded PDF, PNG, and Print match 100% ({pageCount}{" "}
              {pageCount === 1 ? "page" : "pages"})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
