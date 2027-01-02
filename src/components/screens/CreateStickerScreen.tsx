"use client";

import React, { useMemo, useState } from "react";
import { BUILT_IN_ASSETS } from "@/lib/assets";
import { exportSingleStickerPDF, formatGradeDisplay } from "@/lib/pdf";
import { ENGLISH_FONTS, SINHALA_FONTS } from "@/lib/singlish";
import { GRADES_LIST, SUBJECT_CATALOG, SubjectCategory } from "@/lib/subjects";
import { ALL_TEMPLATES, FEATURED_TEMPLATES, createDesignFromTemplate } from "@/lib/templates";
import {
  ArtAsset,
  DesignLanguage,
  FieldKey,
  NavSectionId,
  StickerDesign,
  StickerTemplate,
  TypingMode,
} from "@/lib/types";
import { ColorWell } from "../ColorWell";
import { StickerCanvas } from "../StickerCanvas";
import { TextInputField } from "../TextInputField";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  FileText,
  ImagePlus,
  Layers,
  Plus,
  Printer,
  RotateCw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";

interface CreateStickerScreenProps {
  design: StickerDesign;
  typingMode: TypingMode;
  customSubjects: string[];
  customAssets: ArtAsset[];
  isTrial: boolean;
  onChangeDesign: (next: StickerDesign, pushUndo?: boolean) => void;
  onUndo: () => void;
  canUndo: boolean;
  onSaveDesign: (design: StickerDesign) => void;
  onSaveTemplate: (design: StickerDesign) => void;
  onNavigate: (section: NavSectionId) => void;
  onRequestUpgrade: (reason: string) => void;
}

const SUBJECT_FILTER_TABS: ("Current grade" | "All subjects" | SubjectCategory)[] = [
  "Current grade",
  "All subjects",
  "Grades 1-5",
  "Grades 6-11",
  "New curriculum 2027",
  "O/L Basket 1",
  "O/L Basket 2",
  "O/L Basket 3",
  "Grades 12-13 / A/L",
  "Additional books",
];

export function CreateStickerScreen({
  design,
  typingMode,
  customSubjects,
  customAssets,
  isTrial,
  onChangeDesign,
  onUndo,
  canUndo,
  onSaveDesign,
  onSaveTemplate,
  onNavigate,
  onRequestUpgrade,
}: CreateStickerScreenProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [localTypingMode, setLocalTypingMode] = useState<TypingMode>(typingMode);
  const [subjectTab, setSubjectTab] = useState<"Current grade" | "All subjects" | SubjectCategory>("All subjects");
  const [subjectQuery, setSubjectQuery] = useState("");
  const [customSubjInput, setCustomSubjInput] = useState("");
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [previewSubjectIdx, setPreviewSubjectIdx] = useState(0);
  const [selectedField, setSelectedField] = useState<FieldKey>("name");
  const [selectedDecId, setSelectedDecId] = useState<string | null>(null);
  const [showAssetPicker, setShowAssetPicker] = useState(false);
  const [showCoverOptional, setShowCoverOptional] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  const allAssets = useMemo(() => [...BUILT_IN_ASSETS, ...customAssets], [customAssets]);

  const activeSubject = design.subjects[previewSubjectIdx] || design.subjects[0];

  const getSubjectDisplay = (subName: string, lang: DesignLanguage): string => {
    const found = SUBJECT_CATALOG.find(
      (s) => s.en.toLowerCase() === subName.toLowerCase() || s.si === subName || s.ta === subName
    );
    if (!found) return subName;
    if (lang === "Sinhala") return found.si;
    if (lang === "Tamil") return found.ta;
    if (lang === "Sinhala + English") return `${found.si} / ${found.en}`;
    return found.en;
  };

  const filteredSubjects = useMemo(() => {
    let list = SUBJECT_CATALOG;
    if (subjectTab === "Current grade") {
      const gNum = Number(design.grade.replace(/[^\d]/g, "")) || 5;
      list = SUBJECT_CATALOG.filter((s) =>
        gNum <= 5
          ? s.category === "Grades 1-5" || s.category === "Additional books"
          : gNum <= 11
            ? s.category === "Grades 6-11" || s.category.startsWith("O/L") || s.category === "Additional books"
            : s.category === "Grades 12-13 / A/L" || s.category === "Additional books"
      );
    } else if (subjectTab !== "All subjects") {
      list = SUBJECT_CATALOG.filter((s) => s.category === subjectTab);
    }
    if (subjectQuery.trim()) {
      const q = subjectQuery.toLowerCase();
      list = list.filter(
        (s) => s.en.toLowerCase().includes(q) || s.si.includes(subjectQuery) || s.ta.includes(subjectQuery)
      );
    }
    return list;
  }, [subjectTab, subjectQuery, design.grade]);

  const updateField = (key: FieldKey, patch: Partial<StickerDesign["fields"]["name"]>) => {
    onChangeDesign({
      ...design,
      fields: {
        ...design.fields,
        [key]: { ...design.fields[key], ...patch },
      },
      updatedAt: Date.now(),
    });
  };

  const updateStudentDetails = (patch: Partial<StickerDesign>) => {
    const next = { ...design, ...patch, updatedAt: Date.now() };
    next.fields = {
      ...next.fields,
      name: { ...next.fields.name, text: next.studentName },
      school: { ...next.fields.school, text: next.schoolName },
      grade: { ...next.fields.grade, text: formatGradeDisplay(next) },
    };
    onChangeDesign(next);
  };

  const toggleSubjectChip = (name: string) => {
    const exists = design.subjects.find((s) => s.name === name);
    if (exists) {
      const nextSubjs = design.subjects.filter((s) => s.name !== name);
      onChangeDesign({ ...design, subjects: nextSubjs, updatedAt: Date.now() });
    } else {
      onChangeDesign({
        ...design,
        subjects: [...design.subjects, { id: `subj-${Date.now()}-${Math.random()}`, name, medium: "Auto", copies: design.copies }],
        updatedAt: Date.now(),
      });
    }
  };

  const addCustomSubjectsList = (names: string[]) => {
    const cleaned = names.map((n) => n.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    const additions = cleaned.map((name, i) => ({
      id: `subj-${Date.now()}-${i}`,
      name,
      medium: "Auto" as const,
      copies: design.copies,
    }));
    onChangeDesign({ ...design, subjects: [...design.subjects, ...additions], updatedAt: Date.now() });
  };

  const applyTemplateStyle = (tpl: StickerTemplate) => {
    const fresh = createDesignFromTemplate(tpl, design.mode);
    onChangeDesign({
      ...fresh,
      id: design.id,
      studentName: design.studentName,
      studentNameEn: design.studentNameEn,
      schoolName: design.schoolName,
      schoolNameEn: design.schoolNameEn,
      grade: design.grade,
      classDivision: design.classDivision,
      gradeFormat: design.gradeFormat,
      showClassDivision: design.showClassDivision,
      language: design.language,
      copies: design.copies,
      subjects: design.subjects,
      photoForAllUrl: design.photoForAllUrl,
      fields: {
        ...fresh.fields,
        name: { ...fresh.fields.name, text: design.studentName },
        school: { ...fresh.fields.school, text: design.schoolName },
        grade: { ...fresh.fields.grade, text: formatGradeDisplay(design) },
      },
    });
  };

  const handleBlankBW = () => {
    const bw = FEATURED_TEMPLATES.find((t) => t.id === "plain-black-70x31")!;
    applyTemplateStyle(bw);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, subjectId?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      if (subjectId) {
        onChangeDesign({
          ...design,
          subjects: design.subjects.map((s) => (s.id === subjectId ? { ...s, photoUrl: url } : s)),
          updatedAt: Date.now(),
        });
      } else {
        onChangeDesign({ ...design, photoForAllUrl: url, updatedAt: Date.now() });
      }
    };
    reader.readAsDataURL(file);
  };

  const activeField = design.fields[selectedField];
  const selectedDec = design.decorations.find((d) => d.id === selectedDecId);
  const quickStyles = FEATURED_TEMPLATES.filter((t) =>
    design.mode === "cover"
      ? t.category === "Notebook covers"
      : ["tiger-trail", "rose-garden", "jolly-santa", "stitch-full"].includes(t.id)
  );

  const hasEnglishSubject = design.subjects.some((s) => /^[A-Za-z0-9\s.&/-]+$/.test(s.name));

  return (
    <div className="space-y-5">
      {/* Header & Stepper */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand)]">
            A LITTLE BIT OF MAGIC
          </p>
          <h1 className="text-xl font-extrabold mt-0.5">
            {design.mode === "cover" ? "Let’s design a notebook cover" : "Let’s make a name sticker"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[var(--surface-input)] p-1 border border-[var(--line-blue)] text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                step === 1 ? "bg-[var(--primary-blue)] text-white" : "text-[var(--muted)]"
              }`}
            >
              1 Details
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                step === 2 ? "bg-[var(--primary-blue)] text-white" : "text-[var(--muted)]"
              }`}
            >
              2 Make it yours
            </button>
          </div>

          <button
            type="button"
            onClick={handleBlankBW}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Blank black & white sticker
          </button>
        </div>
      </div>

      {step === 1 ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left Form Column */}
          <div className="xl:col-span-7 space-y-5">
            {/* Student Details Card */}
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold">Student & Book Details</h2>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDesign({
                        ...design,
                        mode: design.mode === "sticker" ? "cover" : "sticker",
                        widthMm: design.mode === "sticker" ? 202 : 90,
                        heightMm: design.mode === "sticker" ? 289 : 45,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-[var(--brand-soft)] text-[var(--brand-dark)] font-semibold cursor-pointer"
                  >
                    Mode: {design.mode === "cover" ? "A4 Notebook Cover (202×289mm)" : `Sticker (${design.widthMm}×${design.heightMm}mm)`}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-1">Sticker language</label>
                  <select
                    value={design.language}
                    onChange={(e) => updateStudentDetails({ language: e.target.value as DesignLanguage })}
                    className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-sm outline-none"
                  >
                    <option value="English">English</option>
                    <option value="Sinhala">Sinhala (සිංහල)</option>
                    <option value="Tamil">Tamil (தமிழ்)</option>
                    <option value="Sinhala + English">Sinhala + English</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-1">Text input mode</label>
                  <select
                    value={localTypingMode}
                    onChange={(e) => setLocalTypingMode(e.target.value as TypingMode)}
                    className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-sm outline-none"
                  >
                    <option value="en">English</option>
                    <option value="singlish">Singlish to Sinhala</option>
                    <option value="si_kbd">Sinhala Keyboard</option>
                    <option value="ta_kbd">Tamil Keyboard</option>
                  </select>
                </div>

                <TextInputField
                  label="Student name *"
                  value={design.studentName}
                  onChange={(v) => updateStudentDetails({ studentName: v })}
                  typingMode={localTypingMode}
                  placeholder="Enter student name"
                />

                <TextInputField
                  label="School name · optional"
                  value={design.schoolName}
                  onChange={(v) => updateStudentDetails({ schoolName: v })}
                  typingMode={localTypingMode}
                  placeholder="Enter school name"
                />

                {hasEnglishSubject && design.language !== "English" && (
                  <>
                    <TextInputField
                      label="Name in English *"
                      value={design.studentNameEn}
                      onChange={(v) => updateStudentDetails({ studentNameEn: v })}
                      typingMode="en"
                      placeholder="English name for English-medium books"
                    />
                    <TextInputField
                      label="School in English · optional"
                      value={design.schoolNameEn}
                      onChange={(v) => updateStudentDetails({ schoolNameEn: v })}
                      typingMode="en"
                      placeholder="English school name"
                    />
                  </>
                )}

                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-1">Grade</label>
                  <input
                    list="zb-grades-list"
                    value={design.grade}
                    onChange={(e) => updateStudentDetails({ grade: e.target.value })}
                    className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-sm outline-none"
                  />
                  <datalist id="zb-grades-list">
                    {GRADES_LIST.map((g) => (
                      <option key={g} value={g} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-1">Class / Division · optional</label>
                  <div className="flex gap-2">
                    <select
                      value={["No class", "A", "B", "C", "D", "E", "F"].includes(design.classDivision) ? design.classDivision : "Custom"}
                      onChange={(e) => updateStudentDetails({ classDivision: e.target.value === "Custom" ? "G" : e.target.value })}
                      className="flex-1 h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-sm outline-none"
                    >
                      <option value="No class">No class</option>
                      {["A", "B", "C", "D", "E", "F"].map((c) => (
                        <option key={c} value={c}>
                          Class {c}
                        </option>
                      ))}
                      <option value="Custom">Custom…</option>
                    </select>
                    {!["No class", "A", "B", "C", "D", "E", "F"].includes(design.classDivision) && (
                      <input
                        type="text"
                        value={design.classDivision}
                        onChange={(e) => updateStudentDetails({ classDivision: e.target.value })}
                        className="w-20 h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-sm outline-none"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-1">Grade / class display format</label>
                  <select
                    value={design.gradeFormat}
                    onChange={(e) => updateStudentDetails({ gradeFormat: e.target.value as StickerDesign["gradeFormat"] })}
                    className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-sm outline-none"
                  >
                    <option value="Grade 05 - A">Grade 05 - A</option>
                    <option value="5-A">5-A</option>
                    <option value="Grade 5 · Class A">Grade 5 · Class A</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-1">Default copies per subject</label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={design.copies}
                    onChange={(e) =>
                      onChangeDesign({ ...design, copies: Math.max(1, Math.min(1000, Number(e.target.value) || 1)) })
                    }
                    className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-sm outline-none"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={design.showClassDivision}
                  onChange={(e) => updateStudentDetails({ showClassDivision: e.target.checked })}
                  className="accent-[var(--primary-blue)]"
                />
                Show class / division on the sticker
              </label>

              {design.mode === "cover" && (
                <div className="border-t border-[var(--line-blue)] pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCoverOptional((s) => !s)}
                    className="text-xs font-semibold text-[var(--primary-blue)] hover:underline"
                  >
                    {showCoverOptional ? "Hide" : "Optional"} cover details · title, teacher, year, index
                  </button>
                  {showCoverOptional && (
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      <TextInputField
                        label="Book title"
                        value={design.bookTitle || ""}
                        onChange={(v) => onChangeDesign({ ...design, bookTitle: v })}
                        typingMode={localTypingMode}
                      />
                      <TextInputField
                        label="Teacher"
                        value={design.teacher || ""}
                        onChange={(v) => onChangeDesign({ ...design, teacher: v })}
                        typingMode={localTypingMode}
                      />
                      <TextInputField
                        label="Year"
                        value={design.year || ""}
                        onChange={(v) => onChangeDesign({ ...design, year: v })}
                        typingMode="en"
                      />
                      <TextInputField
                        label="Index number"
                        value={design.indexNumber || ""}
                        onChange={(v) => onChangeDesign({ ...design, indexNumber: v })}
                        typingMode="en"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Add Subjects Panel */}
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold">Add Subjects</h2>
                <button
                  type="button"
                  onClick={() => setBulkOpen((b) => !b)}
                  className="text-xs font-semibold text-[var(--primary-blue)] hover:underline"
                >
                  + Add a subject list
                </button>
              </div>

              {bulkOpen && (
                <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] space-y-2">
                  <textarea
                    rows={3}
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    placeholder="Paste one subject per line..."
                    className="w-full rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] p-2 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addCustomSubjectsList(bulkText.split(/\r?\n/));
                      setBulkText("");
                      setBulkOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[var(--primary-blue)] text-white text-xs font-semibold"
                  >
                    Import subjects
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {SUBJECT_FILTER_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSubjectTab(tab)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      subjectTab === tab
                        ? "bg-[var(--primary-blue)] text-white"
                        : "bg-[var(--surface-input)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={subjectQuery}
                    onChange={(e) => setSubjectQuery(e.target.value)}
                    placeholder="Search subjects (English, සිංහල, தமிழ்)..."
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] pl-9 pr-3 text-xs outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={customSubjInput}
                  onChange={(e) => setCustomSubjInput(e.target.value)}
                  placeholder="Custom subject..."
                  className="w-40 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    addCustomSubjectsList([customSubjInput]);
                    setCustomSubjInput("");
                  }}
                  className="px-3 h-9 rounded-xl bg-[var(--brand)] text-white text-xs font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-1">
                {filteredSubjects.map((sub) => {
                  const selected = design.subjects.some((s) => s.name === sub.en);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => toggleSubjectChip(sub.en)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                        selected
                          ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white"
                          : "bg-[var(--surface-input)] border-[var(--line-blue)] text-[var(--ink)] hover:border-[var(--primary-blue)]"
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                      <span>{getSubjectDisplay(sub.en, design.language)}</span>
                    </button>
                  );
                })}
                {customSubjects.map((cs) => {
                  const selected = design.subjects.some((s) => s.name === cs);
                  return (
                    <button
                      key={cs}
                      type="button"
                      onClick={() => toggleSubjectChip(cs)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                        selected
                          ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white"
                          : "bg-[var(--surface-input)] border-[var(--line-blue)]"
                      }`}
                    >
                      {cs}
                    </button>
                  );
                })}
              </div>

              {/* Selected Subjects & Copies */}
              <div className="border-t border-[var(--line-blue)] pt-3">
                <p className="text-xs font-bold mb-2">Selected Subjects & Copies ({design.subjects.length})</p>
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {design.subjects.map((sub, idx) => (
                    <div
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewSubjectIdx(idx)}
                        className="font-bold text-left hover:text-[var(--primary-blue)] cursor-pointer"
                      >
                        {getSubjectDisplay(sub.name, sub.medium === "Auto" ? design.language : sub.medium)}
                      </button>

                      <div className="flex items-center gap-2">
                        <select
                          value={sub.medium}
                          onChange={(e) =>
                            onChangeDesign({
                              ...design,
                              subjects: design.subjects.map((s) =>
                                s.id === sub.id ? { ...s, medium: e.target.value as typeof sub.medium } : s
                              ),
                            })
                          }
                          className="h-7 rounded-lg border border-[var(--line-blue)] bg-[var(--surface)] px-1.5 text-[11px]"
                        >
                          <option value="Auto">Auto</option>
                          <option value="English">English</option>
                          <option value="Sinhala">Sinhala</option>
                          <option value="Tamil">Tamil</option>
                        </select>

                        <div className="inline-flex items-center border border-[var(--line-blue)] rounded-lg bg-[var(--surface)]">
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDesign({
                                ...design,
                                subjects: design.subjects.map((s) =>
                                  s.id === sub.id ? { ...s, copies: Math.max(1, s.copies - 1) } : s
                                ),
                              })
                            }
                            className="px-2 py-0.5 hover:bg-[var(--surface-input)]"
                          >
                            -
                          </button>
                          <span className="px-2 font-semibold">{sub.copies}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDesign({
                                ...design,
                                subjects: design.subjects.map((s) => (s.id === sub.id ? { ...s, copies: s.copies + 1 } : s)),
                              })
                            }
                            className="px-2 py-0.5 hover:bg-[var(--surface-input)]"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onChangeDesign({
                              ...design,
                              subjects: design.subjects.filter((s) => s.id !== sub.id),
                            })
                          }
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pick a Style */}
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold">Pick a Style</h2>
                <button
                  type="button"
                  onClick={() => onNavigate("templates")}
                  className="text-xs font-semibold text-[var(--primary-blue)] hover:underline"
                >
                  Browse all ({ALL_TEMPLATES.length})
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {quickStyles.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplateStyle(tpl)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      design.templateId === tpl.id
                        ? "border-[var(--primary-blue)] ring-2 ring-[var(--primary-blue)]/25 bg-[var(--surface-input)]"
                        : "border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)]"
                    }`}
                  >
                    <div
                      className="h-12 rounded-lg border mb-1.5"
                      style={{
                        background: `linear-gradient(135deg, ${tpl.bgColor}, ${tpl.bgColor2})`,
                        borderColor: tpl.borderColor,
                      }}
                    />
                    <p className="text-[11px] font-bold truncate">{tpl.name}</p>
                    <p className="text-[10px] text-[var(--muted)]">
                      {tpl.widthMm} × {tpl.heightMm} mm
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Preview Column */}
          <div className="xl:col-span-5 space-y-4">
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 sticky top-20 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--brand)]">02 SEE THE LOVELY DETAILS</p>
                  <h2 className="text-sm font-bold">Live Preview</h2>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--surface-input)] border border-[var(--line-blue)]">
                  {design.widthMm} × {design.heightMm} mm
                </span>
              </div>

              {design.subjects.length > 0 && (
                <div>
                  <label className="block text-[11px] font-medium text-[var(--muted)] mb-1">Preview subject</label>
                  <select
                    value={previewSubjectIdx}
                    onChange={(e) => setPreviewSubjectIdx(Number(e.target.value))}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs outline-none"
                  >
                    {design.subjects.map((s, idx) => (
                      <option key={s.id} value={idx}>
                        {getSubjectDisplay(s.name, s.medium === "Auto" ? design.language : s.medium)} ({s.copies} copies)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-center py-4 bg-[var(--surface-input)] rounded-2xl border border-[var(--line-blue)] overflow-auto">
                <StickerCanvas
                  design={design}
                  subjectName={
                    activeSubject
                      ? getSubjectDisplay(
                          activeSubject.name,
                          activeSubject.medium === "Auto" ? design.language : activeSubject.medium
                        )
                      : ""
                  }
                  photoOverride={activeSubject?.photoUrl}
                  widthPx={design.mode === "cover" ? 260 : 360}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Photo for all subjects
                  <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e)} className="sr-only" />
                </label>
                {activeSubject && (
                  <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-semibold cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" />
                    Photo for {activeSubject.name}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, activeSubject.id)}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div
                className="p-3 rounded-xl text-xs border"
                style={{
                  backgroundColor: "rgba(245, 158, 11, 0.14)",
                  borderColor: "rgba(217, 119, 6, 0.5)",
                  color: "var(--ink)",
                }}
              >
                <strong className="text-amber-700 dark:text-amber-300">Tip · Type it just as they do:</strong> Switch Text input mode to <em>Singlish to Sinhala</em> and type{" "}
                <code className="px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: "rgba(180, 83, 9, 0.14)" }}>ganithaya</code> or{" "}
                <code className="px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: "rgba(180, 83, 9, 0.14)" }}>kavindu</code>!
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold cursor-pointer"
                >
                  Next: Edit sticker →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSaveDesign(design);
                    onNavigate("a4-print-studio");
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  A4 Print
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Step 2: Make it yours interactive editor */
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-blue)] text-xs font-semibold hover:bg-[var(--surface-input)] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to details / add subjects
              </button>
              <button
                type="button"
                disabled={!canUndo}
                onClick={onUndo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-blue)] text-xs font-semibold disabled:opacity-40 hover:bg-[var(--surface-input)] cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Undo
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {savedNotice && <span className="text-xs font-semibold text-emerald-600">{savedNotice}</span>}
              <button
                type="button"
                onClick={() => {
                  onSaveTemplate(design);
                  setSavedNotice("Saved as template!");
                  setTimeout(() => setSavedNotice(""), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-blue)] text-xs font-semibold hover:bg-[var(--surface-input)] cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save as template
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveDesign(design);
                  setSavedNotice("Design saved!");
                  setTimeout(() => setSavedNotice(""), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--brand)] text-white text-xs font-semibold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save design
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Interactive Canvas Area */}
            <div className="xl:col-span-6 space-y-4">
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    Interactive Canvas · {design.widthMm} × {design.heightMm} MM
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">Drag text or art directly</span>
                </div>

                <div className="flex justify-center py-6 bg-[var(--surface-input)] rounded-2xl border border-[var(--line-blue)] overflow-auto">
                  <StickerCanvas
                    design={design}
                    subjectName={
                      activeSubject
                        ? getSubjectDisplay(
                            activeSubject.name,
                            activeSubject.medium === "Auto" ? design.language : activeSubject.medium
                          )
                        : ""
                    }
                    photoOverride={activeSubject?.photoUrl}
                    interactive
                    selectedField={selectedField}
                    selectedDecorationId={selectedDecId}
                    onSelectField={(k) => {
                      setSelectedField(k);
                      setSelectedDecId(null);
                    }}
                    onSelectDecoration={(id) => setSelectedDecId(id)}
                    onMoveField={(k, x, y) => updateField(k, { x, y })}
                    onMoveDecoration={(id, x, y) =>
                      onChangeDesign({
                        ...design,
                        decorations: design.decorations.map((d) => (d.id === id ? { ...d, x, y } : d)),
                      })
                    }
                    widthPx={design.mode === "cover" ? 280 : 420}
                  />
                </div>

                {/* Card switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {design.subjects.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setPreviewSubjectIdx(idx)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          previewSubjectIdx === idx
                            ? "bg-[var(--primary-blue)] text-white"
                            : "bg-[var(--surface-input)] border border-[var(--line-blue)]"
                        }`}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSubjectChip("Untitled Book")}
                    className="text-xs font-semibold text-[var(--primary-blue)] hover:underline"
                  >
                    + Add without subject
                  </button>
                </div>
              </div>

              {/* Single Sticker PDF & A4 Print CTA */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[var(--brand)]" />
                  Single sticker PDF size & A4 Sheet
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--muted)] mb-1">Width (mm) · 20–200</label>
                    <input
                      type="number"
                      min={20}
                      max={200}
                      value={design.widthMm}
                      onChange={(e) =>
                        onChangeDesign({ ...design, widthMm: Math.max(20, Math.min(200, Number(e.target.value) || 90)) })
                      }
                      className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--muted)] mb-1">Height (mm) · 15–289</label>
                    <input
                      type="number"
                      min={15}
                      max={289}
                      value={design.heightMm}
                      onChange={(e) =>
                        onChangeDesign({ ...design, heightMm: Math.max(15, Math.min(289, Number(e.target.value) || 45)) })
                      }
                      className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-xs"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (isTrial) {
                        onRequestUpgrade("PDF export requires Full Access");
                        return;
                      }
                      exportSingleStickerPDF(
                        design,
                        activeSubject
                          ? getSubjectDisplay(
                              activeSubject.name,
                              activeSubject.medium === "Auto" ? design.language : activeSubject.medium
                            )
                          : "",
                        activeSubject?.photoUrl
                      );
                    }}
                    className="flex-1 py-2.5 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] hover:border-[var(--primary-blue)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Save single sticker PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSaveDesign(design);
                      onNavigate("a4-print-studio");
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Preview A4 print sheet
                  </button>
                </div>
              </div>
            </div>

            {/* Right Inspector Column */}
            <div className="xl:col-span-6 space-y-4">
              {/* Text Styling Inspector */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">Text styling</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextExtra: FieldKey | undefined = !design.fields.extra1.visible
                        ? "extra1"
                        : !design.fields.extra2.visible
                          ? "extra2"
                          : !design.fields.extra3.visible
                            ? "extra3"
                            : undefined;
                      if (nextExtra) {
                        updateField(nextExtra, { visible: true, text: "2026" });
                        setSelectedField(nextExtra);
                      }
                    }}
                    className="text-xs font-semibold text-[var(--primary-blue)] hover:underline"
                  >
                    + Add optional field
                  </button>
                </div>

                {/* Field Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {(["name", "subject", "grade", "school", "extra1", "extra2", "extra3"] as FieldKey[]).map((fk) => {
                    const f = design.fields[fk];
                    if (fk.startsWith("extra") && !f.visible && selectedField !== fk) return null;
                    return (
                      <button
                        key={fk}
                        type="button"
                        onClick={() => setSelectedField(fk)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                          selectedField === fk
                            ? "bg-[var(--primary-blue)] border-[var(--primary-blue)] text-white"
                            : "bg-[var(--surface-input)] border-[var(--line-blue)] text-[var(--ink)]"
                        }`}
                      >
                        {f.label} {!f.visible && "· hidden"}
                      </button>
                    );
                  })}
                </div>

                {activeField && (
                  <div className="space-y-3 border-t border-[var(--line-blue)] pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeField.visible}
                          onChange={(e) => updateField(selectedField, { visible: e.target.checked })}
                          className="accent-[var(--primary-blue)]"
                        />
                        Show on sticker
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeField.autoFit}
                          onChange={(e) => updateField(selectedField, { autoFit: e.target.checked })}
                          className="accent-[var(--primary-blue)]"
                        />
                        Fill text box automatically
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextInputField
                        label="Displayed text"
                        value={activeField.text}
                        onChange={(v) => updateField(selectedField, { text: v })}
                        typingMode={localTypingMode}
                      />
                      <div>
                        <label className="block text-xs font-medium text-[var(--muted)] mb-1">Field caption (prefix)</label>
                        <input
                          type="text"
                          value={activeField.caption || ""}
                          onChange={(e) => updateField(selectedField, { caption: e.target.value })}
                          placeholder="e.g. Name:"
                          className="w-full h-10 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3 text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[var(--muted)] mb-1">English font</label>
                        <select
                          value={activeField.englishFont}
                          onChange={(e) => updateField(selectedField, { englishFont: e.target.value })}
                          className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 text-xs"
                        >
                          {ENGLISH_FONTS.map((fn) => (
                            <option key={fn} value={fn}>
                              {fn}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[var(--muted)] mb-1">Sinhala font</label>
                        <select
                          value={activeField.sinhalaFont}
                          onChange={(e) => updateField(selectedField, { sinhalaFont: e.target.value })}
                          className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5 text-xs"
                        >
                          {SINHALA_FONTS.map((fn) => (
                            <option key={fn} value={fn}>
                              {fn}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <label className="block text-[11px] text-[var(--muted)]">Size ({activeField.fontSize}px)</label>
                        <input
                          type="range"
                          min={8}
                          max={64}
                          value={activeField.fontSize}
                          onChange={(e) => updateField(selectedField, { fontSize: Number(e.target.value) })}
                          className="w-full accent-[var(--primary-blue)]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[var(--muted)]">Box Width ({activeField.boxWidth}%)</label>
                        <input
                          type="range"
                          min={20}
                          max={95}
                          value={activeField.boxWidth}
                          onChange={(e) => updateField(selectedField, { boxWidth: Number(e.target.value) })}
                          className="w-full accent-[var(--primary-blue)]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[var(--muted)]">Rotate ({activeField.rotation}°)</label>
                        <input
                          type="range"
                          min={-45}
                          max={45}
                          value={activeField.rotation}
                          onChange={(e) => updateField(selectedField, { rotation: Number(e.target.value) })}
                          className="w-full accent-[var(--primary-blue)]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <select
                        value={activeField.weight}
                        onChange={(e) => updateField(selectedField, { weight: Number(e.target.value) as 400 | 500 | 600 | 700 | 800 })}
                        className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                      >
                        <option value={400}>Normal</option>
                        <option value={500}>Medium</option>
                        <option value={600}>Semibold</option>
                        <option value={700}>Bold</option>
                        <option value={800}>Extra Bold</option>
                      </select>
                      <select
                        value={activeField.align}
                        onChange={(e) => updateField(selectedField, { align: e.target.value as "left" | "center" | "right" })}
                        className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                      >
                        <option value="left">Left</option>
                        <option value="center">Centre</option>
                        <option value="right">Right</option>
                      </select>
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeField.outline}
                          onChange={(e) => updateField(selectedField, { outline: e.target.checked })}
                        />
                        Outline
                      </label>
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeField.shadow}
                          onChange={(e) => updateField(selectedField, { shadow: e.target.checked })}
                        />
                        Shadow
                      </label>
                    </div>

                    <ColorWell label="Text colour" value={activeField.color} onChange={(c) => updateField(selectedField, { color: c })} />
                  </div>
                )}
              </div>

              {/* Border, Paper & Illustrations */}
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[var(--brand)]" />
                  Border, paper & illustrations
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <ColorWell label="Paper background" value={design.bgColor} onChange={(c) => onChangeDesign({ ...design, bgColor: c })} compact />
                  <ColorWell label="Gradient 2" value={design.bgColor2} onChange={(c) => onChangeDesign({ ...design, bgColor2: c })} compact />
                  <ColorWell label="Border colour" value={design.borderColor} onChange={(c) => onChangeDesign({ ...design, borderColor: c })} compact />
                  <div>
                    <label className="block text-xs text-[var(--muted)] mb-1">Line style</label>
                    <select
                      value={design.borderStyle}
                      onChange={(e) => onChangeDesign({ ...design, borderStyle: e.target.value as StickerDesign["borderStyle"] })}
                      className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-xs"
                    >
                      <option value="solid">Solid</option>
                      <option value="dashed">Dashed</option>
                      <option value="none">No border</option>
                    </select>
                  </div>
                </div>

                {/* Built-in art picker */}
                <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Illustrations ({design.decorations.length})</span>
                    <button
                      type="button"
                      onClick={() => setShowAssetPicker((s) => !s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--brand-soft)] text-[var(--brand-dark)] text-xs font-semibold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {showAssetPicker ? "Close art drawer" : "Add illustration"}
                    </button>
                  </div>

                  {showAssetPicker && (
                    <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 max-h-44 overflow-y-auto p-2 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)]">
                      {allAssets.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            const decId = `dec-${Date.now()}`;
                            onChangeDesign({
                              ...design,
                              decorations: [
                                ...design.decorations,
                                {
                                  id: decId,
                                  assetId: a.id,
                                  src: a.src,
                                  x: 15,
                                  y: 50,
                                  size: 48,
                                  rotation: 0,
                                  zIndex: design.decorations.length + 1,
                                },
                              ],
                            });
                            setSelectedDecId(decId);
                          }}
                          title={a.name}
                          className="p-1.5 rounded-lg border border-[var(--line-blue)] bg-white hover:border-[var(--primary-blue)] cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={a.src} alt={a.name} className="w-8 h-8 mx-auto object-contain" />
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedDec && (
                    <div className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Selected illustration</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDesign({
                                ...design,
                                decorations: design.decorations.map((d) =>
                                  d.id === selectedDec.id ? { ...d, zIndex: d.zIndex + 1 } : d
                                ),
                              })
                            }
                            className="p-1 rounded hover:bg-[var(--surface)]"
                            title="Bring forward"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDesign({
                                ...design,
                                decorations: design.decorations.map((d) =>
                                  d.id === selectedDec.id ? { ...d, zIndex: Math.max(0, d.zIndex - 1) } : d
                                ),
                              })
                            }
                            className="p-1 rounded hover:bg-[var(--surface)]"
                            title="Send backward"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDesign({
                                ...design,
                                decorations: [
                                  ...design.decorations,
                                  { ...selectedDec, id: `dec-${Date.now()}`, x: Math.min(90, selectedDec.x + 8) },
                                ],
                              })
                            }
                            className="p-1 rounded hover:bg-[var(--surface)]"
                            title="Duplicate"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onChangeDesign({
                                ...design,
                                decorations: design.decorations.filter((d) => d.id !== selectedDec.id),
                              });
                              setSelectedDecId(null);
                            }}
                            className="p-1 rounded text-rose-600 hover:bg-rose-50"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-[var(--muted)]">Size ({selectedDec.size}%)</label>
                          <input
                            type="range"
                            min={10}
                            max={85}
                            value={selectedDec.size}
                            onChange={(e) =>
                              onChangeDesign({
                                ...design,
                                decorations: design.decorations.map((d) =>
                                  d.id === selectedDec.id ? { ...d, size: Number(e.target.value) } : d
                                ),
                              })
                            }
                            className="w-full accent-[var(--primary-blue)]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[var(--muted)] flex items-center gap-1">
                            <RotateCw className="w-3 h-3" /> Rotate ({selectedDec.rotation}°)
                          </label>
                          <input
                            type="range"
                            min={-180}
                            max={180}
                            value={selectedDec.rotation}
                            onChange={(e) =>
                              onChangeDesign({
                                ...design,
                                decorations: design.decorations.map((d) =>
                                  d.id === selectedDec.id ? { ...d, rotation: Number(e.target.value) } : d
                                ),
                              })
                            }
                            className="w-full accent-[var(--primary-blue)]"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
