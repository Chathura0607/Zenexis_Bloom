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

const DESIGNS_28 = Array.from({ length: 28 }, (_, i) => {
  const hues = [
    ["#eff6ff", "#bfdbfe", "#2563eb"],
    ["#fdf2f8", "#fbcfe8", "#db2777"],
    ["#ecfdf5", "#a7f3d0", "#059669"],
    ["#fff7ed", "#fed7aa", "#ea580c"],
    ["#faf5ff", "#e9d5ff", "#9333ea"],
    ["#fefce8", "#fef08a", "#ca8a04"],
    ["#ecfeff", "#a5f3fc", "#0891b2"],
  ];
  const h = hues[i % hues.length];
  return {
    id: `photo-design-${i + 1}`,
    name: `Design ${i + 1}`,
    bg: h[0],
    bg2: h[1],
    border: h[2],
    radius: i % 2 === 0 ? 16 : 8,
  };
});

// Real client-side light/white background removal using HTML5 Canvas pixel keying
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
      // Sample corner pixel as background reference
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

export function PhotoLabelsScreen({ typingMode, onPreviewA4 }: PhotoLabelsScreenProps) {
  const [photoUrl, setPhotoUrl] = useState("");
  const [removeBg, setRemoveBg] = useState(true);
  const [medium, setMedium] = useState<AppLanguage>("en");
  const [localTyping, setLocalTyping] = useState<TypingMode>(typingMode);
  const [studentName, setStudentName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("2");
  const [classDiv, setClassDiv] = useState("Grade only");
  const [labels, setLabels] = useState<string[]>([]);
  const [customLabel, setCustomLabel] = useState("");
  const [styleMode, setStyleMode] = useState<"match" | "illustrated" | "plain">("illustrated");
  const [designIdx, setDesignIdx] = useState(0);

  const selectedDesign = DESIGNS_28[designIdx];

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
    if (labels.includes(name)) {
      setLabels(labels.filter((l) => l !== name));
    } else if (labels.length < 10) {
      setLabels([...labels, name]);
    }
  };

  const buildStickerDesign = (): StickerDesign => {
    const activeSubjects = labels.length > 0 ? labels : ["Mathematics"];
    const gradeText = classDiv === "Grade only" ? `Grade ${grade}` : `${grade}-${classDiv}`;
    return {
      id: `photo-lbl-${Date.now()}`,
      title: `Photo Label · ${selectedDesign.name}`,
      mode: "sticker",
      templateId: selectedDesign.id,
      language: medium === "si" ? "Sinhala" : medium === "ta" ? "Tamil" : "English",
      studentName: studentName || "........................",
      studentNameEn: studentName,
      schoolName: schoolName || "........................",
      schoolNameEn: schoolName,
      grade: `Grade ${grade}`,
      classDivision: classDiv === "Grade only" ? "No class" : classDiv,
      gradeFormat: "5-A",
      showClassDivision: classDiv !== "Grade only",
      copies: 1,
      widthMm: 90,
      heightMm: 45,
      bgFillStyle: styleMode === "plain" ? "solid" : "gradient",
      bgColor: styleMode === "plain" ? "#ffffff" : selectedDesign.bg,
      bgColor2: styleMode === "plain" ? "#ffffff" : selectedDesign.bg2,
      borderColor: styleMode === "plain" ? "#1e293b" : selectedDesign.border,
      borderThicknessMm: 1.2,
      borderStyle: "solid",
      borderRadiusPx: selectedDesign.radius,
      accentColor: selectedDesign.border,
      pattern: styleMode === "illustrated" ? "dots" : "none",
      photoForAllUrl: photoUrl || undefined,
      decorations: [],
      subjects: activeSubjects.map((s, i) => ({ id: `pl-${i}`, name: s, medium: "Auto", copies: 1 })),
      fields: {
        name: createDefaultField("name", "Name", studentName || "........................", {
          x: 6,
          y: 14,
          boxWidth: 64,
          fontSize: 15,
          color: "#0f172a",
          caption: "Name:",
        }),
        subject: createDefaultField("subject", "Subject", activeSubjects[0], {
          x: 6,
          y: 38,
          boxWidth: 64,
          fontSize: 14,
          color: selectedDesign.border,
          caption: "Subject:",
        }),
        grade: createDefaultField("grade", "Grade", gradeText, {
          x: 6,
          y: 59,
          boxWidth: 64,
          fontSize: 12,
          color: "#334155",
          caption: "Grade:",
        }),
        school: createDefaultField("school", "School", schoolName || "........................", {
          x: 6,
          y: 77,
          boxWidth: 64,
          fontSize: 11,
          color: "#334155",
          caption: "School:",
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
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">ON-DEVICE PHOTO CUTOUT</p>
          <h1 className="text-xl font-extrabold mt-0.5">Photo labels</h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Background removal runs on this device. Leave fields empty for dotted lines.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onPreviewA4(buildStickerDesign())}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Preview A4 / Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-4">
          {/* Upload & Details */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand)] text-white text-xs font-bold cursor-pointer">
                <Upload className="w-4 h-4" />
                Choose photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={removeBg} onChange={(e) => setRemoveBg(e.target.checked)} />
                Auto-remove light background on device
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--muted)] mb-1">Medium</label>
                <select
                  value={medium}
                  onChange={(e) => setMedium(e.target.value as AppLanguage)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                >
                  <option value="si">සිංහල</option>
                  <option value="en">English</option>
                  <option value="ta">தமிழ்</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)] mb-1">Typing mode</label>
                <select
                  value={localTyping}
                  onChange={(e) => setLocalTyping(e.target.value as TypingMode)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                >
                  <option value="singlish">Singlish → සිංහල</option>
                  <option value="en">As typed (English)</option>
                  <option value="si_kbd">Sinhala Keyboard</option>
                </select>
              </div>
              <TextInputField
                label="Student name (blank = dotted line)"
                value={studentName}
                onChange={setStudentName}
                typingMode={localTyping}
                placeholder="Leave blank for ........"
              />
              <TextInputField
                label="School name (blank = dotted line)"
                value={schoolName}
                onChange={setSchoolName}
                typingMode={localTyping}
                placeholder="Leave blank for ........"
              />
              <div>
                <label className="block text-xs text-[var(--muted)] mb-1">Grade (1–13)</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                >
                  {Array.from({ length: 13 }, (_, i) => String(i + 1)).map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)] mb-1">Class / Division</label>
                <select
                  value={classDiv}
                  onChange={(e) => setClassDiv(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                >
                  <option value="Grade only">Grade only</option>
                  {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((ch) => (
                    <option key={ch} value={ch}>
                      {grade}-{ch}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Labels on this sheet */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Labels on this sheet ({labels.length} / 10)</h2>
              <div className="flex gap-1.5">
                {(["match", "illustrated", "plain"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setStyleMode(m)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                      styleMode === m ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--surface-input)]"
                    }`}
                  >
                    {m === "match" ? "Match subject" : m === "plain" ? "Plain white" : "Illustrated"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="Add custom subject label..."
                className="flex-1 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (customLabel.trim()) toggleSubject(customLabel.trim());
                  setCustomLabel("");
                }}
                className="px-3 h-9 rounded-xl bg-[var(--brand)] text-white text-xs font-bold cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
              {SUBJECT_CATALOG.slice(0, 28).map((s) => {
                const label = medium === "si" ? s.si : medium === "ta" ? s.ta : s.en;
                const active = labels.includes(label);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSubject(label)}
                    className={`px-2.5 py-1 rounded-lg text-xs border inline-flex items-center gap-1 cursor-pointer ${
                      active
                        ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white"
                        : "bg-[var(--surface-input)] border-[var(--line-blue)]"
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

        {/* Right Live Preview & 28 Designs */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--brand)]" />
              Live Photo Label Preview
            </h2>

            <div
              className="p-4 rounded-2xl border-2 flex items-center justify-between gap-3 min-h-[160px]"
              style={{
                background:
                  styleMode === "plain" ? "#ffffff" : `linear-gradient(135deg, ${selectedDesign.bg}, ${selectedDesign.bg2})`,
                borderColor: styleMode === "plain" ? "#1e293b" : selectedDesign.border,
                borderRadius: `${selectedDesign.radius}px`,
              }}
            >
              <div className="space-y-1.5 text-slate-900 text-xs flex-1 min-w-0">
                <p className="font-bold truncate">Name: {studentName || "........................"}</p>
                <p className="font-bold truncate" style={{ color: selectedDesign.border }}>
                  Subject: {labels[0] || "Mathematics"}
                </p>
                <p className="font-semibold">
                  Grade: {classDiv === "Grade only" ? `Grade ${grade}` : `${grade}-${classDiv}`}
                </p>
                <p className="truncate">School: {schoolName || "........................"}</p>
              </div>

              <div
                className="w-24 h-24 rounded-full border-2 overflow-hidden bg-white/80 shrink-0 flex items-center justify-center"
                style={{ borderColor: selectedDesign.border }}
              >
                {photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl} alt="Student portrait" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] text-slate-400 text-center px-2">Student Photo</span>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold mb-2">Designs · 28</p>
              <div className="grid grid-cols-4 gap-2 max-h-56 overflow-y-auto p-1">
                {DESIGNS_28.map((d, idx) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDesignIdx(idx)}
                    className={`p-2 rounded-xl border text-[10px] font-bold text-center cursor-pointer ${
                      designIdx === idx ? "ring-2 ring-[var(--primary-blue)]" : ""
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${d.bg}, ${d.bg2})`,
                      borderColor: d.border,
                      color: "#0f172a",
                    }}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
