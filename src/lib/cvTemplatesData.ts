import { CVData } from "./types";

export type CvLayoutKind =
  | "sidebar"
  | "sidebar-right"
  | "top-bar"
  | "split-header"
  | "executive"
  | "classic"
  | "minimal-ats"
  | "curved-photo"
  | "arch-photo"
  | "editorial-photo"
  | "card-photo"
  | "offset-photo";

export interface CvTemplateDef {
  id: string;
  name: string;
  cat: string;
  accent: string;
  secondary: string;
  layout: CvLayoutKind;
  fontFamily: string;
  photoShape: "circle" | "square";
  tag: string;
  photoFirst?: boolean;
}

export const CV_SAMPLE_PORTRAITS = [
  { id: "male", label: "Sample Male", src: "/art/cv-sample-male.jpg" },
  { id: "female", label: "Sample Female", src: "/art/cv-sample-female.jpg" },
] as const;

export const CV_CATEGORIES = [
  "All Templates",
  "Photo CVs",
  "Students & Graduates",
  "IT & Technology",
  "Corporate & Finance",
  "Healthcare",
  "Engineering",
  "Academic & Teaching",
  "Creative & Media",
  "Hospitality & Overseas",
  "ATS-Friendly",
] as const;

export const CV_LAYOUT_LABELS: { id: CvLayoutKind; label: string; desc: string }[] = [
  { id: "curved-photo", label: "Curved Halo", desc: "Wave header with overlapping halo portrait" },
  { id: "arch-photo", label: "Arch Studio", desc: "Editorial arch-topped frame & warm studio card" },
  { id: "editorial-photo", label: "Magazine Portrait", desc: "Full-height side portrait & bold headline" },
  { id: "card-photo", label: "Floating Card", desc: "Elevated profile card over gradient banner" },
  { id: "offset-photo", label: "Offset Frame", desc: "Modern geometric matte backing behind photo" },
  { id: "sidebar", label: "Left Sidebar", desc: "Bold left color rail with photo & skills" },
  { id: "sidebar-right", label: "Right Rail", desc: "Wide main column with sleek right rail" },
  { id: "top-bar", label: "Hero Banner", desc: "Full-width colored header with portrait" },
  { id: "split-header", label: "Split Header", desc: "Dual-tone photo + title header block" },
  { id: "executive", label: "Executive Serif", desc: "Centered formal header with double rule" },
  { id: "classic", label: "Classic Formal", desc: "Traditional Sri Lankan passport-photo layout" },
  { id: "minimal-ats", label: "Minimal ATS", desc: "Clean single-column parser-friendly format" },
];

export const CV_FONT_OPTIONS = [
  { value: "Inter", label: "Inter (Modern Clean)" },
  { value: "DM Sans", label: "DM Sans (Crisp Geometric)" },
  { value: "Lato", label: "Lato (Corporate Friendly)" },
  { value: "Roboto", label: "Roboto (Balanced Neutral)" },
  { value: "Poppins", label: "Poppins (Bold Contemporary)" },
  { value: "Montserrat", label: "Montserrat (Sharp Executive)" },
  { value: "Lora", label: "Lora (Classic Editorial Serif)" },
  { value: "Playfair Display", label: "Playfair Display (Luxury Serif)" },
  { value: "Cinzel", label: "Cinzel (Formal Prestige)" },
  { value: "Noto Sans Sinhala", label: "Noto Sans Sinhala (සිංහල)" },
  { value: "Noto Serif Sinhala", label: "Noto Serif Sinhala (සිංහල Serif)" },
  { value: "Abhaya Libre", label: "Abhaya Libre (Classic Sinhala)" },
  { value: "Yaldevi", label: "Yaldevi (Modern Sinhala)" },
];

export const CV_ACCENT_SWATCHES = [
  { hex: "#1e3a8a", name: "Royal Navy" },
  { hex: "#0f172a", name: "Obsidian" },
  { hex: "#0f766e", name: "Deep Teal" },
  { hex: "#14532d", name: "Forest Green" },
  { hex: "#334155", name: "Slate Steel" },
  { hex: "#1d4ed8", name: "Tech Blue" },
  { hex: "#4338ca", name: "Indigo" },
  { hex: "#7c2d12", name: "Espresso" },
  { hex: "#881337", name: "Burgundy" },
  { hex: "#6d28d9", name: "Plum Violet" },
  { hex: "#b45309", name: "Bronze Gold" },
  { hex: "#0369a1", name: "Ocean Sky" },
];

export const CV_TEMPLATES_60: CvTemplateDef[] = [
  // Photo-First Signature Designer Templates (12)
  { id: "photo-wave-navy", name: "Curved Halo Navy", cat: "Photo CVs", accent: "#1e3a8a", secondary: "#dbeafe", layout: "curved-photo", fontFamily: "Inter", photoShape: "circle", tag: "Photo Pro", photoFirst: true },
  { id: "photo-arch-emerald", name: "Arch Studio Sage", cat: "Photo CVs", accent: "#14532d", secondary: "#ecfdf5", layout: "arch-photo", fontFamily: "Lora", photoShape: "square", tag: "Trending", photoFirst: true },
  { id: "photo-mag-obsidian", name: "Magazine Executive", cat: "Photo CVs", accent: "#0f172a", secondary: "#f1f5f9", layout: "editorial-photo", fontFamily: "Cinzel", photoShape: "square", tag: "Luxury", photoFirst: true },
  { id: "photo-card-indigo", name: "Floating Card Tech", cat: "Photo CVs", accent: "#3730a3", secondary: "#e0e7ff", layout: "card-photo", fontFamily: "Inter", photoShape: "square", tag: "Modern", photoFirst: true },
  { id: "photo-offset-ocean", name: "Offset Frame Ocean", cat: "Photo CVs", accent: "#0369a1", secondary: "#e0f2fe", layout: "offset-photo", fontFamily: "Montserrat", photoShape: "square", tag: "Agency", photoFirst: true },
  { id: "photo-wave-teal", name: "Curved Halo Teal", cat: "Photo CVs", accent: "#0f766e", secondary: "#ccfbf1", layout: "curved-photo", fontFamily: "DM Sans", photoShape: "circle", tag: "Popular", photoFirst: true },
  { id: "photo-arch-espresso", name: "Arch Studio Espresso", cat: "Photo CVs", accent: "#7c2d12", secondary: "#fef3c7", layout: "arch-photo", fontFamily: "Playfair Display", photoShape: "square", tag: "Boutique", photoFirst: true },
  { id: "photo-mag-royal", name: "Magazine Corporate", cat: "Photo CVs", accent: "#1e40af", secondary: "#eff6ff", layout: "editorial-photo", fontFamily: "Montserrat", photoShape: "square", tag: "Bold", photoFirst: true },
  { id: "photo-wave-burgundy", name: "Curved Halo Burgundy", cat: "Photo CVs", accent: "#881337", secondary: "#ffe4e6", layout: "curved-photo", fontFamily: "Poppins", photoShape: "circle", tag: "Signature", photoFirst: true },
  { id: "photo-arch-plum", name: "Arch Studio Plum", cat: "Photo CVs", accent: "#581c87", secondary: "#f3e8ff", layout: "arch-photo", fontFamily: "DM Sans", photoShape: "square", tag: "Creative", photoFirst: true },
  { id: "photo-mag-bronze", name: "Magazine Hospitality", cat: "Photo CVs", accent: "#92400e", secondary: "#fef3c7", layout: "editorial-photo", fontFamily: "Lora", photoShape: "square", tag: "5-Star", photoFirst: true },
  { id: "photo-card-slate", name: "Floating Card Classic", cat: "Photo CVs", accent: "#334155", secondary: "#f1f5f9", layout: "card-photo", fontFamily: "Lato", photoShape: "circle", tag: "Clean", photoFirst: true },

  // Corporate & Finance (6)
  { id: "modern-navy", name: "Modern Navy Rail", cat: "Corporate & Finance", accent: "#1e3a8a", secondary: "#dbeafe", layout: "sidebar", fontFamily: "Inter", photoShape: "circle", tag: "Bestseller" },
  { id: "boardroom-serif", name: "Boardroom Executive", cat: "Corporate & Finance", accent: "#0f172a", secondary: "#f1f5f9", layout: "executive", fontFamily: "Lora", photoShape: "square", tag: "Luxury" },
  { id: "banking-officer", name: "Commercial Banker", cat: "Corporate & Finance", accent: "#1e40af", secondary: "#eff6ff", layout: "classic", fontFamily: "Lato", photoShape: "square", tag: "LK Formal" },
  { id: "audit-chartered", name: "Chartered Accountant", cat: "Corporate & Finance", accent: "#065f46", secondary: "#ecfdf5", layout: "split-header", fontFamily: "DM Sans", photoShape: "square", tag: "Finance" },
  { id: "mgmt-consultant", name: "Management Consultant", cat: "Corporate & Finance", accent: "#334155", secondary: "#e2e8f0", layout: "sidebar-right", fontFamily: "Montserrat", photoShape: "circle", tag: "Modern" },
  { id: "corporate-hr", name: "HR & Operations Lead", cat: "Corporate & Finance", accent: "#7c2d12", secondary: "#ffedd5", layout: "top-bar", fontFamily: "Poppins", photoShape: "circle", tag: "Clean" },

  // IT & Technology (6)
  { id: "dev-obsidian", name: "Developer Dark Rail", cat: "IT & Technology", accent: "#0f172a", secondary: "#38bdf8", layout: "sidebar", fontFamily: "DM Sans", photoShape: "circle", tag: "Tech" },
  { id: "cloud-architect", name: "Cloud & DevOps Pro", cat: "IT & Technology", accent: "#0284c7", secondary: "#e0f2fe", layout: "top-bar", fontFamily: "Inter", photoShape: "square", tag: "Popular" },
  { id: "fullstack-right", name: "Full-Stack Engineer", cat: "IT & Technology", accent: "#4338ca", secondary: "#e0e7ff", layout: "sidebar-right", fontFamily: "Roboto", photoShape: "circle", tag: "Sharp" },
  { id: "data-scientist", name: "Data & AI Specialist", cat: "IT & Technology", accent: "#1d4ed8", secondary: "#dbeafe", layout: "split-header", fontFamily: "Inter", photoShape: "square", tag: "Analytics" },
  { id: "qa-cyber", name: "QA & Cyber Security", cat: "IT & Technology", accent: "#1e293b", secondary: "#cbd5e1", layout: "minimal-ats", fontFamily: "DM Sans", photoShape: "square", tag: "ATS 100%" },
  { id: "product-lead", name: "Product Manager", cat: "IT & Technology", accent: "#0f766e", secondary: "#ccfbf1", layout: "executive", fontFamily: "Lato", photoShape: "circle", tag: "Lead" },

  // Students & Graduates (6)
  { id: "school-leaver-lk", name: "School Leaver O/L & A/L", cat: "Students & Graduates", accent: "#047857", secondary: "#d1fae5", layout: "classic", fontFamily: "Lato", photoShape: "square", tag: "LK #1" },
  { id: "fresh-grad-teal", name: "Fresh Graduate Teal", cat: "Students & Graduates", accent: "#0d9488", secondary: "#ccfbf1", layout: "top-bar", fontFamily: "Poppins", photoShape: "circle", tag: "Campus" },
  { id: "intern-starter", name: "Internship Starter", cat: "Students & Graduates", accent: "#2563eb", secondary: "#dbeafe", layout: "split-header", fontFamily: "Inter", photoShape: "circle", tag: "Bright" },
  { id: "uni-honours", name: "University Honours", cat: "Students & Graduates", accent: "#1e3a8a", secondary: "#eff6ff", layout: "sidebar", fontFamily: "DM Sans", photoShape: "circle", tag: "Degree" },
  { id: "scholarship-cv", name: "Scholarship Application", cat: "Students & Graduates", accent: "#312e81", secondary: "#e0e7ff", layout: "executive", fontFamily: "Lora", photoShape: "square", tag: "Academic" },
  { id: "vocational-trainee", name: "NVQ & Technical Trainee", cat: "Students & Graduates", accent: "#334155", secondary: "#f1f5f9", layout: "minimal-ats", fontFamily: "Roboto", photoShape: "square", tag: "NVQ" },

  // Healthcare (5)
  { id: "medical-officer", name: "Medical Officer (MBBS)", cat: "Healthcare", accent: "#0369a1", secondary: "#e0f2fe", layout: "classic", fontFamily: "Lora", photoShape: "square", tag: "Clinical" },
  { id: "nursing-care", name: "Nursing & Caregiver", cat: "Healthcare", accent: "#0891b2", secondary: "#cffafe", layout: "top-bar", fontFamily: "Lato", photoShape: "circle", tag: "UK/EU" },
  { id: "pharmacist-pro", name: "Pharmacy & Lab Tech", cat: "Healthcare", accent: "#0f766e", secondary: "#ccfbf1", layout: "sidebar", fontFamily: "Inter", photoShape: "circle", tag: "Clean" },
  { id: "dental-clinic", name: "Dental & Allied Health", cat: "Healthcare", accent: "#155e75", secondary: "#ecfeff", layout: "split-header", fontFamily: "DM Sans", photoShape: "circle", tag: "Fresh" },
  { id: "care-overseas", name: "Care Assistant ATS", cat: "Healthcare", accent: "#1e293b", secondary: "#f1f5f9", layout: "minimal-ats", fontFamily: "Roboto", photoShape: "square", tag: "ATS" },

  // Engineering (5)
  { id: "civil-blueprint", name: "Civil & Site Engineer", cat: "Engineering", accent: "#1e3a5f", secondary: "#dbeafe", layout: "split-header", fontFamily: "Montserrat", photoShape: "square", tag: "Field" },
  { id: "mech-precision", name: "Mechanical Engineer", cat: "Engineering", accent: "#334155", secondary: "#e2e8f0", layout: "sidebar", fontFamily: "Roboto", photoShape: "square", tag: "CAD" },
  { id: "elec-grid", name: "Electrical & Electronics", cat: "Engineering", accent: "#b45309", secondary: "#fef3c7", layout: "top-bar", fontFamily: "DM Sans", photoShape: "square", tag: "Power" },
  { id: "qs-contracts", name: "Quantity Surveyor (QS)", cat: "Engineering", accent: "#14532d", secondary: "#dcfce7", layout: "sidebar-right", fontFamily: "Inter", photoShape: "square", tag: "Gulf/LK" },
  { id: "auto-industrial", name: "Industrial & Auto Tech", cat: "Engineering", accent: "#0f172a", secondary: "#f1f5f9", layout: "classic", fontFamily: "Lato", photoShape: "square", tag: "Formal" },

  // Academic & Teaching (5)
  { id: "senior-lecturer", name: "University Lecturer", cat: "Academic & Teaching", accent: "#14532d", secondary: "#ecfdf5", layout: "executive", fontFamily: "Lora", photoShape: "square", tag: "Prestige" },
  { id: "school-teacher", name: "School Teacher Formal", cat: "Academic & Teaching", accent: "#92400e", secondary: "#fef3c7", layout: "classic", fontFamily: "Playfair Display", photoShape: "square", tag: "Educator" },
  { id: "research-fellow", name: "Research Fellow", cat: "Academic & Teaching", accent: "#312e81", secondary: "#e0e7ff", layout: "sidebar-right", fontFamily: "Lora", photoShape: "circle", tag: "PhD/MSc" },
  { id: "montessori-tutor", name: "Primary & Montessori", cat: "Academic & Teaching", accent: "#be185d", secondary: "#fce7f3", layout: "top-bar", fontFamily: "Poppins", photoShape: "circle", tag: "Warm" },
  { id: "sinhala-academic", name: "Sinhala Formal CV (සිංහල)", cat: "Academic & Teaching", accent: "#1e3a8a", secondary: "#eff6ff", layout: "classic", fontFamily: "Noto Serif Sinhala", photoShape: "square", tag: "සිංහල" },

  // Creative & Media (5)
  { id: "creative-burgundy", name: "Creative Director", cat: "Creative & Media", accent: "#881337", secondary: "#ffe4e6", layout: "sidebar", fontFamily: "Poppins", photoShape: "circle", tag: "Bold" },
  { id: "uiux-violet", name: "UI/UX Product Designer", cat: "Creative & Media", accent: "#6d28d9", secondary: "#ede9fe", layout: "sidebar-right", fontFamily: "DM Sans", photoShape: "circle", tag: "Studio" },
  { id: "brand-marketer", name: "Brand & Social Media", cat: "Creative & Media", accent: "#be123c", secondary: "#fff1f2", layout: "split-header", fontFamily: "Montserrat", photoShape: "circle", tag: "Viral" },
  { id: "video-photo", name: "Photographer & Editor", cat: "Creative & Media", accent: "#0f172a", secondary: "#f5f5f4", layout: "top-bar", fontFamily: "Playfair Display", photoShape: "square", tag: "Portfolio" },
  { id: "journalist-copy", name: "Writer & Journalist", cat: "Creative & Media", accent: "#7c2d12", secondary: "#ffedd5", layout: "executive", fontFamily: "Lora", photoShape: "circle", tag: "Editorial" },

  // Hospitality & Overseas (5)
  { id: "hotel-exec", name: "Hotel & Hospitality", cat: "Hospitality & Overseas", accent: "#7c2d12", secondary: "#fef3c7", layout: "executive", fontFamily: "Playfair Display", photoShape: "circle", tag: "5-Star" },
  { id: "gulf-work-pro", name: "Dubai / Gulf Job CV", cat: "Hospitality & Overseas", accent: "#1e3a8a", secondary: "#dbeafe", layout: "split-header", fontFamily: "Inter", photoShape: "square", tag: "GCC" },
  { id: "aviation-crew", name: "Cabin Crew & Tourism", cat: "Hospitality & Overseas", accent: "#881337", secondary: "#fce7f3", layout: "sidebar", fontFamily: "Montserrat", photoShape: "circle", tag: "Global" },
  { id: "culinary-chef", name: "Chef & F&B Manager", cat: "Hospitality & Overseas", accent: "#0f172a", secondary: "#fef3c7", layout: "top-bar", fontFamily: "Lato", photoShape: "square", tag: "Culinary" },
  { id: "driver-logistics", name: "Logistics & Overseas", cat: "Hospitality & Overseas", accent: "#0369a1", secondary: "#e0f2fe", layout: "classic", fontFamily: "Roboto", photoShape: "square", tag: "Clear" },

  // ATS-Friendly (5)
  { id: "ats-harvard", name: "Harvard ATS Classic", cat: "ATS-Friendly", accent: "#111827", secondary: "#f3f4f6", layout: "minimal-ats", fontFamily: "Lora", photoShape: "square", tag: "Top Pick" },
  { id: "ats-tech-modern", name: "Modern Tech ATS", cat: "ATS-Friendly", accent: "#1e293b", secondary: "#e2e8f0", layout: "minimal-ats", fontFamily: "Inter", photoShape: "square", tag: "Parser OK" },
  { id: "ats-navy-clean", name: "Clean Navy Standard", cat: "ATS-Friendly", accent: "#1e3a8a", secondary: "#eff6ff", layout: "classic", fontFamily: "Lato", photoShape: "square", tag: "Balanced" },
  { id: "ats-gov-lk", name: "Sri Lanka Gov / Public", cat: "ATS-Friendly", accent: "#0f172a", secondary: "#f8fafc", layout: "classic", fontFamily: "Roboto", photoShape: "square", tag: "Official" },
  { id: "ats-sinhala-clean", name: "ATS සිංහල Simple", cat: "ATS-Friendly", accent: "#1e293b", secondary: "#f1f5f9", layout: "minimal-ats", fontFamily: "Noto Sans Sinhala", photoShape: "square", tag: "සිංහල" },
];

export const CV_TEMPLATES_48 = CV_TEMPLATES_60;

export interface CvPreset {
  id: string;
  label: string;
  desc: string;
  build: () => CVData;
}

const DEFAULT_SHOW: Record<string, boolean> = {
  email: true,
  mobile: true,
  altPhone: true,
  address: true,
  cityCountry: true,
  dob: true,
  nic: true,
  gender: true,
  nationality: true,
  maritalStatus: true,
  linkedin: true,
  github: true,
  portfolio: true,
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function createBlankCv(templateId = "modern-navy"): CVData {
  const tpl = CV_TEMPLATES_48.find((t) => t.id === templateId) || CV_TEMPLATES_48[0];
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: makeId("cv"),
    templateId: tpl.id,
    updatedAt: Date.now(),
    accentColor: tpl.accent,
    fontFamily: tpl.fontFamily,
    fontSizePt: 10,
    personal: {
      fullName: "Your Full Name",
      title: "Target Job Title",
      email: "name@example.com",
      mobile: "+94 77 000 0000",
      altPhone: "",
      address: "Street Address, Town",
      cityCountry: "Colombo, Sri Lanka",
      dob: "",
      nic: "",
      gender: "",
      nationality: "Sri Lankan",
      maritalStatus: "",
      summary: "Write a focused 2–3 sentence summary highlighting your strengths, qualifications, and career goal.",
      linkedin: "",
      portfolio: "",
      github: "",
      photoUrl: "",
      photoShape: tpl.photoShape,
      photoPosition: "right",
      photoWidthMm: 28,
      photoHeightMm: 34,
      nameBlockWidthPct: 72,
      show: { ...DEFAULT_SHOW },
    },
    olExam: { year: "", indexNo: "", results: [] },
    alExam: { year: "", indexNo: "", stream: "", results: [] },
    education: [],
    experience: [],
    projects: [],
    technicalSkills: [],
    softSkills: [],
    languages: ["Sinhala (Native)", "English (Fluent)"],
    certifications: [],
    awards: [],
    references: [
      { id: makeId("ref"), name: "Referee Name", role: "Designation, Organization", contact: "071 000 0000" },
    ],
    declaration: {
      text: "I hereby declare that the above particulars are true and accurate to the best of my knowledge.",
      date: today,
      place: "Colombo",
      signatureDataUrl: "",
    },
  };
}

export const CV_SAMPLE_PRESETS: CvPreset[] = [
  {
    id: "school-leaver",
    label: "School Leaver (O/L & A/L)",
    desc: "Ideal for trainees, banks, offices & scholarships",
    build: () => ({
      ...createBlankCv("school-leaver-lk"),
      accentColor: "#047857",
      fontFamily: "Lato",
      personal: {
        ...createBlankCv().personal,
        fullName: "Nethmi Kavindya Perera",
        title: "Management & Banking Trainee Applicant",
        email: "nethmi.perera@example.com",
        mobile: "+94 71 456 7890",
        altPhone: "+94 11 285 4412",
        address: "No. 18, Galle Road, Moratuwa",
        cityCountry: "Colombo, Sri Lanka",
        dob: "2006-08-22",
        nic: "200673501294",
        gender: "Female",
        nationality: "Sri Lankan",
        maritalStatus: "Single",
        summary:
          "Motivated and disciplined A/L Commerce graduate with strong analytical skills, excellent communication in Sinhala and English, and eagerness to build a professional career in banking and administration.",
        photoShape: "square",
        show: { ...DEFAULT_SHOW },
      },
      alExam: {
        year: "2024",
        indexNo: "7184520",
        stream: "Commerce Stream",
        results: [
          { subject: "Accounting", grade: "A" },
          { subject: "Business Studies", grade: "A" },
          { subject: "Economics", grade: "B" },
          { subject: "General English", grade: "A" },
          { subject: "Common General Test", grade: "78%" },
        ],
      },
      olExam: {
        year: "2021",
        indexNo: "14528901",
        results: [
          { subject: "Mathematics", grade: "A" },
          { subject: "Science", grade: "A" },
          { subject: "English", grade: "A" },
          { subject: "Sinhala", grade: "A" },
          { subject: "Buddhism", grade: "A" },
          { subject: "History", grade: "A" },
          { subject: "ICT", grade: "A" },
          { subject: "Business & Acc.", grade: "A" },
          { subject: "Dancing", grade: "B" },
        ],
      },
      education: [
        { id: makeId("edu"), qualification: "Certificate in Computer Applications & MS Office", institute: "IDM Nations Campus", period: "2025", details: "Distinction pass (Word, Excel, PowerPoint)" },
      ],
      experience: [],
      projects: [],
      technicalSkills: ["MS Excel", "MS Word", "Typing (Sinhala & English)", "Basic Bookkeeping", "Email & Internet"],
      softSkills: ["Teamwork", "Customer Service", "Time Management", "Leadership"],
      languages: ["Sinhala (Native)", "English (Fluent)", "Tamil (Basic)"],
      certifications: ["AAT Level I Completed", "School Prefect Certificate (2023–2024)"],
      awards: ["All-Island Debating Finalist (2023)", "Best Speaker — Commerce Day (2024)"],
      references: [
        { id: makeId("ref"), name: "Mrs. D. Jayawardena", role: "Senior Commerce Teacher, Princess of Wales' College", contact: "071 234 5678" },
        { id: makeId("ref"), name: "Mr. R. Fernando", role: "Branch Manager, Bank of Ceylon — Moratuwa", contact: "077 987 6543" },
      ],
    }),
  },
  {
    id: "software-dev",
    label: "IT / Software Engineer",
    desc: "Modern tech rail with projects, GitHub & stack",
    build: () => ({
      ...createBlankCv("dev-obsidian"),
      accentColor: "#0f172a",
      fontFamily: "DM Sans",
      personal: {
        ...createBlankCv().personal,
        fullName: "Kasun Tharaka Fernando",
        title: "Full-Stack Software Engineer",
        email: "kasun.dev@example.com",
        mobile: "+94 77 123 4567",
        altPhone: "",
        address: "No. 42, Temple Road, Maharagama",
        cityCountry: "Colombo, Sri Lanka",
        dob: "1999-05-14",
        nic: "199913504821",
        gender: "Male",
        nationality: "Sri Lankan",
        maritalStatus: "Single",
        linkedin: "linkedin.com/in/kasun-fernando",
        github: "github.com/kasun-dev",
        portfolio: "kasun.dev",
        summary:
          "Full-stack software engineer with 3+ years of experience building scalable Next.js, TypeScript, and PostgreSQL web applications. Passionate about clean architecture, fast UIs, and reliable production deployments.",
        photoShape: "circle",
        show: { ...DEFAULT_SHOW, maritalStatus: false, gender: false },
      },
      education: [
        { id: makeId("edu"), qualification: "B.Sc. (Hons) in Software Engineering", institute: "University of Kelaniya", period: "2019 – 2023", details: "First Class Honours · GPA 3.78/4.00" },
      ],
      experience: [
        { id: makeId("exp"), role: "Software Engineer", company: "Lanka Cloud Labs (Pvt) Ltd", period: "2023 – Present", description: "Led development of multi-tenant SaaS billing dashboards in Next.js 15 & PostgreSQL, cutting query latency by 45% and supporting 12,000+ monthly active users." },
        { id: makeId("exp"), role: "Software Engineering Intern", company: "Apex Digital Systems", period: "2022 – 2023", description: "Built REST APIs in Node.js and automated CI/CD regression checks with GitHub Actions and Playwright." },
      ],
      projects: [
        { id: makeId("prj"), name: "POS & Inventory Studio", stack: "Next.js, Drizzle, Neon", description: "Offline-friendly retail billing and barcode tracker used by 20+ Sri Lankan bookshops." },
        { id: makeId("prj"), name: "Unicode Singlish Engine", stack: "TypeScript", description: "Lightweight client-side transliteration library for Sinhala & Tamil forms." },
      ],
      alExam: {
        year: "2018",
        indexNo: "4512890",
        stream: "Physical Science",
        results: [
          { subject: "Combined Mathematics", grade: "A" },
          { subject: "Physics", grade: "B" },
          { subject: "ICT", grade: "A" },
        ],
      },
      olExam: {
        year: "2015",
        indexNo: "81452901",
        results: [
          { subject: "Mathematics", grade: "A" },
          { subject: "Science", grade: "A" },
          { subject: "English", grade: "A" },
          { subject: "ICT", grade: "A" },
          { subject: "Sinhala", grade: "A" },
          { subject: "History", grade: "A" },
        ],
      },
      technicalSkills: ["TypeScript", "React / Next.js", "Node.js", "PostgreSQL", "Tailwind CSS", "Docker", "REST / GraphQL", "Git & CI/CD"],
      softSkills: ["System Design", "Agile Collaboration", "Code Mentoring", "Problem Solving"],
      languages: ["English (Fluent)", "Sinhala (Native)"],
      certifications: ["AWS Certified Cloud Practitioner (2024)", "Meta Front-End Developer Certificate"],
      awards: ["Hackathon Winner — SLIIT CodeFest (2022)"],
      references: [
        { id: makeId("ref"), name: "Dr. S. Gunasekara", role: "Senior Lecturer, University of Kelaniya", contact: "071 334 8899" },
        { id: makeId("ref"), name: "Mr. K. Perera", role: "Engineering Lead, Lanka Cloud Labs", contact: "077 552 1044" },
      ],
    }),
  },
  {
    id: "accounts-finance",
    label: "Accounts & Banking",
    desc: "Structured corporate layout for audit & finance",
    build: () => ({
      ...createBlankCv("audit-chartered"),
      accentColor: "#065f46",
      fontFamily: "DM Sans",
      personal: {
        ...createBlankCv().personal,
        fullName: "Thilini Madhushani Silva",
        title: "Senior Accounts Executive",
        email: "thilini.silva@example.com",
        mobile: "+94 76 345 9988",
        address: "No. 105, Kandy Road, Kadawatha",
        cityCountry: "Gampaha, Sri Lanka",
        dob: "1996-11-03",
        nic: "199680804521",
        gender: "Female",
        nationality: "Sri Lankan",
        maritalStatus: "Single",
        linkedin: "linkedin.com/in/thilini-silva-aca",
        summary:
          "Results-driven CA Sri Lanka Corporate Level candidate with 5 years of hands-on experience in financial reporting, tax compliance (VAT/SSCL/APIT), payroll, and QuickBooks/SAP ERP workflows.",
        photoShape: "square",
        show: { ...DEFAULT_SHOW },
      },
      education: [
        { id: makeId("edu"), qualification: "B.Sc. Accounting (Special)", institute: "University of Sri Jayewardenepura", period: "2016 – 2020", details: "Second Class Upper Division" },
        { id: makeId("edu"), qualification: "CA Sri Lanka — Corporate Level", institute: "Institute of Chartered Accountants", period: "2021 – Present", details: "3 papers pending for Final" },
      ],
      experience: [
        { id: makeId("exp"), role: "Senior Accounts Executive", company: "Ceylon Agro Exports (Pvt) Ltd", period: "2022 – Present", description: "Prepare monthly management accounts, reconcile L/C export payments, handle IRD VAT/SSCL filings, and coordinate annual external audits." },
        { id: makeId("exp"), role: "Audit Associate", company: "BDO Partners Sri Lanka", period: "2020 – 2022", description: "Executed statutory audits across manufacturing, retail, and banking clients." },
      ],
      alExam: {
        year: "2015",
        indexNo: "5214908",
        stream: "Commerce Stream",
        results: [
          { subject: "Accounting", grade: "A" },
          { subject: "Business Studies", grade: "A" },
          { subject: "Economics", grade: "A" },
        ],
      },
      olExam: { year: "2012", indexNo: "23415678", results: [{ subject: "Mathematics", grade: "A" }, { subject: "English", grade: "A" }, { subject: "Commerce", grade: "A" }] },
      technicalSkills: ["QuickBooks Online", "SAP B1", "Xero", "Advanced Excel", "LKAS / SLFRS", "Tax Filing (RAMIS)"],
      softSkills: ["Attention to Detail", "Audit Coordination", "Stakeholder Reporting"],
      languages: ["Sinhala (Native)", "English (Fluent)"],
      certifications: ["AAT Passed Finalist", "Diploma in Taxation — CA Sri Lanka"],
      awards: ["Employee of the Quarter (Q3 2024)"],
      references: [
        { id: makeId("ref"), name: "Mr. P. Wickramasinghe", role: "Financial Controller, Ceylon Agro Exports", contact: "077 411 2299" },
        { id: makeId("ref"), name: "Mrs. N. De Alwis", role: "Audit Manager, BDO Partners", contact: "071 889 3344" },
      ],
    }),
  },
  {
    id: "teacher-lecturer",
    label: "Teacher & Lecturer",
    desc: "Elegant serif layout for schools & institutes",
    build: () => ({
      ...createBlankCv("senior-lecturer"),
      accentColor: "#14532d",
      fontFamily: "Lora",
      personal: {
        ...createBlankCv().personal,
        fullName: "Sanduni Harshani Jayawardena",
        title: "English & ICT Teacher (Secondary)",
        email: "sanduni.edu@example.com",
        mobile: "+94 71 789 4561",
        address: "No. 28, Peradeniya Road, Kandy",
        cityCountry: "Kandy, Sri Lanka",
        dob: "1994-03-19",
        nic: "199457901234",
        gender: "Female",
        nationality: "Sri Lankan",
        maritalStatus: "Married",
        summary:
          "Dedicated educator with 6+ years of classroom and online teaching experience across Sri Lankan National and Cambridge O/L curricula. Skilled in interactive lesson design, student mentoring, and exam preparation.",
        photoShape: "square",
        show: { ...DEFAULT_SHOW },
      },
      education: [
        { id: makeId("edu"), qualification: "B.Ed. (Hons) in English Language Teaching", institute: "University of Peradeniya", period: "2015 – 2019", details: "Second Class Upper" },
        { id: makeId("edu"), qualification: "Postgraduate Diploma in Education (PGDE)", institute: "Open University of Sri Lanka", period: "2021 – 2022", details: "Merit Pass" },
      ],
      experience: [
        { id: makeId("exp"), role: "Senior English Teacher", company: "Hill Country International School", period: "2020 – Present", description: "Delivered Grades 6–11 English & Literature with 96% A/B pass rate in Cambridge IGCSE exams. Coordinated English Literary Association." },
      ],
      alExam: {
        year: "2014",
        indexNo: "3124567",
        stream: "Arts Stream",
        results: [
          { subject: "English Literature", grade: "A" },
          { subject: "Political Science", grade: "A" },
          { subject: "ICT", grade: "B" },
        ],
      },
      olExam: { year: "2011", indexNo: "11223344", results: [{ subject: "English", grade: "A" }, { subject: "Sinhala", grade: "A" }, { subject: "Mathematics", grade: "A" }] },
      technicalSkills: ["Smartboard & Google Classroom", "Curriculum Design", "Assessment Rubrics", "Zoom / MS Teams"],
      softSkills: ["Empathy & Mentoring", "Public Speaking", "Classroom Leadership"],
      languages: ["Sinhala (Native)", "English (Fluent)", "Tamil (Conversational)"],
      certifications: ["TESOL Certified Instructor", "Cambridge Assessment Workshop (2023)"],
      awards: ["Best Innovative Teacher Award (2023)"],
      references: [
        { id: makeId("ref"), name: "Mr. H. Wijesekera", role: "Principal, Hill Country International School", contact: "081 222 4455" },
      ],
    }),
  },
  {
    id: "hospitality-gulf",
    label: "Overseas & Hospitality",
    desc: "Clean GCC / Hotel profile with full personal details",
    build: () => ({
      ...createBlankCv("gulf-work-pro"),
      accentColor: "#1e3a8a",
      fontFamily: "Inter",
      personal: {
        ...createBlankCv().personal,
        fullName: "Mohamed Rizwan Farook",
        title: "Front Office & Guest Relations Supervisor",
        email: "rizwan.hospitality@example.com",
        mobile: "+94 75 667 8899",
        altPhone: "+971 50 000 0000",
        address: "No. 14, Station Road, Negombo",
        cityCountry: "Negombo, Sri Lanka",
        dob: "1995-09-12",
        nic: "199525604123",
        gender: "Male",
        nationality: "Sri Lankan",
        maritalStatus: "Single",
        summary:
          "Customer-focused hospitality supervisor with 6 years in 5-star coastal resorts in Sri Lanka and UAE. Experienced in Opera PMS, VIP guest relations, multi-lingual front desk leadership, and revenue upselling.",
        photoShape: "square",
        show: { ...DEFAULT_SHOW },
      },
      education: [
        { id: makeId("edu"), qualification: "Diploma in Hotel Management & Tourism", institute: "SLITHM (Sri Lanka Institute of Tourism)", period: "2016 – 2018", details: "Honours Pass" },
      ],
      experience: [
        { id: makeId("exp"), role: "Front Office Supervisor", company: "Grand Ocean Resort, Negombo", period: "2021 – Present", description: "Oversee 14 front desk agents, resolve escalations, manage Opera PMS check-ins for 180+ luxury rooms, and achieved 4.9/5 TripAdvisor guest score." },
        { id: makeId("exp"), role: "Guest Relations Officer", company: "Marina Crown Suites, Dubai", period: "2018 – 2021", description: "Handled international VIP arrivals, airport transfers, and multilingual concierge support." },
      ],
      alExam: { year: "2014", indexNo: "6234111", stream: "Commerce", results: [{ subject: "Business Studies", grade: "B" }, { subject: "Economics", grade: "B" }, { subject: "Accounting", grade: "C" }] },
      olExam: { year: "2011", indexNo: "90876543", results: [{ subject: "English", grade: "A" }, { subject: "Mathematics", grade: "B" }, { subject: "Tamil", grade: "A" }] },
      technicalSkills: ["Opera PMS", "Fidelio", "Booking.com Extranet", "Cash Handling & Night Audit", "MS Office"],
      softSkills: ["Multilingual Service", "Conflict Resolution", "Team Shift Leadership", "Grooming Standards"],
      languages: ["English (Fluent)", "Sinhala (Fluent)", "Tamil (Native)", "Arabic (Basic)"],
      certifications: ["First Aid & Fire Safety Certified", "HACCP Food Hygiene Awareness"],
      awards: ["Star Employee of the Year — 2023"],
      references: [
        { id: makeId("ref"), name: "Mr. D. Samarasinha", role: "General Manager, Grand Ocean Resort", contact: "077 200 4411" },
      ],
    }),
  },
];

export interface CvScoreCheck {
  label: string;
  passed: boolean;
  tip: string;
}

export function computeCvScore(cv: CVData): { score: number; checks: CvScoreCheck[] } {
  const checks: CvScoreCheck[] = [
    {
      label: "Full Name & Target Title",
      passed: Boolean(cv.personal.fullName.trim().length > 3 && cv.personal.title.trim().length > 2 && cv.personal.fullName !== "Your Full Name"),
      tip: "Add your real full name and target job title.",
    },
    {
      label: "Contact Details (Email + Phone)",
      passed: Boolean(cv.personal.email.includes("@") && cv.personal.mobile.replace(/\D/g, "").length >= 9),
      tip: "Include a valid email and active mobile number.",
    },
    {
      label: "Career Summary (40+ chars)",
      passed: Boolean(cv.personal.summary.trim().length >= 40),
      tip: "Write a focused 2–3 sentence professional summary.",
    },
    {
      label: "Education or Exam Results",
      passed: Boolean(
        cv.education.length > 0 ||
          cv.alExam.results.length > 0 ||
          cv.olExam.results.length > 0
      ),
      tip: "Add higher education or G.C.E. O/L & A/L results.",
    },
    {
      label: "Work Experience or Projects",
      passed: Boolean(cv.experience.length > 0 || cv.projects.length > 0),
      tip: "Add at least one job, internship, or project.",
    },
    {
      label: "Skills (4+ Listed)",
      passed: cv.technicalSkills.length + cv.softSkills.length >= 4,
      tip: "Add at least 4 technical or soft skills for ATS keywords.",
    },
    {
      label: "Non-Related Referees (2 Recommended)",
      passed: cv.references.filter((r) => r.name.trim() && r.name !== "Referee Name").length >= 1,
      tip: "Add 1–2 non-related referees with phone numbers.",
    },
    {
      label: "Languages Listed",
      passed: cv.languages.length >= 1,
      tip: "Specify spoken/written languages (e.g., Sinhala, English).",
    },
    {
      label: "Profile Photo or LinkedIn",
      passed: Boolean(cv.personal.photoUrl || cv.personal.linkedin.trim()),
      tip: "Upload a clean headshot photo or add your LinkedIn URL.",
    },
    {
      label: "Signature on Declaration",
      passed: Boolean(cv.declaration.signatureDataUrl),
      tip: "Sign the declaration pad for ready-to-submit PDFs.",
    },
  ];
  const passedCount = checks.filter((c) => c.passed).length;
  return {
    score: Math.round((passedCount / checks.length) * 100),
    checks,
  };
}
