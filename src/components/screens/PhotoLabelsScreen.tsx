"use client";

import React, { useState } from "react";
import { SUBJECT_CATALOG } from "@/lib/subjects";
import { createDefaultField } from "@/lib/templates";
import { AppLanguage, StickerDesign, TypingMode } from "@/lib/types";
import { TextInputField } from "../TextInputField";
import { Check, Printer, Sparkles, Upload } from "lucide-react";

interface PhotoLabelsScreenProps {
  typingMode: TypingMode;
  onPreviewA4: (design: StickerDesign) => void;
}

interface PhotoTheme {
  id: string;
  name: string;
  wave1: string;
  wave2: string;
  border: string;
  pillBg: string;
  pillText: string;
  motif: "hearts" | "stars" | "sparkles" | "flowers";
  isDark?: boolean;
  hasRainbow?: boolean;
  art?: string;
}

const PHOTO_THEMES: PhotoTheme[] = [
  { id: "pink-hearts", name: "Blossom Hearts", wave1: "#f9a8d4", wave2: "#ec4899", border: "#ec4899", pillBg: "linear-gradient(90deg,#fce7f3,#fbcfe8)", pillText: "#9d174d", motif: "hearts" },
  { id: "sky-stars", name: "Sky Stars", wave1: "#93c5fd", wave2: "#3b82f6", border: "#3b82f6", pillBg: "linear-gradient(90deg,#dbeafe,#bfdbfe)", pillText: "#1e40af", motif: "stars" },
  { id: "mint-sparkle", name: "Mint Fresh", wave1: "#6ee7b7", wave2: "#10b981", border: "#10b981", pillBg: "linear-gradient(90deg,#d1fae5,#a7f3d0)", pillText: "#065f46", motif: "sparkles" },
  { id: "lavender-bloom", name: "Lavender Bloom", wave1: "#d8b4fe", wave2: "#9333ea", border: "#9333ea", pillBg: "linear-gradient(90deg,#f3e8ff,#e9d5ff)", pillText: "#6b21a8", motif: "flowers" },
  { id: "rainbow-pink", name: "Rainbow Pink", wave1: "#fbcfe8", wave2: "#f472b6", border: "#f472b6", pillBg: "linear-gradient(90deg,#fef3c7,#fce7f3)", pillText: "#9d174d", motif: "stars", hasRainbow: true },
  { id: "rainbow-sky", name: "Rainbow Sky", wave1: "#bae6fd", wave2: "#38bdf8", border: "#0284c7", pillBg: "linear-gradient(90deg,#e0f2fe,#fef9c3)", pillText: "#0369a1", motif: "sparkles", hasRainbow: true },
  { id: "rainbow-mint", name: "Rainbow Meadow", wave1: "#a7f3d0", wave2: "#34d399", border: "#059669", pillBg: "linear-gradient(90deg,#dcfce7,#fef9c3)", pillText: "#065f46", motif: "flowers", hasRainbow: true },
  { id: "galaxy-purple", name: "Galaxy Night", wave1: "#312e81", wave2: "#1e1b4b", border: "#4f46e5", pillBg: "linear-gradient(90deg,#e0e7ff,#ddd6fe)", pillText: "#312e81", motif: "stars", isDark: true },
  { id: "galaxy-teal", name: "Aurora Night", wave1: "#115e59", wave2: "#0f172a", border: "#0d9488", pillBg: "linear-gradient(90deg,#ccfbf1,#e0f2fe)", pillText: "#115e59", motif: "sparkles", isDark: true },
  { id: "sunset-peach", name: "Sunset Peach", wave1: "#fdba74", wave2: "#ea580c", border: "#ea580c", pillBg: "linear-gradient(90deg,#ffedd5,#fed7aa)", pillText: "#9a3412", motif: "hearts" },
  { id: "butter-daisy", name: "Sunny Daisy", wave1: "#fde68a", wave2: "#f59e0b", border: "#d97706", pillBg: "linear-gradient(90deg,#fef9c3,#fde68a)", pillText: "#92400e", motif: "flowers" },
  { id: "ocean-teal", name: "Ocean Breeze", wave1: "#67e8f9", wave2: "#0891b2", border: "#0891b2", pillBg: "linear-gradient(90deg,#cffafe,#e0f2fe)", pillText: "#155e75", motif: "sparkles" },
  { id: "unicorn-art", name: "Unicorn Sticker", wave1: "#f9a8d4", wave2: "#a855f7", border: "#c026d3", pillBg: "linear-gradient(90deg,#fdf4ff,#fce7f3)", pillText: "#86198f", motif: "sparkles", art: "/art/rainbow-unicorn.jpg" },
  { id: "lotus-art", name: "Lotus Temple", wave1: "#fde68a", wave2: "#2563eb", border: "#2563eb", pillBg: "linear-gradient(90deg,#fef3c7,#dbeafe)", pillText: "#1e40af", motif: "flowers", art: "/art/lotus-temple.jpg" },
  { id: "science-art", name: "Science Scholar", wave1: "#a5f3fc", wave2: "#0891b2", border: "#0891b2", pillBg: "linear-gradient(90deg,#cffafe,#e0f2fe)", pillText: "#155e75", motif: "stars", art: "/art/subj-science.jpg" },
  { id: "maths-art", name: "Maths Owl", wave1: "#bfdbfe", wave2: "#1d4ed8", border: "#2563eb", pillBg: "linear-gradient(90deg,#dbeafe,#eff6ff)", pillText: "#1e40af", motif: "stars", art: "/art/subj-maths.jpg" },
];

function CutePencilMascot({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g transform="rotate(24 32 32)">
        <rect x="23" y="8" width="18" height="9" rx="3" fill="#f472b6" stroke="#7c2d12" strokeWidth="2.2" />
        <rect x="23" y="15" width="18" height="5" fill="#cbd5e1" stroke="#7c2d12" strokeWidth="2" />
        <rect x="23" y="20" width="18" height="27" fill="#facc15" stroke="#7c2d12" strokeWidth="2.2" />
        <polygon points="23,47 41,47 32,60" fill="#fde68a" stroke="#7c2d12" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="29,55 35,55 32,60" fill="#1e293b" />
        <circle cx="28.5" cy="31" r="2.1" fill="#1e293b" />
        <circle cx="35.5" cy="31" r="2.1" fill="#1e293b" />
        <circle cx="26" cy="35" r="1.8" fill="#fb7185" opacity="0.7" />
        <circle cx="38" cy="35" r="1.8" fill="#fb7185" opacity="0.7" />
        <path d="M29 36 Q32 39.5 35 36" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function MotifSymbol({ motif, color }: { motif: PhotoTheme["motif"]; color: string }) {
  if (motif === "hearts") return <span style={{ color }}>♥</span>;
  if (motif === "flowers") return <span style={{ color }}>✿</span>;
  if (motif === "sparkles") return <span style={{ color }}>✦</span>;
  return <span style={{ color }}>★</span>;
}

async function removeLightBackgroundOnDevice(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 280;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      const minDim = Math.min(img.width, img.height);
      const sx = (img.width - minDim) / 2;
      const sy = (img.height - minDim) / 2;
      ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
      const frame = ctx.getImageData(0, 0, size, size);
      const d = frame.data;
      const bgR = d[0], bgG = d[1], bgB = d[2];
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.abs(d[i] - bgR) + Math.abs(d[i + 1] - bgG) + Math.abs(d[i + 2] - bgB);
        if (dist < 75 || (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235)) {
          d[i + 3] = 0;
        }
      }
      ctx.putImageData(frame, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function PhotoLabelCardVisual({
  theme,
  photoUrl,
  gradeText,
  studentName,
  schoolName,
  subjectText,
  labels,
  compact = false,
}: {
  theme: PhotoTheme;
  photoUrl: string;
  gradeText: string;
  studentName: string;
  schoolName: string;
  subjectText: string;
  labels: { name: string; school: string; subj: string };
  compact?: boolean;
}) {
  return (
    <div
      className={`relative rounded-[16px] bg-white overflow-hidden flex ${compact ? "h-[92px]" : "min-h-[192px]"}`}
      style={{
        border: `${compact ? 2 : 3}px solid ${theme.border}`,
        boxShadow: compact
          ? "0 3px 10px -4px rgba(15,23,42,0.2)"
          : "0 0 0 3px #ffffff, 0 10px 24px -8px rgba(15,23,42,0.25)",
      }}
    >
      {/* Left Curved Wave / Rainbow / Galaxy Panel */}
      <div
        className="relative w-[38%] shrink-0 flex items-center justify-center overflow-hidden"
        style={{
          background: `linear-gradient(155deg, ${theme.wave1}, ${theme.wave2})`,
          borderTopRightRadius: "55% 60%",
          borderBottomRightRadius: "35% 40%",
        }}
      >
        {theme.isDark && (
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage: "radial-gradient(#fef08a 1px, transparent 1px), radial-gradient(#ffffff 0.8px, transparent 0.8px)",
              backgroundSize: "16px 16px, 23px 23px",
              backgroundPosition: "0 0, 8px 9px",
            }}
          />
        )}

        {theme.hasRainbow && (
          <svg
            viewBox="0 0 120 70"
            className={`absolute ${compact ? "top-0.5 w-[92%]" : "top-2 w-[90%]"} opacity-90 pointer-events-none`}
          >
            <path d="M10 65 A50 50 0 0 1 110 65" fill="none" stroke="#f472b6" strokeWidth="7" />
            <path d="M18 65 A42 42 0 0 1 102 65" fill="none" stroke="#facc15" strokeWidth="7" />
            <path d="M26 65 A34 34 0 0 1 94 65" fill="none" stroke="#4ade80" strokeWidth="7" />
            <path d="M34 65 A26 26 0 0 1 86 65" fill="none" stroke="#60a5fa" strokeWidth="7" />
            <path d="M42 65 A18 18 0 0 1 78 65" fill="none" stroke="#c084fc" strokeWidth="7" />
          </svg>
        )}

        {/* Corner tiny motifs */}
        <span className={`absolute top-1.5 left-1.5 ${compact ? "text-[9px]" : "text-sm"} opacity-90`}>
          <MotifSymbol motif={theme.motif} color={theme.isDark ? "#fde047" : "#ffffff"} />
        </span>
        <span className={`absolute bottom-1.5 left-2 ${compact ? "text-[8px]" : "text-xs"} opacity-85`}>
          <MotifSymbol motif={theme.motif} color={theme.isDark ? "#f9a8d4" : "#ffffff"} />
        </span>

        {/* Photo Circle Silhouette Cutout */}
        <div
          className={`relative z-10 rounded-full border-2 border-white/90 bg-white/35 overflow-hidden flex items-center justify-center shadow-inner ${
            compact ? "w-11 h-11" : "w-28 h-28"
          }`}
        >
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="Student" className="w-full h-full object-cover" />
          ) : theme.art ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={theme.art} alt="" className="w-full h-full object-contain bg-white/95 p-0.5 mix-blend-normal" />
          ) : (
            <svg viewBox="0 0 64 64" className="w-[82%] h-[82%] opacity-65">
              <circle cx="32" cy="24" r="12" fill={theme.isDark ? "#e0e7ff" : "#ffffff"} />
              <path d="M12 56 C12 41 52 41 52 56 Z" fill={theme.isDark ? "#e0e7ff" : "#ffffff"} />
            </svg>
          )}
        </div>
      </div>

      {/* Right White Dotted Write-in Content */}
      <div className={`flex-1 min-w-0 flex flex-col justify-between ${compact ? "px-2 py-1.5" : "px-4 py-3"}`}>
        {/* Top Row: Grade Ribbon Pill + Smiling Pencil Mascot */}
        <div className="flex items-center justify-end gap-1">
          <div
            className={`rounded-full font-extrabold truncate shadow-xs border ${
              compact ? "px-2 py-0.5 text-[7.5px]" : "px-4 py-1 text-sm"
            }`}
            style={{
              background: theme.pillBg,
              color: theme.pillText,
              borderColor: `${theme.border}66`,
              fontFamily: "'Fredoka', 'Noto Sans Sinhala', sans-serif",
            }}
          >
            {gradeText}
          </div>
          <CutePencilMascot className={compact ? "w-5 h-5 shrink-0" : "w-11 h-11 shrink-0"} />
        </div>

        {/* Dotted Fields */}
        <div className={compact ? "space-y-1 text-[6.5px] text-slate-700" : "space-y-2.5 text-xs text-slate-800"}>
          <div className="flex items-baseline gap-1">
            <span className="font-bold shrink-0">{labels.name} :</span>
            <span className="flex-1 border-b border-dotted border-slate-500 truncate font-semibold">
              {studentName || ""}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-bold shrink-0">{labels.school} :</span>
            <span className="flex-1 border-b border-dotted border-slate-500 truncate">
              {schoolName || ""}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-bold shrink-0" style={{ color: theme.border }}>
              {labels.subj} :
            </span>
            <span className="flex-1 border-b border-dotted border-slate-500 truncate font-bold" style={{ color: theme.pillText }}>
              {subjectText || ""}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhotoLabelsScreen({ typingMode, onPreviewA4 }: PhotoLabelsScreenProps) {
  const [photoUrl, setPhotoUrl] = useState("");
  const [removeBg, setRemoveBg] = useState(true);
  const [medium, setMedium] = useState<AppLanguage>("en");
  const [localTyping, setLocalTyping] = useState<TypingMode>(typingMode);
  const [studentName, setStudentName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("2");
  const [classDiv, setClassDiv] = useState("A");
  const [labels, setLabels] = useState<string[]>([]);
  const [customLabel, setCustomLabel] = useState("");
  const [themeIdx, setThemeIdx] = useState(0);

  const selectedTheme = PHOTO_THEMES[themeIdx];
  const gradeText =
    medium === "si"
      ? `${grade} ශ්‍රේණිය${classDiv === "Grade only" ? "" : ` ${classDiv}`}`
      : medium === "ta"
        ? `தரம் ${grade}${classDiv === "Grade only" ? "" : ` ${classDiv}`}`
        : `Grade ${grade}${classDiv === "Grade only" ? "" : ` ${classDiv}`}`;

  const lbl =
    medium === "si"
      ? { name: "නම", school: "පාසල", subj: "විෂය" }
      : medium === "ta"
        ? { name: "பெயர்", school: "பாடசாலை", subj: "பாடம்" }
        : { name: "Name", school: "School", subj: "Subject" };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const raw = reader.result as string;
      const processed = removeBg ? await removeLightBackgroundOnDevice(raw) : raw;
      setPhotoUrl(processed);
    };
    reader.readAsDataURL(file);
  };

  const toggleSubject = (name: string) => {
    if (labels.includes(name)) setLabels(labels.filter((l) => l !== name));
    else if (labels.length < 10) setLabels([...labels, name]);
  };

  const buildStickerDesign = (): StickerDesign => {
    const activeSubjects = labels.length > 0 ? labels : ["Mathematics"];
    return {
      id: `photo-lbl-${Date.now()}`,
      title: `Photo Label · ${selectedTheme.name}`,
      mode: "sticker",
      templateId: selectedTheme.id,
      language: medium === "si" ? "Sinhala" : medium === "ta" ? "Tamil" : "English",
      studentName: studentName || "........................",
      studentNameEn: studentName,
      schoolName: schoolName || "........................",
      schoolNameEn: schoolName,
      grade: gradeText,
      classDivision: classDiv === "Grade only" ? "No class" : classDiv,
      gradeFormat: "5-A",
      showClassDivision: classDiv !== "Grade only",
      copies: 1,
      widthMm: 90,
      heightMm: 48,
      bgFillStyle: "gradient",
      bgColor: "#ffffff",
      bgColor2: selectedTheme.wave1,
      borderColor: selectedTheme.border,
      borderThicknessMm: 1.4,
      borderStyle: "solid",
      borderRadiusPx: 16,
      accentColor: selectedTheme.border,
      pattern: "none",
      photoForAllUrl: photoUrl || undefined,
      decorations: selectedTheme.art
        ? [{ id: "pl-art", src: selectedTheme.art, x: 16, y: 50, size: 62, rotation: 0, zIndex: 1 }]
        : [],
      subjects: activeSubjects.map((s, i) => ({ id: `pl-${i}`, name: s, medium: "Auto", copies: 1 })),
      fields: {
        name: createDefaultField("name", "Name", studentName || "........................", {
          x: 34,
          y: 28,
          boxWidth: 52,
          fontSize: 12,
          color: "#0f172a",
          caption: `${lbl.name}:`,
        }),
        school: createDefaultField("school", "School", schoolName || "........................", {
          x: 34,
          y: 50,
          boxWidth: 52,
          fontSize: 11,
          color: "#334155",
          caption: `${lbl.school}:`,
        }),
        subject: createDefaultField("subject", "Subject", activeSubjects[0], {
          x: 34,
          y: 72,
          boxWidth: 52,
          fontSize: 12,
          color: selectedTheme.pillText,
          caption: `${lbl.subj}:`,
        }),
        grade: createDefaultField("grade", "Grade", gradeText, {
          x: 52,
          y: 8,
          boxWidth: 34,
          align: "center",
          fontSize: 12,
          color: selectedTheme.pillText,
        }),
        extra1: createDefaultField("extra1", "Extra 1", "", { visible: false }),
        extra2: createDefaultField("extra2", "Extra 2", "", { visible: false }),
        extra3: createDefaultField("extra3", "Extra 3", "", { visible: false }),
      },
      updatedAt: Date.now(),
    };
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            CURVED WAVE · RAINBOW · GALAXY
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">Photo labels · ඡායාරූප ස්ටිකර්</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            On-device background removal with smiling pencil mascot &amp; circular photo cutout frames.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onPreviewA4(buildStickerDesign())}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          Preview A4 / Print
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer">
                <Upload className="w-4 h-4" /> Choose photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={removeBg} onChange={(e) => setRemoveBg(e.target.checked)} />
                Auto-remove light BG
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[var(--muted)] mb-1">Language</label>
                <div className="grid grid-cols-3 gap-1">
                  {(["si", "en", "ta"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMedium(m)}
                      className={`py-1.5 rounded-lg font-bold border cursor-pointer ${
                        medium === m ? "bg-[var(--brand)] text-white border-[var(--brand)]" : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                      }`}
                    >
                      {m === "si" ? "සිංහල" : m === "ta" ? "தமிழ்" : "EN"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Typing mode</label>
                <select
                  value={localTyping}
                  onChange={(e) => setLocalTyping(e.target.value as TypingMode)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                >
                  <option value="singlish">Singlish → සිංහල</option>
                  <option value="en">As typed (English)</option>
                  <option value="si_kbd">Sinhala Keyboard</option>
                </select>
              </div>
              <TextInputField label="Student name (blank = dots)" value={studentName} onChange={setStudentName} typingMode={localTyping} placeholder="Leave blank for ........" />
              <TextInputField label="School name (blank = dots)" value={schoolName} onChange={setSchoolName} typingMode={localTyping} placeholder="Leave blank for ........" />
              <div>
                <label className="block text-[var(--muted)] mb-1">Grade (1–13)</label>
                <select value={grade} onChange={(e) => setGrade(e.target.value)} className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3">
                  {Array.from({ length: 13 }, (_, i) => String(i + 1)).map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[var(--muted)] mb-1">Class / Division</label>
                <select value={classDiv} onChange={(e) => setClassDiv(e.target.value)} className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3">
                  <option value="Grade only">Grade only</option>
                  {"ABCDEF".split("").map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold">Subjects on sheet ({labels.length} / 10)</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="Add custom subject..."
                className="flex-1 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
              <button
                type="button"
                onClick={() => {
                  if (customLabel.trim()) toggleSubject(customLabel.trim());
                  setCustomLabel("");
                }}
                className="px-3 h-9 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
              {SUBJECT_CATALOG.slice(0, 24).map((s) => {
                const label = medium === "si" ? s.si : medium === "ta" ? s.ta : s.en;
                const active = labels.includes(label);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSubject(label)}
                    className={`px-2.5 py-1 rounded-full border inline-flex items-center gap-1 cursor-pointer ${
                      active ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white" : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Hero Live Preview + 16 Visual Miniature Themes */}
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--brand)]" />
              Live Photo Label Preview · {selectedTheme.name}
            </h2>
            <PhotoLabelCardVisual
              theme={selectedTheme}
              photoUrl={photoUrl}
              gradeText={gradeText}
              studentName={studentName}
              schoolName={schoolName}
              subjectText={labels[0] || ""}
              labels={lbl}
            />
          </div>

          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <p className="text-xs font-bold">Themes · {PHOTO_THEMES.length}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PHOTO_THEMES.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeIdx(idx)}
                  className={`rounded-2xl p-1 cursor-pointer transition-all text-left ${
                    themeIdx === idx ? "ring-2 ring-blue-500 ring-offset-2 ring-offset-[var(--surface)]" : "hover:scale-[1.02]"
                  }`}
                >
                  <PhotoLabelCardVisual
                    theme={t}
                    photoUrl={photoUrl}
                    gradeText={gradeText}
                    studentName=""
                    schoolName=""
                    subjectText=""
                    labels={lbl}
                    compact
                  />
                  <p className="text-[10.5px] font-bold text-center mt-1 truncate">{t.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
