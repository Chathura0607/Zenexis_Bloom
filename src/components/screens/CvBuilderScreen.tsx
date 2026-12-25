"use client";

import React, { useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { CVData } from "@/lib/types";
import { Check, Download, Plus, Printer, Save, Trash2, Upload } from "lucide-react";

interface CvBuilderScreenProps {
  savedCvs: CVData[];
  isTrial: boolean;
  onSaveCv: (cv: CVData) => void;
  onRequestUpgrade: (reason: string) => void;
}

const CV_CATEGORIES = [
  "All Templates",
  "Students & Graduates",
  "IT & Technology",
  "Healthcare",
  "Corporate",
  "Academic & Research",
  "Creative",
  "ATS-Friendly",
];

const CV_TEMPLATES_24 = [
  { id: "modern-navy", name: "Modern Navy Professional", cat: "Corporate", accent: "#1e3a8a", layout: "sidebar" },
  { id: "minimal-pro", name: "Minimal Professional", cat: "ATS-Friendly", accent: "#0f172a", layout: "classic" },
  { id: "modern-dev", name: "Modern Developer", cat: "IT & Technology", accent: "#0284c7", layout: "sidebar" },
  { id: "elegant-corp", name: "Elegant Corporate", cat: "Corporate", accent: "#334155", layout: "classic" },
  { id: "it-soft-dev", name: "IT & Software Developer", cat: "IT & Technology", accent: "#2563eb", layout: "top-bar" },
  { id: "academic-res", name: "Academic & Research", cat: "Academic & Research", accent: "#14532d", layout: "classic" },
  { id: "fresh-grad", name: "Fresh Graduate", cat: "Students & Graduates", accent: "#0d9488", layout: "top-bar" },
  { id: "healthcare-pro", name: "Healthcare Professional", cat: "Healthcare", accent: "#0369a1", layout: "sidebar" },
  { id: "data-analyst", name: "Data Analyst", cat: "IT & Technology", accent: "#4338ca", layout: "top-bar" },
  { id: "software-eng", name: "Software Engineer", cat: "IT & Technology", accent: "#1d4ed8", layout: "classic" },
  { id: "creative-port", name: "Creative Portfolio", cat: "Creative", accent: "#be185d", layout: "sidebar" },
  { id: "school-leaver", name: "School Leaver O/L & A/L", cat: "Students & Graduates", accent: "#047857", layout: "classic" },
  { id: "nursing-care", name: "Nursing & Medical Care", cat: "Healthcare", accent: "#0891b2", layout: "top-bar" },
  { id: "finance-exec", name: "Accounting & Finance", cat: "Corporate", accent: "#065f46", layout: "classic" },
  { id: "ats-clean", name: "ATS Clean Executive", cat: "ATS-Friendly", accent: "#111827", layout: "classic" },
  { id: "uiux-studio", name: "UI/UX Designer", cat: "Creative", accent: "#7c3aed", layout: "sidebar" },
  { id: "teaching-edu", name: "Teacher & Lecturer", cat: "Academic & Research", accent: "#b45309", layout: "top-bar" },
  { id: "engineering-tech", name: "Civil & Mech Engineer", cat: "IT & Technology", accent: "#334155", layout: "top-bar" },
  { id: "bank-officer", name: "Banking & Management", cat: "Corporate", accent: "#1e40af", layout: "classic" },
  { id: "intern-starter", name: "Internship Starter", cat: "Students & Graduates", accent: "#059669", layout: "top-bar" },
  { id: "pharmacist", name: "Pharmacy & Lab Tech", cat: "Healthcare", accent: "#0f766e", layout: "classic" },
  { id: "research-fellow", name: "Research Fellow", cat: "Academic & Research", accent: "#312e81", layout: "classic" },
  { id: "media-creator", name: "Media & Marketing", cat: "Creative", accent: "#e11d48", layout: "top-bar" },
  { id: "ats-standard", name: "ATS Standard Sri Lanka", cat: "ATS-Friendly", accent: "#1e293b", layout: "classic" },
];

const INITIAL_CV: CVData = {
  id: `cv-${Date.now()}`,
  templateId: "modern-navy",
  updatedAt: Date.now(),
  accentColor: "#1e3a8a",
  fontFamily: "Inter",
  fontSizePt: 10,
  personal: {
    fullName: "Kasun Tharaka Fernando",
    title: "Software & Accounts Trainee",
    email: "kasun.fernando@example.com",
    mobile: "+94 77 123 4567",
    altPhone: "",
    address: "No. 42, Temple Road, Maharagama",
    cityCountry: "Colombo, Sri Lanka",
    dob: "2002-05-14",
    nic: "200213504821",
    gender: "Male",
    nationality: "Sri Lankan",
    maritalStatus: "Single",
    summary:
      "Detail-oriented Sri Lankan graduate with strong analytical, IT, and accounting foundations, seeking to contribute to a dynamic organization.",
    linkedin: "linkedin.com/in/kasun-fernando",
    portfolio: "",
    github: "",
    photoUrl: "",
    photoShape: "circle",
    photoPosition: "right",
    photoWidthMm: 28,
    photoHeightMm: 32,
    nameBlockWidthPct: 72,
    show: {
      email: true,
      mobile: true,
      address: true,
      dob: true,
      nic: true,
      nationality: true,
      linkedin: true,
    },
  },
  olExam: {
    year: "2018",
    indexNo: "81452901",
    results: [
      { subject: "Mathematics", grade: "A" },
      { subject: "Science", grade: "A" },
      { subject: "English", grade: "A" },
      { subject: "Sinhala", grade: "A" },
      { subject: "Buddhism", grade: "A" },
      { subject: "History", grade: "B" },
      { subject: "ICT", grade: "A" },
    ],
  },
  alExam: {
    year: "2021",
    indexNo: "4512890",
    stream: "Commerce / Physical Science",
    results: [
      { subject: "Accounting", grade: "A" },
      { subject: "Business Studies", grade: "B" },
      { subject: "Economics", grade: "B" },
      { subject: "General English", grade: "A" },
    ],
  },
  education: [
    {
      id: "edu-1",
      qualification: "B.Sc. in Management & Information Technology",
      institute: "University of Kelaniya",
      period: "2022 – 2025",
      details: "Second Class Upper Division",
    },
  ],
  experience: [
    {
      id: "exp-1",
      role: "Accounts & IT Intern",
      company: "Lanka Stationery Holdings",
      period: "2025 – Present",
      description: "Managed daily invoicing, inventory tracking, and digital print production workflows.",
    },
  ],
  projects: [{ id: "prj-1", name: "Inventory & Billing Tracker", stack: "Next.js, TypeScript", description: "Automated stock and receipt system." }],
  technicalSkills: ["MS Excel", "QuickBooks", "TypeScript", "React"],
  softSkills: ["Teamwork", "Communication", "Time Management"],
  languages: ["Sinhala (Native)", "English (Fluent)", "Tamil (Basic)"],
  certifications: ["AAT Passed Finalist", "Diploma in Computer Applications"],
  awards: ["School Colours for Debating (2020)"],
  references: [
    { id: "ref-1", name: "Mr. S. Rajapaksa", role: "Senior Manager, Lanka Stationery", contact: "071 234 5678" },
  ],
  declaration: {
    text: "I hereby declare that the above particulars are true and accurate to the best of my knowledge.",
    date: "2026-12-21",
    place: "Colombo",
    signatureDataUrl: "",
  },
};

export function CvBuilderScreen({ savedCvs, isTrial, onSaveCv, onRequestUpgrade }: CvBuilderScreenProps) {
  const [cv, setCv] = useState<CVData>(INITIAL_CV);
  const [catFilter, setCatFilter] = useState("All Templates");
  const [sectionTab, setSectionTab] = useState<"templates" | "personal" | "edu" | "exp" | "style">("templates");
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const activeTpl = CV_TEMPLATES_24.find((t) => t.id === cv.templateId) || CV_TEMPLATES_24[0];
  const filteredTemplates =
    catFilter === "All Templates" ? CV_TEMPLATES_24 : CV_TEMPLATES_24.filter((t) => t.cat === catFilter);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCv({ ...cv, personal: { ...cv.personal, photoUrl: reader.result as string } });
    reader.readAsDataURL(file);
  };

  const handleDownloadPdf = () => {
    if (isTrial) {
      onRequestUpgrade("Downloading CV PDF requires Full Access");
      return;
    }
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    doc.setFontSize(18);
    doc.setTextColor(cv.accentColor);
    doc.text(cv.personal.fullName, 16, 20);
    doc.setFontSize(11);
    doc.setTextColor("#334155");
    doc.text(cv.personal.title, 16, 27);
    doc.setFontSize(9);
    doc.text(`${cv.personal.mobile}  |  ${cv.personal.email}  |  ${cv.personal.address}`, 16, 34);
    let y = 44;
    doc.setFontSize(11);
    doc.setTextColor(cv.accentColor);
    doc.text("PROFILE SUMMARY", 16, y);
    y += 6;
    doc.setFontSize(9.5);
    doc.setTextColor("#1e293b");
    const sumLines = doc.splitTextToSize(cv.personal.summary, 178);
    doc.text(sumLines, 16, y);
    y += sumLines.length * 5 + 6;

    doc.setFontSize(11);
    doc.setTextColor(cv.accentColor);
    doc.text(`G.C.E. A/L (${cv.alExam.year} · Index: ${cv.alExam.indexNo})`, 16, y);
    y += 6;
    doc.setFontSize(9.5);
    doc.setTextColor("#1e293b");
    cv.alExam.results.forEach((r) => {
      doc.text(`• ${r.subject}: ${r.grade}`, 18, y);
      y += 5;
    });

    y += 4;
    doc.setFontSize(11);
    doc.setTextColor(cv.accentColor);
    doc.text(`G.C.E. O/L (${cv.olExam.year} · Index: ${cv.olExam.indexNo})`, 16, y);
    y += 6;
    doc.setFontSize(9.5);
    doc.setTextColor("#1e293b");
    cv.olExam.results.forEach((r) => {
      doc.text(`• ${r.subject}: ${r.grade}`, 18, y);
      y += 5;
    });

    doc.save(`${cv.personal.fullName.replace(/\s+/g, "_")}-CV.pdf`);
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">LOCAL · PRIVATE CV WORKSPACE</p>
          <h1 className="text-xl font-extrabold mt-0.5">CV Builder · 24 Templates</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowSavedDrawer((s) => !s)}
            className="px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-semibold cursor-pointer"
          >
            My Saved CVs ({savedCvs.length})
          </button>
          <button
            type="button"
            onClick={() => onSaveCv({ ...cv, updatedAt: Date.now() })}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--brand)] text-white text-xs font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save CV
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>
          <button
            type="button"
            onClick={() => {
              if (isTrial) {
                onRequestUpgrade("Printing CV requires Full Access");
                return;
              }
              window.print();
            }}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[var(--primary-blue)] text-white text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print CV
          </button>
        </div>
      </div>

      {showSavedDrawer && (
        <div className="no-print rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap gap-2">
          {savedCvs.length === 0 ? (
            <span className="text-xs text-[var(--muted)]">No saved CVs yet.</span>
          ) : (
            savedCvs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCv(item);
                  setShowSavedDrawer(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-[var(--surface-input)] border border-[var(--line-blue)] text-xs font-bold cursor-pointer"
              >
                {item.personal.fullName}
              </button>
            ))
          )}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Editor Panel */}
        <div className="no-print xl:col-span-6 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["templates", "Choose Template (24)"],
                ["personal", "Personal & Photo"],
                ["edu", "O/L, A/L & Education"],
                ["exp", "Experience, Skills & Sign"],
                ["style", "Layout & Colors"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSectionTab(id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  sectionTab === id ? "bg-[var(--primary-blue)] text-white" : "bg-[var(--surface)] border border-[var(--line-blue)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {sectionTab === "templates" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {CV_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCatFilter(c)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      catFilter === c ? "bg-[var(--brand)] text-white" : "bg-[var(--surface-input)] text-[var(--muted)]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[520px] overflow-y-auto p-1">
                {filteredTemplates.map((tpl) => {
                  const sel = cv.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setCv({ ...cv, templateId: tpl.id, accentColor: tpl.accent })}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        sel ? "border-[var(--primary-blue)] ring-2 ring-[var(--primary-blue)]/25 bg-[var(--surface-input)]" : "border-[var(--line-blue)] bg-[var(--surface-input)]"
                      }`}
                    >
                      <div className="h-3 rounded-full mb-2" style={{ backgroundColor: tpl.accent }} />
                      <p className="text-xs font-bold">{tpl.name}</p>
                      <p className="text-[10px] text-[var(--muted)]">{tpl.cat}</p>
                      {sel && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-[var(--primary-blue)] font-bold mt-1">
                          <Check className="w-3 h-3" /> Selected
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {sectionTab === "personal" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--brand)] text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Profile photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                </label>
                {cv.personal.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setCv({ ...cv, personal: { ...cv.personal, photoUrl: "" } })}
                    className="text-rose-600 font-semibold"
                  >
                    Remove photo
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={cv.personal.fullName}
                  onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, fullName: e.target.value } })}
                  placeholder="Full name *"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
                <input
                  type="text"
                  value={cv.personal.title}
                  onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, title: e.target.value } })}
                  placeholder="Target role / title"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
                <input
                  type="email"
                  value={cv.personal.email}
                  onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, email: e.target.value } })}
                  placeholder="Email"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
                <input
                  type="text"
                  value={cv.personal.mobile}
                  onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, mobile: e.target.value } })}
                  placeholder="Mobile"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
                <input
                  type="text"
                  value={cv.personal.nic}
                  onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, nic: e.target.value } })}
                  placeholder="NIC Number"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
                <input
                  type="text"
                  value={cv.personal.dob}
                  onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, dob: e.target.value } })}
                  placeholder="Date of Birth"
                  className="h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
                <input
                  type="text"
                  value={cv.personal.address}
                  onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, address: e.target.value } })}
                  placeholder="Address"
                  className="sm:col-span-2 h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
                />
                <textarea
                  rows={3}
                  value={cv.personal.summary}
                  onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, summary: e.target.value } })}
                  placeholder="Career summary"
                  className="sm:col-span-2 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-3"
                />
              </div>
            </div>
          )}

          {sectionTab === "edu" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold">G.C.E. A/L Results</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCv({
                        ...cv,
                        alExam: { ...cv.alExam, results: [...cv.alExam.results, { subject: "Subject", grade: "A" }] },
                      })
                    }
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add subject
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="text"
                    value={cv.alExam.year}
                    onChange={(e) => setCv({ ...cv, alExam: { ...cv.alExam, year: e.target.value } })}
                    placeholder="Year"
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                  <input
                    type="text"
                    value={cv.alExam.indexNo}
                    onChange={(e) => setCv({ ...cv, alExam: { ...cv.alExam, indexNo: e.target.value } })}
                    placeholder="Index No."
                    className="h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  />
                </div>
                <div className="space-y-1.5">
                  {cv.alExam.results.map((r, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        type="text"
                        value={r.subject}
                        onChange={(e) =>
                          setCv({
                            ...cv,
                            alExam: {
                              ...cv.alExam,
                              results: cv.alExam.results.map((x, idx) => (idx === i ? { ...x, subject: e.target.value } : x)),
                            },
                          })
                        }
                        className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                      />
                      <input
                        type="text"
                        value={r.grade}
                        onChange={(e) =>
                          setCv({
                            ...cv,
                            alExam: {
                              ...cv.alExam,
                              results: cv.alExam.results.map((x, idx) => (idx === i ? { ...x, grade: e.target.value } : x)),
                            },
                          })
                        }
                        className="w-16 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setCv({
                            ...cv,
                            alExam: { ...cv.alExam, results: cv.alExam.results.filter((_, idx) => idx !== i) },
                          })
                        }
                        className="p-1 text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--line-blue)] pt-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold">G.C.E. O/L Results</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCv({
                        ...cv,
                        olExam: { ...cv.olExam, results: [...cv.olExam.results, { subject: "Subject", grade: "A" }] },
                      })
                    }
                    className="text-[var(--primary-blue)] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add subject
                  </button>
                </div>
                <div className="space-y-1.5">
                  {cv.olExam.results.map((r, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        type="text"
                        value={r.subject}
                        onChange={(e) =>
                          setCv({
                            ...cv,
                            olExam: {
                              ...cv.olExam,
                              results: cv.olExam.results.map((x, idx) => (idx === i ? { ...x, subject: e.target.value } : x)),
                            },
                          })
                        }
                        className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                      />
                      <input
                        type="text"
                        value={r.grade}
                        onChange={(e) =>
                          setCv({
                            ...cv,
                            olExam: {
                              ...cv.olExam,
                              results: cv.olExam.results.map((x, idx) => (idx === i ? { ...x, grade: e.target.value } : x)),
                            },
                          })
                        }
                        className="w-16 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2 text-center font-bold"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {sectionTab === "exp" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-4 text-xs">
              <div>
                <h3 className="font-bold mb-2">Technical Skills</h3>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Add skill..."
                    className="flex-1 h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] px-2.5"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!skillInput.trim()) return;
                      setCv({ ...cv, technicalSkills: [...cv.technicalSkills, skillInput.trim()] });
                      setSkillInput("");
                    }}
                    className="px-3 h-8 rounded-lg bg-[var(--brand)] text-white font-bold"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cv.technicalSkills.map((sk, idx) => (
                    <span
                      key={idx}
                      onClick={() => setCv({ ...cv, technicalSkills: cv.technicalSkills.filter((_, i) => i !== idx) })}
                      className="px-2.5 py-1 rounded-full bg-[var(--surface-input)] border border-[var(--line-blue)] cursor-pointer hover:line-through"
                    >
                      {sk} ×
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--line-blue)] pt-3 space-y-2">
                <h3 className="font-bold">Declaration & Digital Signature Pad</h3>
                <textarea
                  rows={2}
                  value={cv.declaration.text}
                  onChange={(e) => setCv({ ...cv, declaration: { ...cv.declaration, text: e.target.value } })}
                  className="w-full rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] p-2"
                />
                <div className="border border-dashed border-[var(--line-blue)] rounded-xl bg-white p-2">
                  <canvas
                    ref={sigCanvasRef}
                    width={320}
                    height={80}
                    className="w-full h-20 cursor-crosshair touch-none"
                    onMouseDown={(e) => {
                      drawingRef.current = true;
                      const ctx = sigCanvasRef.current?.getContext("2d");
                      const rect = sigCanvasRef.current?.getBoundingClientRect();
                      if (ctx && rect) {
                        ctx.beginPath();
                        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
                      }
                    }}
                    onMouseMove={(e) => {
                      if (!drawingRef.current) return;
                      const ctx = sigCanvasRef.current?.getContext("2d");
                      const rect = sigCanvasRef.current?.getBoundingClientRect();
                      if (ctx && rect) {
                        ctx.lineWidth = 2;
                        ctx.strokeStyle = "#0f172a";
                        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
                        ctx.stroke();
                      }
                    }}
                    onMouseUp={() => {
                      drawingRef.current = false;
                      if (sigCanvasRef.current) {
                        setCv({
                          ...cv,
                          declaration: { ...cv.declaration, signatureDataUrl: sigCanvasRef.current.toDataURL() },
                        });
                      }
                    }}
                  />
                  <div className="flex justify-between items-center text-[11px] text-slate-500 px-1">
                    <span>Draw signature above</span>
                    <button
                      type="button"
                      onClick={() => {
                        const ctx = sigCanvasRef.current?.getContext("2d");
                        if (ctx && sigCanvasRef.current) ctx.clearRect(0, 0, sigCanvasRef.current.width, sigCanvasRef.current.height);
                        setCv({ ...cv, declaration: { ...cv.declaration, signatureDataUrl: "" } });
                      }}
                      className="text-rose-600 font-semibold"
                    >
                      Clear signature
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {sectionTab === "style" && (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs">
              <p className="font-bold">Accent Color</p>
              <div className="flex gap-2">
                {["#1e3a8a", "#0d9488", "#be185d", "#334155", "#7c3aed", "#b45309"].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setCv({ ...cv, accentColor: hex })}
                    className={`w-7 h-7 rounded-full border cursor-pointer ${cv.accentColor === hex ? "ring-2 ring-offset-2 ring-[var(--primary-blue)]" : ""}`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[var(--muted)] mb-1">Photo shape</label>
                  <select
                    value={cv.personal.photoShape}
                    onChange={(e) => setCv({ ...cv, personal: { ...cv.personal, photoShape: e.target.value as "circle" | "square" } })}
                    className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
                  >
                    <option value="circle">Circle</option>
                    <option value="square">Square</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[var(--muted)] mb-1">Font size ({cv.fontSizePt}pt)</label>
                  <input
                    type="range"
                    min={9}
                    max={12}
                    step={0.5}
                    value={cv.fontSizePt}
                    onChange={(e) => setCv({ ...cv, fontSizePt: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Live A4 CV Preview */}
        <div className="xl:col-span-6">
          <div
            className="print-only-sheet rounded-2xl bg-white text-slate-900 border border-slate-300 shadow-lg p-7 space-y-4 min-h-[760px]"
            style={{ fontSize: `${cv.fontSizePt + 2}px` }}
          >
            {/* Header */}
            <div
              className="pb-4 border-b-2 flex items-center justify-between gap-4"
              style={{ borderColor: cv.accentColor }}
            >
              <div>
                <h2
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => setCv({ ...cv, personal: { ...cv.personal, fullName: e.currentTarget.textContent || "" } })}
                  className="text-2xl font-extrabold outline-none"
                  style={{ color: cv.accentColor }}
                >
                  {cv.personal.fullName}
                </h2>
                <p className="text-sm font-semibold text-slate-600">{cv.personal.title}</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {cv.personal.mobile} · {cv.personal.email} · {cv.personal.address}
                </p>
                <p className="text-[11px] text-slate-500">
                  NIC: {cv.personal.nic} · DOB: {cv.personal.dob} · {activeTpl.name}
                </p>
              </div>
              {cv.personal.photoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cv.personal.photoUrl}
                  alt="Profile"
                  className={`w-20 h-20 object-cover border-2 shrink-0 ${
                    cv.personal.photoShape === "circle" ? "rounded-full" : "rounded-xl"
                  }`}
                  style={{ borderColor: cv.accentColor }}
                />
              )}
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1" style={{ color: cv.accentColor }}>
                Profile Summary
              </h3>
              <p className="text-xs leading-relaxed text-slate-700">{cv.personal.summary}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1.5" style={{ color: cv.accentColor }}>
                  G.C.E. A/L ({cv.alExam.year})
                </h3>
                <div className="space-y-1 text-xs">
                  {cv.alExam.results.map((r, i) => (
                    <div key={i} className="flex justify-between border-b border-slate-100 py-0.5">
                      <span>{r.subject}</span>
                      <strong>{r.grade}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1.5" style={{ color: cv.accentColor }}>
                  G.C.E. O/L ({cv.olExam.year})
                </h3>
                <div className="space-y-1 text-xs">
                  {cv.olExam.results.map((r, i) => (
                    <div key={i} className="flex justify-between border-b border-slate-100 py-0.5">
                      <span>{r.subject}</span>
                      <strong>{r.grade}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1" style={{ color: cv.accentColor }}>
                Higher Education & Experience
              </h3>
              {cv.education.map((ed) => (
                <div key={ed.id} className="text-xs mb-2">
                  <p className="font-bold">
                    {ed.qualification} — <span className="font-normal text-slate-600">{ed.institute} ({ed.period})</span>
                  </p>
                </div>
              ))}
              {cv.experience.map((ex) => (
                <div key={ex.id} className="text-xs">
                  <p className="font-bold">
                    {ex.role} · {ex.company} ({ex.period})
                  </p>
                  <p className="text-slate-600">{ex.description}</p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider mb-1" style={{ color: cv.accentColor }}>
                Skills & Languages
              </h3>
              <p className="text-xs text-slate-700">
                <strong>Technical:</strong> {cv.technicalSkills.join(" · ")}
              </p>
              <p className="text-xs text-slate-700">
                <strong>Languages:</strong> {cv.languages.join(" · ")}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-end justify-between gap-4 text-xs">
              <div className="max-w-sm">
                <p className="italic text-slate-600">{cv.declaration.text}</p>
                <p className="mt-1 text-slate-500">
                  Date: {cv.declaration.date} · {cv.declaration.place}
                </p>
              </div>
              <div className="text-center">
                {cv.declaration.signatureDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cv.declaration.signatureDataUrl} alt="Signature" className="h-10 mx-auto object-contain" />
                )}
                <p className="border-t border-slate-400 px-4 pt-1 text-[10px]">Signature</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
