export type AppLanguage = "si" | "en" | "ta";
export type ThemeMode = "light" | "dark";
export type TypingMode = "en" | "ta_kbd" | "si_kbd" | "singlish";
export type DesignLanguage = "English" | "Tamil" | "Sinhala" | "Sinhala + English";

export type NavSectionId =
  | "home"
  | "create-sticker"
  | "templates"
  | "illustrated-stickers"
  | "notebook-covers"
  | "subject-only"
  | "subject-cards"
  | "photo-labels"
  | "school-logo-labels"
  | "blank-fillable"
  | "certificates"
  | "number-plates"
  | "worksheet-maker"
  | "alphabet-cards"
  | "recent-designs"
  | "saved-designs"
  | "png-assets"
  | "colouring-library"
  | "past-papers"
  | "grade-6-9-papers"
  | "cv-builder"
  | "documents-forms"
  | "a4-print-studio"
  | "batch-csv-stickers"
  | "notice-templates"
  | "sinhala-hodiya"
  | "custom-print-studio"
  | "passport-photo"
  | "order-tracker"
  | "settings";

export type LicenseTier = "pro" | "personal";
export type LicenseDuration = "lifetime" | "yearly" | "monthly" | "trial";

export interface BrandConfig {
  brandName: string;
  tagline: string;
  studioCredit: string;
  developerName: string;
  developerPhone?: string;
  developerEmail?: string;
  phone: string;
  whatsapp: string;
  email: string;
  regularPrice: number;
  promoPrice: number;
  monthlyPrice: number;
  yearlyPrice: number;
  lifetimePrice: number;
  personalMonthlyPrice: number;
  personalYearlyPrice: number;
  personalLifetimePrice: number;
  extraDevicePct: number;
  enableTrialMode: boolean;
}

export interface UserSession {
  username: string;
  displayName: string;
  role: "trial" | "full" | "admin";
  tier?: LicenseTier;
  maxDevices?: number;
  storageSuffix: string;
  deviceId?: string;
  plan?: LicenseDuration;
  expiresAt?: string | null;
  licenseId?: string;
  activatedKey?: string;
}

export type FieldKey = "name" | "school" | "grade" | "subject" | "extra1" | "extra2" | "extra3";

export interface StickerFieldStyle {
  key: FieldKey;
  label: string;
  visible: boolean;
  text: string;
  caption?: string;
  englishFont: string;
  sinhalaFont: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  wrap: boolean;
  autoFit: boolean;
  fillStyle: "solid" | "gradient";
  color: string;
  color2: string;
  outline: boolean;
  outlineColor: string;
  shadow: boolean;
  shadowColor: string;
  weight: 400 | 500 | 600 | 700 | 800;
  align: "left" | "center" | "right";
  boxWidth: number;
  boxHeight: number;
  rotation: number;
  x: number; // % 0-100
  y: number; // % 0-100
  pillBg?: string;
  pillBorder?: string;
  pillBorderWidth?: number;
}

export interface StickerDecoration {
  id: string;
  assetId?: string;
  src: string;
  x: number; // %
  y: number; // %
  size: number; // % of sticker height (5-60)
  rotation: number;
  zIndex: number;
}

export interface StickerSubjectEntry {
  id: string;
  name: string;
  medium: "Auto" | "English" | "Sinhala" | "Tamil";
  copies: number;
  customDesignId?: string;
  photoUrl?: string;
  artSrc?: string;
  accentColor?: string;
  borderColor?: string;
  bgColor2?: string;
  pillBg?: string;
  pillBorder?: string;
}

export interface StickerDesign {
  id: string;
  title: string;
  mode: "sticker" | "cover";
  templateId: string;
  language: DesignLanguage;
  studentName: string;
  studentNameEn: string;
  schoolName: string;
  schoolNameEn: string;
  grade: string;
  classDivision: string;
  gradeFormat: "Grade 05 - A" | "5-A" | "Grade 5 · Class A";
  showClassDivision: boolean;
  bookTitle?: string;
  teacher?: string;
  year?: string;
  indexNumber?: string;
  copies: number;
  widthMm: number;
  heightMm: number;
  bgFillStyle: "solid" | "gradient";
  bgColor: string;
  bgColor2: string;
  borderColor: string;
  borderThicknessMm: number;
  borderStyle: "solid" | "dashed" | "none";
  borderRadiusPx: number;
  accentColor: string;
  pattern?: "none" | "dots" | "stripes" | "floral" | "stars" | "grid";
  fields: Record<FieldKey, StickerFieldStyle>;
  decorations: StickerDecoration[];
  subjects: StickerSubjectEntry[];
  photoForAllUrl?: string;
  isFavourite?: boolean;
  updatedAt: number;
}

export interface SavedDesign {
  id: string;
  title: string;
  design: StickerDesign;
  isFavourite?: boolean;
  updatedAt: number;
}

export interface StickerTemplate {
  id: string;
  name: string;
  category:
    | "Premium Reference Designs"
    | "Existing templates"
    | "New Designs"
    | "Kawaii School Labels"
    | "Name stickers"
    | "Notebook covers"
    | "Subject badges"
    | "Vehicle badges";
  widthMm: number;
  heightMm: number;
  bgFillStyle: "solid" | "gradient";
  bgColor: string;
  bgColor2: string;
  borderColor: string;
  borderThicknessMm: number;
  borderStyle: "solid" | "dashed" | "none";
  borderRadiusPx: number;
  accentColor: string;
  textColor: string;
  pattern?: "none" | "dots" | "stripes" | "floral" | "stars" | "grid";
  assetIds: string[];
  isCustom?: boolean;
  isFavourite?: boolean;
}

export interface ArtAsset {
  id: string;
  name: string;
  category: "Cartoon" | "Flowers" | "Animals" | "Nature" | "School" | "Sports" | "Space" | "Vehicles" | "Subjects" | "Custom";
  src: string;
  builtIn: boolean;
}

export interface A4SheetSettings {
  orientation: "portrait" | "landscape";
  marginMm: number;
  gapMm: number;
  rowGapMm?: number;
  showCutMarks?: boolean;
}

export interface SavedWorksheet {
  id: string;
  title: string;
  category: string;
  level: string;
  activityType: string;
  language: "si" | "en" | "ta";
  instructions: string;
  schoolName: string;
  font: string;
  fontSize: number;
  lineSpacing: number;
  orientation: "portrait" | "landscape";
  borderStyle: "solid" | "dashed" | "dotted";
  textColor: string;
  bgColor: string;
  borderColor: string;
  showNameLine: boolean;
  showGradeDate: boolean;
  showAnswerSheet: boolean;
  shuffleMatching: boolean;
  items: { id: string; prompt: string; answer: string; icon?: string }[];
  updatedAt: number;
}

export interface CVData {
  id: string;
  templateId: string;
  updatedAt: number;
  accentColor: string;
  fontFamily: string;
  fontSizePt: number;
  personal: {
    fullName: string;
    title: string;
    email: string;
    mobile: string;
    altPhone: string;
    address: string;
    cityCountry: string;
    dob: string;
    nic: string;
    gender: string;
    nationality: string;
    maritalStatus: string;
    summary: string;
    linkedin: string;
    portfolio: string;
    github: string;
    photoUrl: string;
    photoShape: "circle" | "square";
    photoPosition: "left" | "right" | "top";
    photoWidthMm: number;
    photoHeightMm: number;
    nameBlockWidthPct: number;
    show: Record<string, boolean>;
  };
  olExam: {
    year: string;
    indexNo: string;
    results: { subject: string; grade: string }[];
  };
  alExam: {
    year: string;
    indexNo: string;
    stream: string;
    results: { subject: string; grade: string }[];
  };
  education: { id: string; qualification: string; institute: string; period: string; details: string }[];
  experience: { id: string; role: string; company: string; period: string; description: string }[];
  projects: { id: string; name: string; stack: string; description: string }[];
  technicalSkills: string[];
  softSkills: string[];
  languages: string[];
  certifications: string[];
  awards: string[];
  references: { id: string; name: string; role: string; contact: string }[];
  declaration: {
    text: string;
    date: string;
    place: string;
    signatureDataUrl: string;
  };
}

export interface SavedDocument {
  id: string;
  templateId: string;
  title: string;
  language: "si" | "en" | "ta";
  content: string;
  fields: Record<string, string>;
  updatedAt: number;
}

export interface NoticeDesign {
  id: string;
  category: string;
  styleId: string;
  languageOrder: "bilingual" | "si" | "en" | "ta";
  paperSize: "A4" | "A5" | "A6";
  orientation: "portrait" | "landscape";
  align: "left" | "center" | "right";
  headingSizePt: number;
  detailsSizePt: number;
  textColor: string;
  accentColor: string;
  bgColor: string;
  font: string;
  photoUrl?: string;
  qrText?: string;
  fields: {
    headingSi: string;
    headingEn: string;
    headingTa?: string;
    subheading: string;
    detailsSi: string;
    detailsEn: string;
    detailsTa?: string;
    priceOrBadge: string;
    location: string;
    contact: string;
  };
  showFields: Record<string, boolean>;
  updatedAt: number;
}

export type OrderStatus = "pending" | "printing" | "ready" | "delivered";

export interface BookshopOrder {
  id: string;
  orderNo: string;
  customerName: string;
  phone: string;
  item: string;
  qty: number;
  amount: number;
  paid: boolean;
  status: OrderStatus;
  dueDate: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface CustomPrintDesign {
  id: string;
  tool: "numbers" | "alphabet" | "mini-art" | "shapes" | "rewards" | "bulk";
  title: string;
  items: { label: string; color: string; bg: string }[];
  shape: "circle" | "square" | "rounded" | "rectangle" | "triangle" | "star" | "heart";
  widthMm: number;
  heightMm: number;
  font: string;
  copies: number;
  updatedAt: number;
}

export interface CanvasTextLine {
  id: string;
  label: string;
  text: string;
  font: string;
  color: string;
  bold: boolean;
  italic?: boolean;
  align?: "left" | "center" | "right";
  uppercase?: boolean;
  letterSpacing?: number;
  fontSize: number;
  widthPct: number; // 5-100
  x: number; // 0-100
  y: number; // 0-100
}

export interface NumberPlateDraft {
  id: string;
  title: string;
  vehicleType: "car" | "motorbike";
  presetId: string;
  widthMm: number;
  heightMm: number;
  bgColor: string;
  frameColor: string;
  accentColor: string;
  borderThickness: number; // 0-20
  showEmblem: boolean;
  customLogoUrl?: string;
  logoSize: number; // 1-100
  logoX: number; // 0-100
  logoY: number; // 0-100
  showSignature?: boolean;
  showQr?: boolean;
  lines: CanvasTextLine[];
  updatedAt: number;
}

export interface CertificateDraft {
  id: string;
  title: string;
  templateId: string;
  language: "en" | "si";
  bgColor: string;
  frameColor: string;
  accentColor: string;
  borderThickness: number; // 0-20
  showRibbonBadge: boolean;
  ribbonColor: string;
  badgeText: string;
  badgeSize: number; // 5-32
  badgeX: number; // 0-100
  badgeY: number; // 0-100
  showEmblem: boolean;
  customLogoUrl?: string;
  logoSize: number; // 5-30
  logoX: number; // 0-100
  logoY: number; // 0-100
  showSignature?: boolean;
  showQr?: boolean;
  lines: CanvasTextLine[];
  updatedAt: number;
}

export interface AppSettings {
  theme: ThemeMode;
  language: AppLanguage;
  typingMode: TypingMode;
  defaultDesignLanguage: DesignLanguage;
  customSubjects: string[];
}
