import { CanvasTextLine } from "./types";

export type CertificateCategory =
  | "All"
  | "Official & School"
  | "Dark Gala"
  | "Signature"
  | "Online Courses"
  | "English"
  | "Simple"
  | "Classic"
  | "Modern"
  | "Advanced";

export type CertLayoutKind =
  | "diploma-centered"
  | "lk-official"
  | "sidebar-silk"
  | "modern-left"
  | "course-banner"
  | "dark-gala";

export type CertStyleKind =
  | "classic-corners"
  | "fine-lines"
  | "editorial"
  | "laurel"
  | "art-deco"
  | "cascade"
  | "prism"
  | "orbit"
  | "lotus"
  | "royal-lace"
  | "jubilee"
  | "botanical"
  | "onyx-gala"
  | "navy-pennant"
  | "scarlet-silk"
  | "azure-tide"
  | "bordeaux"
  | "varsity"
  | "golden-filigree"
  | "emerald-fold"
  | "sapphire-arch"
  | "rose-laurel"
  | "deco-diamonds"
  | "royal-scroll"
  | "course-midnight"
  | "course-navy"
  | "course-ruby"
  | "course-ocean"
  | "course-merlot"
  | "course-emerald"
  | "lk-parchment"
  | "dark-velvet";

export interface CertificateTemplate {
  id: string;
  name: string;
  nameSi: string;
  category: Exclude<CertificateCategory, "All">;
  layout: CertLayoutKind;
  styleKind: CertStyleKind;
  defaultTitleEn: string;
  defaultTitleSi: string;
  defaultSubtitleEn: string;
  defaultSubtitleSi: string;
  defaultOrgEn?: string;
  defaultOrgSi?: string;
  bgColor: string;
  frameColor: string;
  accentColor: string;
  textColor: string;
  borderThickness: number;
  isDark?: boolean;
  showEmblemDefault?: boolean;
  showRibbonBadge?: boolean;
  ribbonColor?: string;
  showSignatureDefault?: boolean;
  showQrDefault?: boolean;
}

export const CERT_PALETTES = [
  { key: "Ocean", bg: "#f4faff", frame: "#163f6b", accent: "#2b6ea8", text: "#102d4c" },
  { key: "Garnet", bg: "#fff8f8", frame: "#7b1e2e", accent: "#b23b4e", text: "#4f141e" },
  { key: "Jade", bg: "#f4fbf8", frame: "#165c4a", accent: "#2c8a71", text: "#113d31" },
  { key: "Gold", bg: "#fffcf3", frame: "#6d4e16", accent: "#b38728", text: "#3f2e10" },
] as const;

export const CERT_CATEGORIES: { id: CertificateCategory; en: string; si: string }[] = [
  { id: "All", en: "All", si: "සියල්ල" },
  { id: "Official & School", en: "Official & School", si: "පාසල් සහ නිල" },
  { id: "Dark Gala", en: "Dark Gala", si: "රාත්‍රී සම්මාන" },
  { id: "Online Courses", en: "Online Courses", si: "මාර්ගගත පාඨමාලා" },
  { id: "Signature", en: "Signature", si: "විශේෂ සම්මාන" },
  { id: "English", en: "English", si: "English" },
  { id: "Simple", en: "Simple", si: "සරල" },
  { id: "Classic", en: "Classic", si: "සාම්ප්‍රදායික" },
  { id: "Modern", en: "Modern", si: "නවීන" },
  { id: "Advanced", en: "Advanced", si: "විශේෂ සැරසිලි" },
];

// 6 Authentic Sri Lankan Official / School / Dhamma / Sports Certificates
const OFFICIAL_LK_TEMPLATES: CertificateTemplate[] = [
  {
    id: "lk-school-merit",
    name: "School Prize Giving",
    nameSi: "වාර්ෂික ත්‍යාග ප්‍රදානය",
    category: "Official & School",
    layout: "lk-official",
    styleKind: "lk-parchment",
    defaultOrgEn: "MINISTRY OF EDUCATION · SRI LANKA",
    defaultOrgSi: "ශ්‍රී ලංකා අධ්‍යාපන අමාත්‍යාංශය",
    defaultTitleEn: "Certificate of Merit",
    defaultTitleSi: "කුසලතා සහතික පත්‍රය",
    defaultSubtitleEn: "Awarded for achieving First Place in the Annual Academic Prize Giving Examination 2026",
    defaultSubtitleSi: "2026 වාර්ෂික ත්‍යාග ප්‍රදානෝත්සවයේදී විශිෂ්ට කුසලතා දැක්වීම වෙනුවෙන් පිරිනමන ලදී",
    bgColor: "#fffdf4",
    frameColor: "#6d1b2b",
    accentColor: "#b8872a",
    textColor: "#2d1419",
    borderThickness: 8,
    showEmblemDefault: true,
    showRibbonBadge: true,
    ribbonColor: "#8b1d2c",
    showSignatureDefault: true,
  },
  {
    id: "lk-sports-meet",
    name: "Sports Meet Award",
    nameSi: "ක්‍රීඩා උළෙල සහතිකය",
    category: "Official & School",
    layout: "lk-official",
    styleKind: "lk-parchment",
    defaultOrgEn: "INTER-HOUSE ATHLETIC MEET · SRI LANKA",
    defaultOrgSi: "වාර්ෂික මලල ක්‍රීඩා උළෙල · ශ්‍රී ලංකාව",
    defaultTitleEn: "First Place · Athletics",
    defaultTitleSi: "ප්‍රථම ස්ථානය · ක්‍රීඩා ජයග්‍රහණය",
    defaultSubtitleEn: "In recognition of outstanding sportsmanship and winning 1st Place in the 100m Sprint Championship",
    defaultSubtitleSi: "විශිෂ්ට ක්‍රීඩා කුසලතාවය දක්වා මීටර් 100 ධාවන ඉසව්වෙන් ප්‍රථම ස්ථානය දිනා ගැනීම වෙනුවෙන්",
    bgColor: "#fffdf5",
    frameColor: "#143866",
    accentColor: "#c9972e",
    textColor: "#0f2744",
    borderThickness: 8,
    showEmblemDefault: true,
    showRibbonBadge: true,
    ribbonColor: "#1d4ed8",
    showSignatureDefault: true,
  },
  {
    id: "lk-dhamma-school",
    name: "Dhamma School Honour",
    nameSi: "දහම් පාසල් සහතිකය",
    category: "Official & School",
    layout: "lk-official",
    styleKind: "lotus",
    defaultOrgEn: "ALL CEYLON DHAMMA SCHOOL COUNCIL",
    defaultOrgSi: "සමස්ත ලංකා දහම් පාසල් අධ්‍යාපන මණ්ඩලය",
    defaultTitleEn: "Dhamma Certificate",
    defaultTitleSi: "දහම් පාසල් ශිෂ්‍යත්ව සහතිකය",
    defaultSubtitleEn: "In appreciation of devotion, virtuous conduct, and distinction at the Annual Dhamma Examination",
    defaultSubtitleSi: "සදාචාරවත් හැසිරීම සහ වාර්ෂික දහම් පාසල් විභාගයේ විශිෂ්ට සාමාර්ථය අගය කරමින්",
    bgColor: "#fffcf0",
    frameColor: "#7c4a0d",
    accentColor: "#d99a1e",
    textColor: "#3f2708",
    borderThickness: 8,
    showEmblemDefault: true,
    showRibbonBadge: true,
    ribbonColor: "#b45309",
    showSignatureDefault: true,
  },
  {
    id: "lk-zonal-competition",
    name: "Zonal Education Award",
    nameSi: "කලාප අධ්‍යාපන සහතිකය",
    category: "Official & School",
    layout: "lk-official",
    styleKind: "lk-parchment",
    defaultOrgEn: "ZONAL EDUCATION OFFICE · COLOMBO",
    defaultOrgSi: "කලාප අධ්‍යාපන කාර්යාලය · කොළඹ",
    defaultTitleEn: "Certificate of Excellence",
    defaultTitleSi: "විශිෂ්ටතා ඇගයීම් සහතිකය",
    defaultSubtitleEn: "For securing Honours at the Provincial Sinhala Literature & Oratory Competition",
    defaultSubtitleSi: "පළාත් සාහිත්‍ය හා කථික තරගාවලියෙන් විශිෂ්ට ජයග්‍රහණයක් ලැබීම වෙනුවෙන්",
    bgColor: "#f7fcf9",
    frameColor: "#0f4c3a",
    accentColor: "#c4942d",
    textColor: "#0a3327",
    borderThickness: 8,
    showEmblemDefault: true,
    showRibbonBadge: true,
    ribbonColor: "#15803d",
    showSignatureDefault: true,
  },
  {
    id: "lk-prefect-badge",
    name: "Prefect Appointment",
    nameSi: "ශිෂ්‍ය නායක පත්වීම",
    category: "Official & School",
    layout: "lk-official",
    styleKind: "royal-lace",
    defaultOrgEn: "BOARD OF PREFECTS · SRI LANKA",
    defaultOrgSi: "ශිෂ්‍ය නායක මණ්ඩලය · විද්‍යාලය",
    defaultTitleEn: "Prefect Investiture",
    defaultTitleSi: "ශිෂ්‍ය නායක පදවි සහතිකය",
    defaultSubtitleEn: "Officially appointed to serve as a Senior Prefect for the academic year 2026 in recognition of leadership",
    defaultSubtitleSi: "නායකත්වය හා විනය අගය කරමින් 2026 වර්ෂය සඳහා ජ්‍යෙෂ්ඨ ශිෂ්‍ය නායක පදවිය පිරිනමන ලදී",
    bgColor: "#f8faff",
    frameColor: "#172554",
    accentColor: "#c99732",
    textColor: "#172554",
    borderThickness: 8,
    showEmblemDefault: true,
    showRibbonBadge: true,
    ribbonColor: "#b4881d",
    showSignatureDefault: true,
  },
  {
    id: "lk-diploma-scroll",
    name: "National Diploma Scroll",
    nameSi: "ජාතික ඩිප්ලෝමා සහතිකය",
    category: "Official & School",
    layout: "lk-official",
    styleKind: "golden-filigree",
    defaultOrgEn: "NATIONAL INSTITUTE OF STUDIES",
    defaultOrgSi: "ජාතික අධ්‍යයන ආයතනය · ශ්‍රී ලංකාව",
    defaultTitleEn: "Diploma Certificate",
    defaultTitleSi: "ඩිප්ලෝමා සුදුසුකම් සහතිකය",
    defaultSubtitleEn: "Having fulfilled all examination criteria and practical assessments with First Class Distinction",
    defaultSubtitleSi: "සියලු විභාග සහ ප්‍රායෝගික පරීක්ෂණ ප්‍රථම පන්තියේ විශිෂ්ට සාමාර්ථයකින් සමත් වූ බවට",
    bgColor: "#fffdf3",
    frameColor: "#4b3610",
    accentColor: "#c69228",
    textColor: "#2d2008",
    borderThickness: 8,
    showEmblemDefault: true,
    showRibbonBadge: true,
    ribbonColor: "#991b1b",
    showSignatureDefault: true,
    showQrDefault: true,
  },
];

// 6 True Luxury Dark Velvet Gold-Foil Gala Certificates
const DARK_GALA_TEMPLATES: CertificateTemplate[] = [
  ["gala-obsidian", "Obsidian Gold", "කළු රන් ගාලා", "#0c1424", "#e3b95c", "#f8fafc", "#c8962e"],
  ["gala-navy", "Imperial Navy Foil", "නාවික රන්", "#0e2246", "#e8c468", "#f8fafc", "#1d4ed8"],
  ["gala-emerald", "Emerald Velvet", "මරකත රන්", "#092b22", "#dfb554", "#f8fafc", "#0f766e"],
  ["gala-burgundy", "Royal Burgundy", "බර්ගන්ඩි රන්", "#2c0d18", "#e5bd64", "#fff9f0", "#9f1239"],
  ["gala-graphite", "Platinum Award", "ප්ලැටිනම්", "#181d27", "#cbd5e1", "#ffffff", "#475569"],
  ["gala-plum", "Amethyst Gala", "දම් රන්", "#23123d", "#e3b95c", "#faf5ff", "#7e22ce"],
].map(([id, name, nameSi, bg, accent, text, ribbon]) => ({
  id,
  name,
  nameSi,
  category: "Dark Gala" as const,
  layout: "dark-gala" as const,
  styleKind: "dark-velvet" as const,
  defaultOrgEn: "ZENEXIS PRESTIGE AWARDS · 2026",
  defaultOrgSi: "විශිෂ්ටතා සම්මාන උළෙල · 2026",
  defaultTitleEn: "Award of Excellence",
  defaultTitleSi: "විශිෂ්ටතා සම්මාන සහතිකය",
  defaultSubtitleEn: "Conferred in distinguished recognition of extraordinary achievement, innovation, and leadership",
  defaultSubtitleSi: "අසමසම දක්ෂතා, නවෝත්පාදනය සහ නායකත්වය අගය කරමින් ගෞරවයෙන් පිරිනමන ලදී",
  bgColor: bg,
  frameColor: accent,
  accentColor: accent,
  textColor: text,
  borderThickness: 7,
  isDark: true,
  showRibbonBadge: true,
  ribbonColor: ribbon,
  showSignatureDefault: true,
  showQrDefault: true,
}));

// 6 Online Course Verified Credential Certificates (Top banner + QR + left-aligned)
const COURSE_TEMPLATES: CertificateTemplate[] = [
  ["course-midnight", "Midnight Academy", "කළු සහ රන්", "course-midnight", "#0f172a", "#d4af37", "#ffffff"],
  ["course-navy", "Tech Institute Navy", "නාවික නිල්", "course-navy", "#142c54", "#3b82f6", "#ffffff"],
  ["course-ruby", "Design School Ruby", "රතු රන්", "course-ruby", "#7f1d1d", "#d9a94b", "#ffffff"],
  ["course-ocean", "Cloud Academy Ocean", "නිල් රැළි", "course-ocean", "#0e5a8a", "#0ea5e9", "#ffffff"],
  ["course-merlot", "Business Merlot", "බර්ගන්ඩි", "course-merlot", "#581c36", "#d4a437", "#ffffff"],
  ["course-emerald", "Skills Hub Emerald", "මරකත", "course-emerald", "#0f5132", "#10b981", "#ffffff"],
].map(([id, name, nameSi, styleKind, frame, accent, bg]) => ({
  id,
  name,
  nameSi,
  category: "Online Courses" as const,
  layout: "course-banner" as const,
  styleKind: styleKind as CertStyleKind,
  defaultOrgEn: "ZENEXIS DIGITAL ACADEMY · VERIFIED",
  defaultOrgSi: "මාර්ගගත අධ්‍යයන ඇකඩමිය",
  defaultTitleEn: "Certificate of Completion",
  defaultTitleSi: "පාඨමාලා සම්පූර්ණ කිරීමේ සහතිකය",
  defaultSubtitleEn: "Has successfully completed the accredited 40-hour professional certification programme with distinction",
  defaultSubtitleSi: "පැය 40ක වෘත්තීය පාඨමාලාව සාර්ථකව නිම කළ බවට මෙයින් සහතික කරමු",
  bgColor: bg,
  frameColor: frame,
  accentColor: accent,
  textColor: frame,
  borderThickness: 6,
  showRibbonBadge: false,
  ribbonColor: accent,
  showSignatureDefault: true,
  showQrDefault: true,
}));

// 12 Signature templates (mixing sidebar-silk, modern-left, and diploma-centered!)
const SIGNATURE_TEMPLATES: CertificateTemplate[] = [
  ["sig-scarlet-silk", "Scarlet silk", "රතු සේද", "scarlet-silk", "sidebar-silk", "Certificate of Honour", "#8b1d2c", "#d9a94b", "#fffdf9", "#b41c32"],
  ["sig-bordeaux", "Bordeaux fold", "රතු පටිය", "bordeaux", "sidebar-silk", "Certificate of Merit", "#6b1526", "#cfa14b", "#fffcf8", "#881337"],
  ["sig-navy-pennant", "Navy pennant", "නිල් ධජය", "navy-pennant", "modern-left", "Leadership Award", "#132f5e", "#d4a437", "#fffdf8", "#1d4ed8"],
  ["sig-azure-tide", "Azure tide", "නිල් රළ", "azure-tide", "modern-left", "Certificate of Completion", "#124c8c", "#0ea5e9", "#f8fcff", "#1d4ed8"],
  ["sig-onyx-gala", "Onyx gala", "කළු රන්", "onyx-gala", "diploma-centered", "Certificate of Excellence", "#0f172a", "#d4af37", "#ffffff", "#b4881d"],
  ["sig-varsity", "Varsity", "විදුහල් අභිමානය", "varsity", "modern-left", "Sports Achievement", "#142952", "#c89632", "#fffdf6", "#1e3a8a"],
  ["sig-golden-filigree", "Golden filigree", "රන් මල් වැල්", "golden-filigree", "diploma-centered", "Certificate of Excellence", "#6e4f12", "#d4af37", "#fffdf4", "#a16207"],
  ["sig-emerald-fold", "Emerald fold", "හරිත රටා", "emerald-fold", "modern-left", "Certificate of Completion", "#14532d", "#c8a24a", "#f4fbf7", "#15803d"],
  ["sig-sapphire-arch", "Sapphire arch", "නිල් ආරුක්කු", "sapphire-arch", "modern-left", "Leadership Award", "#17376e", "#b58d3d", "#f7faff", "#1d4ed8"],
  ["sig-rose-laurel", "Rose laurel", "රෝස පත්‍ර", "rose-laurel", "diploma-centered", "Certificate of Appreciation", "#831843", "#db2777", "#fff7fb", "#be185d"],
  ["sig-deco-diamonds", "Deco diamonds", "රන් දියමන්ති", "deco-diamonds", "diploma-centered", "Certificate of Distinction", "#1f2937", "#d4af37", "#fefdf9", "#92400e"],
  ["sig-royal-scroll", "Royal scroll", "රාජකීය රටා", "royal-scroll", "diploma-centered", "Certificate of Honour", "#3f2e10", "#c4962c", "#fffbef", "#991b1b"],
].map(([id, name, nameSi, styleKind, layout, title, frame, accent, bg, ribbon]) => ({
  id,
  name,
  nameSi,
  category: "Signature" as const,
  layout: layout as CertLayoutKind,
  styleKind: styleKind as CertStyleKind,
  defaultTitleEn: title,
  defaultTitleSi: "විශිෂ්ටතා සහතිකය",
  defaultSubtitleEn: "In recognition of outstanding dedication, integrity, and exemplary achievement",
  defaultSubtitleSi: "කැපවීම සහ විශිෂ්ට දක්ෂතා අගය කරමින් පිරිනමන ලදී",
  bgColor: bg,
  frameColor: frame,
  accentColor: accent,
  textColor: frame,
  borderThickness: 7,
  showRibbonBadge: true,
  ribbonColor: ribbon,
  showSignatureDefault: true,
  showQrDefault: layout === "modern-left",
}));

// 12 English templates
const ENGLISH_TEMPLATES: CertificateTemplate[] = [
  ["en-excellence", "Certificate of Excellence", "Excellence in Service", "#162f54", "#ab7c32", "#fffcf3", "classic-corners", "diploma-centered"],
  ["en-leadership", "Leadership Award", "Leadership", "#1b3b6f", "#c9973b", "#f8fbff", "laurel", "diploma-centered"],
  ["en-participation", "Certificate of Participation", "Workshop", "#0f5132", "#2d8a68", "#f4fbf7", "fine-lines", "diploma-centered"],
  ["en-completion", "Certificate of Completion", "Digital Skills", "#1e3a8a", "#3b82f6", "#f5f9ff", "orbit", "modern-left"],
  ["en-employee", "Employee of the Month", "Employee Recognition", "#5c1a2a", "#c89b3c", "#fffaf5", "art-deco", "diploma-centered"],
  ["en-sports", "Sports Achievement Award", "Athletics", "#7c2d12", "#ea580c", "#fffaf3", "prism", "modern-left"],
  ["en-merit", "Certificate of Merit", "Academic Merit", "#1e293b", "#b48a34", "#fcfbf7", "jubilee", "diploma-centered"],
  ["en-internship", "Internship Certificate", "Internship", "#115e59", "#0f766e", "#f4fbfa", "editorial", "sidebar-silk"],
  ["en-graduation", "Certificate of Graduation", "Graduation", "#172554", "#d4af37", "#fffdf7", "royal-lace", "diploma-centered"],
  ["en-appreciation", "Certificate of Appreciation", "Volunteering", "#7f1d1d", "#be123c", "#fff8f8", "botanical", "diploma-centered"],
  ["en-innovation", "Innovation Award", "Innovation", "#312e81", "#6366f1", "#f8f7ff", "cascade", "modern-left"],
  ["en-distinction", "Certificate of Distinction", "Music", "#3b0764", "#c084fc", "#fdf9ff", "lotus", "diploma-centered"],
].map(([id, title, sub, frame, accent, bg, styleKind, layout]) => ({
  id,
  name: `${title} · ${sub}`,
  nameSi: `${title} · ${sub}`,
  category: "English" as const,
  layout: layout as CertLayoutKind,
  styleKind: styleKind as CertStyleKind,
  defaultTitleEn: title,
  defaultTitleSi: title,
  defaultSubtitleEn: `In recognition of outstanding ${sub.toLowerCase()} and consistent dedication`,
  defaultSubtitleSi: `In recognition of outstanding ${sub.toLowerCase()} and consistent dedication`,
  bgColor: bg,
  frameColor: frame,
  accentColor: accent,
  textColor: frame,
  borderThickness: 7,
  showSignatureDefault: true,
  showQrDefault: layout === "modern-left",
}));

function expandPaletted(
  category: "Simple" | "Classic" | "Modern" | "Advanced",
  styles: { key: string; name: string; nameSi: string; styleKind: CertStyleKind; layout: CertLayoutKind; titleEn: string; titleSi: string }[],
  showRibbonBadge = false
): CertificateTemplate[] {
  const out: CertificateTemplate[] = [];
  for (const s of styles) {
    for (const p of CERT_PALETTES) {
      out.push({
        id: `${category.toLowerCase()}-${s.key}-${p.key.toLowerCase()}`,
        name: `${s.name} · ${p.key}`,
        nameSi: `${s.nameSi} · ${p.key}`,
        category,
        layout: s.layout,
        styleKind: s.styleKind,
        defaultTitleEn: s.titleEn,
        defaultTitleSi: s.titleSi,
        defaultSubtitleEn: "In recognition of outstanding dedication and achievement",
        defaultSubtitleSi: "කැපවීම සහ විශිෂ්ට දක්ෂතා අගය කරමින්",
        bgColor: p.bg,
        frameColor: p.frame,
        accentColor: p.accent,
        textColor: p.text,
        borderThickness: 7,
        showRibbonBadge,
        ribbonColor: p.accent,
        showSignatureDefault: true,
        showQrDefault: s.layout === "modern-left",
      });
    }
  }
  return out;
}

const SIMPLE_TEMPLATES = expandPaletted("Simple", [
  { key: "fine-lines", name: "Fine lines", nameSi: "සිහින් රේඛා", styleKind: "fine-lines", layout: "diploma-centered", titleEn: "Certificate of Achievement", titleSi: "ජයග්‍රහණ සහතිකය" },
  { key: "editorial", name: "Editorial", nameSi: "සරල තීරු", styleKind: "editorial", layout: "sidebar-silk", titleEn: "Certificate of Recognition", titleSi: "ඇගයීම් සහතිකය" },
]);

const CLASSIC_BASE: CertificateTemplate[] = [
  ["cls-excellence", "Certificate of Excellence", "විශිෂ්ටතා සහතිකය", "#162f54", "#ab7c32", "#fffcf3"],
  ["cls-participation", "Certificate of Participation", "සහභාගිත්ව සහතිකය", "#145345", "#2d8a68", "#f4fbf8"],
  ["cls-appreciation", "Certificate of Appreciation", "කෘතඥතා සහතිකය", "#6f1d2c", "#b84457", "#fff7f8"],
  ["cls-completion", "Certificate of Completion", "සම්පූර්ණ කිරීමේ සහතිකය", "#1e3a8a", "#3b82f6", "#f5f9ff"],
  ["cls-sports", "Sports Achievement", "ක්‍රීඩා ජයග්‍රහණ සහතිකය", "#854d0e", "#c98b2c", "#fffdf3"],
  ["cls-merit", "Certificate of Merit", "කුසලතා සහතිකය", "#4c1d95", "#8b5cf6", "#fbf8ff"],
].map(([id, titleEn, titleSi, frame, accent, bg]) => ({
  id,
  name: titleEn,
  nameSi: titleSi,
  category: "Classic" as const,
  layout: "diploma-centered" as const,
  styleKind: "classic-corners" as CertStyleKind,
  defaultTitleEn: titleEn,
  defaultTitleSi: titleSi,
  defaultSubtitleEn: "In recognition of outstanding dedication and achievement",
  defaultSubtitleSi: "කැපවීම සහ විශිෂ්ට දක්ෂතා අගය කරමින්",
  bgColor: bg,
  frameColor: frame,
  accentColor: accent,
  textColor: frame,
  borderThickness: 7,
  showSignatureDefault: true,
}));

const CLASSIC_TEMPLATES: CertificateTemplate[] = [
  ...CLASSIC_BASE,
  ...expandPaletted("Classic", [
    { key: "laurel", name: "Laurel", nameSi: "පත්‍ර මාලා", styleKind: "laurel", layout: "diploma-centered", titleEn: "Certificate of Excellence", titleSi: "විශිෂ්ටතා සහතිකය" },
    { key: "art-deco", name: "Art Deco", nameSi: "ජ්‍යාමිතික", styleKind: "art-deco", layout: "diploma-centered", titleEn: "Certificate of Merit", titleSi: "කුසලතා සහතිකය" },
  ]),
];

const MODERN_TEMPLATES = expandPaletted("Modern", [
  { key: "cascade", name: "Cascade", nameSi: "රැළි", styleKind: "cascade", layout: "modern-left", titleEn: "Certificate of Completion", titleSi: "සම්පූර්ණ කිරීමේ සහතිකය" },
  { key: "prism", name: "Prism", nameSi: "ප්‍රිස්ම", styleKind: "prism", layout: "modern-left", titleEn: "Certificate of Excellence", titleSi: "විශිෂ්ටතා සහතිකය" },
  { key: "orbit", name: "Orbit", nameSi: "කව", styleKind: "orbit", layout: "modern-left", titleEn: "Certificate of Achievement", titleSi: "ජයග්‍රහණ සහතිකය" },
]);

const ADVANCED_TEMPLATES = expandPaletted(
  "Advanced",
  [
    { key: "lotus", name: "Lotus", nameSi: "නෙළුම්", styleKind: "lotus", layout: "diploma-centered", titleEn: "Certificate of Participation", titleSi: "සහභාගිත්ව සහතිකය" },
    { key: "royal-lace", name: "Royal lace", nameSi: "රාජකීය රේන්ද", styleKind: "royal-lace", layout: "diploma-centered", titleEn: "Certificate of Appreciation", titleSi: "කෘතඥතා සහතිකය" },
    { key: "jubilee", name: "Jubilee", nameSi: "ජය සැමරුම්", styleKind: "jubilee", layout: "diploma-centered", titleEn: "Certificate of Completion", titleSi: "සම්පූර්ණ කිරීමේ සහතිකය" },
    { key: "botanical", name: "Botanical", nameSi: "මල් වැල්", styleKind: "botanical", layout: "diploma-centered", titleEn: "Sports Achievement", titleSi: "ක්‍රීඩා ජයග්‍රහණ සහතිකය" },
  ],
  true
);

// Showcase diverse REAL layouts right at the top of "All"
export const CERTIFICATE_TEMPLATES: CertificateTemplate[] = [
  ...OFFICIAL_LK_TEMPLATES,
  ...DARK_GALA_TEMPLATES,
  ...COURSE_TEMPLATES,
  ...SIGNATURE_TEMPLATES,
  ...CLASSIC_BASE,
  ...ENGLISH_TEMPLATES,
  ...SIMPLE_TEMPLATES,
  ...CLASSIC_TEMPLATES.slice(6),
  ...MODERN_TEMPLATES,
  ...ADVANCED_TEMPLATES,
];

export function getCertificateLayoutDefaults(tpl: CertificateTemplate) {
  if (tpl.layout === "sidebar-silk") {
    return {
      showEmblem: Boolean(tpl.showEmblemDefault),
      showRibbonBadge: true,
      showSignature: tpl.showSignatureDefault ?? true,
      showQr: tpl.showQrDefault ?? false,
      logoX: 84,
      logoY: 16,
      logoSize: 11,
      badgeX: 11,
      badgeY: 48,
      badgeSize: 16,
    };
  }
  if (tpl.layout === "modern-left") {
    return {
      showEmblem: Boolean(tpl.showEmblemDefault),
      showRibbonBadge: tpl.showRibbonBadge ?? true,
      showSignature: tpl.showSignatureDefault ?? true,
      showQr: tpl.showQrDefault ?? true,
      logoX: 84,
      logoY: 18,
      logoSize: 11,
      badgeX: 83,
      badgeY: 42,
      badgeSize: 16,
    };
  }
  if (tpl.layout === "course-banner") {
    return {
      showEmblem: Boolean(tpl.showEmblemDefault),
      showRibbonBadge: false,
      showSignature: tpl.showSignatureDefault ?? true,
      showQr: tpl.showQrDefault ?? true,
      logoX: 88,
      logoY: 9.5,
      logoSize: 10.5,
      badgeX: 84,
      badgeY: 42,
      badgeSize: 14,
    };
  }
  if (tpl.layout === "lk-official") {
    return {
      showEmblem: true,
      showRibbonBadge: Boolean(tpl.showRibbonBadge),
      showSignature: tpl.showSignatureDefault ?? true,
      showQr: Boolean(tpl.showQrDefault),
      logoX: 50,
      logoY: 13.5,
      logoSize: 13,
      badgeX: 50,
      badgeY: 81.5,
      badgeSize: 13,
    };
  }
  if (tpl.layout === "dark-gala") {
    return {
      showEmblem: false,
      showRibbonBadge: true,
      showSignature: tpl.showSignatureDefault ?? true,
      showQr: Boolean(tpl.showQrDefault),
      logoX: 50,
      logoY: 14,
      logoSize: 12,
      badgeX: 50,
      badgeY: 81,
      badgeSize: 14,
    };
  }
  return {
    showEmblem: Boolean(tpl.showEmblemDefault),
    showRibbonBadge: Boolean(tpl.showRibbonBadge),
    showSignature: tpl.showSignatureDefault ?? true,
    showQr: Boolean(tpl.showQrDefault),
    logoX: 50,
    logoY: 13,
    logoSize: 12,
    badgeX: 50,
    badgeY: 81,
    badgeSize: 13,
  };
}

export function createDefaultCertificateLines(
  tpl: CertificateTemplate,
  lang: "en" | "si"
): CanvasTextLine[] {
  const isSi = lang === "si";
  const isDark = Boolean(tpl.isDark);
  const titleFont = isSi ? "Abhaya Libre" : tpl.layout === "course-banner" || tpl.layout === "modern-left" ? "Montserrat" : "Cinzel";
  const nameFont = isSi ? "Noto Serif Sinhala" : tpl.layout === "dark-gala" || tpl.layout === "diploma-centered" ? "Great Vibes" : "Playfair Display";
  const bodyFont = isSi ? "Noto Sans Sinhala" : "Lora";
  const todayFormatted = isSi
    ? new Date().toLocaleDateString("si-LK")
    : new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });

  const orgText = isSi
    ? tpl.defaultOrgSi || "නිල්මිණි විද්‍යාලය · ශ්‍රී ලංකාව"
    : tpl.defaultOrgEn || "ZENEXIS ACADEMY · SRI LANKA";

  if (tpl.layout === "course-banner") {
    return [
      { id: "org", label: isSi ? "ආයතනය" : "Organisation", text: orgText, font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: "#f8fafc", bold: true, uppercase: !isSi, letterSpacing: isSi ? 0 : 2.8, align: "left", fontSize: 20, widthPct: 68, x: 8, y: 9.5 },
      { id: "title", label: isSi ? "ශීර්ෂය" : "Title", text: isSi ? tpl.defaultTitleSi : tpl.defaultTitleEn, font: titleFont, color: tpl.frameColor, bold: true, align: "left", fontSize: 38, widthPct: 76, x: 8, y: 29.5 },
      { id: "lead", label: isSi ? "පෙරවදන" : "Presented line", text: isSi ? "මෙම පාඨමාලාව සාර්ථකව නිම කළේ" : "This certifies that", font: bodyFont, color: "#475569", bold: false, italic: !isSi, align: "left", fontSize: 20, widthPct: 62, x: 8, y: 39 },
      { id: "recipient", label: isSi ? "නම" : "Recipient name", text: isSi ? "අමායා පෙරේරා" : "Amaya Perera", font: isSi ? "Noto Serif Sinhala" : "Playfair Display", color: "#0f172a", bold: true, align: "left", fontSize: 58, widthPct: 68, x: 8, y: 49 },
      { id: "reason", label: isSi ? "විස්තරය" : "Reason (auto-wraps)", text: isSi ? tpl.defaultSubtitleSi : tpl.defaultSubtitleEn, font: bodyFont, color: "#334155", bold: false, align: "left", fontSize: 19, widthPct: 60, x: 8, y: 63.5 },
      { id: "date", label: isSi ? "දිනය" : "Date Issued", text: todayFormatted, font: bodyFont, color: "#0f172a", bold: true, align: "left", fontSize: 16, widthPct: 22, x: 8, y: 83.5 },
      { id: "sig", label: isSi ? "අත්සන" : "Program Director", text: isSi ? "අධ්‍යක්ෂ / උපදේශක" : "Program Director", font: bodyFont, color: "#0f172a", bold: true, align: "left", fontSize: 16, widthPct: 28, x: 35, y: 83.5 },
      { id: "certId", label: isSi ? "සහතික අංකය" : "Credential ID", text: "CREDENTIAL ID: ZB-2026-0042", font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: tpl.accentColor, bold: true, letterSpacing: isSi ? 0 : 0.8, align: "left", fontSize: 11.5, widthPct: 48, x: 8, y: 92 },
    ];
  }

  if (tpl.layout === "sidebar-silk") {
    return [
      { id: "org", label: isSi ? "ආයතනය" : "Organisation", text: orgText, font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: tpl.accentColor, bold: true, uppercase: !isSi, letterSpacing: isSi ? 0 : 3.2, align: "left", fontSize: 17, widthPct: 60, x: 28, y: 19.5 },
      { id: "title", label: isSi ? "ශීර්ෂය" : "Title", text: isSi ? tpl.defaultTitleSi : tpl.defaultTitleEn, font: isSi ? "Abhaya Libre" : "Cinzel", color: tpl.textColor, bold: true, align: "left", fontSize: 44, widthPct: 64, x: 28, y: 30.5 },
      { id: "lead", label: isSi ? "පෙරවදන" : "Presented line", text: isSi ? "ගෞරවයෙන් පිරිනමනු ලබන්නේ" : "This honour is proudly presented to", font: bodyFont, color: tpl.textColor, bold: false, italic: !isSi, align: "left", fontSize: 19, widthPct: 60, x: 28, y: 39.5 },
      { id: "recipient", label: isSi ? "නම" : "Recipient name", text: isSi ? "අමායා පෙරේරා" : "Amaya Perera", font: nameFont, color: tpl.textColor, bold: !nameFont.includes("Great Vibes"), align: "left", fontSize: nameFont.includes("Great Vibes") ? 72 : 52, widthPct: 62, x: 28, y: 50.5 },
      { id: "reason", label: isSi ? "විස්තරය" : "Reason (auto-wraps)", text: isSi ? tpl.defaultSubtitleSi : tpl.defaultSubtitleEn, font: bodyFont, color: "#334155", bold: false, align: "left", fontSize: 18.5, widthPct: 60, x: 28, y: 65.5 },
      { id: "date", label: isSi ? "දිනය" : "Date", text: todayFormatted, font: bodyFont, color: tpl.textColor, bold: true, align: "left", fontSize: 16, widthPct: 22, x: 28, y: 84 },
      { id: "sig", label: isSi ? "අත්සන" : "Authorized Signatory", text: isSi ? "විදුහල්පති / අධ්‍යක්ෂ" : "Authorized Signatory", font: bodyFont, color: tpl.textColor, bold: true, align: "left", fontSize: 15.5, widthPct: 28, x: 56, y: 84 },
      { id: "certId", label: isSi ? "සහතික අංකය" : "Credential No", text: "CREDENTIAL NO: ZB-2026-0042", font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: tpl.accentColor, bold: true, letterSpacing: isSi ? 0 : 0.8, align: "left", fontSize: 11, widthPct: 48, x: 28, y: 92.5 },
    ];
  }

  if (tpl.layout === "modern-left") {
    return [
      { id: "org", label: isSi ? "ආයතනය" : "Organisation", text: orgText, font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: tpl.accentColor, bold: true, uppercase: !isSi, letterSpacing: isSi ? 0 : 3.2, align: "left", fontSize: 17, widthPct: 58, x: 10, y: 18 },
      { id: "title", label: isSi ? "ශීර්ෂය" : "Title", text: isSi ? tpl.defaultTitleSi : tpl.defaultTitleEn, font: titleFont, color: tpl.frameColor, bold: true, align: "left", fontSize: 40, widthPct: 60, x: 10, y: 29.5 },
      { id: "lead", label: isSi ? "පෙරවදන" : "Presented line", text: isSi ? "මෙම සහතිකය හිමිවන්නේ" : "Proudly awarded to", font: bodyFont, color: "#475569", bold: false, italic: !isSi, align: "left", fontSize: 19, widthPct: 56, x: 10, y: 39 },
      { id: "recipient", label: isSi ? "නම" : "Recipient name", text: isSi ? "අමායා පෙරේරා" : "Amaya Perera", font: isSi ? "Noto Serif Sinhala" : "Playfair Display", color: "#0f172a", bold: true, align: "left", fontSize: 54, widthPct: 60, x: 10, y: 49.5 },
      { id: "reason", label: isSi ? "විස්තරය" : "Reason (auto-wraps)", text: isSi ? tpl.defaultSubtitleSi : tpl.defaultSubtitleEn, font: bodyFont, color: "#334155", bold: false, align: "left", fontSize: 18.5, widthPct: 56, x: 10, y: 64 },
      { id: "date", label: isSi ? "දිනය" : "Date", text: todayFormatted, font: bodyFont, color: tpl.textColor, bold: true, align: "left", fontSize: 16, widthPct: 22, x: 10, y: 83.5 },
      { id: "sig", label: isSi ? "අත්සන" : "Director / Principal", text: isSi ? "අධ්‍යක්ෂ / විදුහල්පති" : "Director / Principal", font: bodyFont, color: tpl.textColor, bold: true, align: "left", fontSize: 15.5, widthPct: 26, x: 37, y: 83.5 },
      { id: "certId", label: isSi ? "සහතික අංකය" : "Credential No", text: "VERIFY ID: ZB-2026-0042", font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: tpl.accentColor, bold: true, letterSpacing: isSi ? 0 : 0.8, align: "left", fontSize: 11, widthPct: 44, x: 10, y: 92 },
    ];
  }

  if (tpl.layout === "lk-official") {
    return [
      { id: "org", label: isSi ? "අමාත්‍යාංශය / ආයතනය" : "Ministry / School", text: orgText, font: isSi ? "Noto Serif Sinhala" : "Cinzel", color: tpl.frameColor, bold: true, uppercase: !isSi, letterSpacing: isSi ? 0 : 2.6, align: "center", fontSize: 19, widthPct: 72, x: 50, y: 24.5 },
      { id: "title", label: isSi ? "ශීර්ෂය" : "Title", text: isSi ? tpl.defaultTitleSi : tpl.defaultTitleEn, font: isSi ? "Abhaya Libre" : "Cinzel", color: tpl.textColor, bold: true, align: "center", fontSize: 44, widthPct: 78, x: 50, y: 34 },
      { id: "lead", label: isSi ? "පෙරවදන" : "Presented line", text: isSi ? "මෙම සහතික පත්‍රය ගෞරවයෙන් පිරිනමනු ලබන්නේ" : "This is to certify with honour that", font: bodyFont, color: tpl.textColor, bold: false, italic: !isSi, align: "center", fontSize: 19, widthPct: 68, x: 50, y: 42 },
      { id: "recipient", label: isSi ? "ශිෂ්‍යයාගේ නම" : "Recipient name", text: isSi ? "අමායා පෙරේරා" : "Amaya Perera", font: isSi ? "Noto Serif Sinhala" : "Playfair Display", color: tpl.frameColor, bold: true, align: "center", fontSize: 54, widthPct: 74, x: 50, y: 51 },
      { id: "reason", label: isSi ? "විස්තරය" : "Reason (auto-wraps)", text: isSi ? tpl.defaultSubtitleSi : tpl.defaultSubtitleEn, font: bodyFont, color: "#334155", bold: false, align: "center", fontSize: 19, widthPct: 68, x: 50, y: 65.5 },
      { id: "date", label: isSi ? "පන්ති / විෂය භාර" : "Teacher-in-Charge", text: isSi ? "විෂය භාර ආචාර්ය" : "Teacher-in-Charge", font: bodyFont, color: tpl.textColor, bold: true, align: "center", fontSize: 15.5, widthPct: 24, x: 23.5, y: 83.5 },
      { id: "sig", label: isSi ? "විදුහල්පති" : "Principal", text: isSi ? "විදුහල්පති" : "Principal", font: bodyFont, color: tpl.textColor, bold: true, align: "center", fontSize: 16, widthPct: 24, x: 76.5, y: 83.5 },
      { id: "certId", label: isSi ? "දිනය හා අංකය" : "Date & Ref No", text: `${todayFormatted}  ·  NO: ZB-2026-0042`, font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: tpl.accentColor, bold: true, letterSpacing: isSi ? 0 : 0.7, align: "center", fontSize: 11, widthPct: 50, x: 50, y: 92.5 },
    ];
  }

  // "diploma-centered" & "dark-gala"
  return [
    { id: "org", label: isSi ? "ආයතනය / පාසල" : "Organisation", text: orgText, font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: tpl.accentColor, bold: true, uppercase: !isSi, letterSpacing: isSi ? 0 : 4.0, align: "center", fontSize: 18, widthPct: 72, x: 50, y: 20.5 },
    { id: "title", label: isSi ? "ශීර්ෂය" : "Title", text: isSi ? tpl.defaultTitleSi : tpl.defaultTitleEn, font: titleFont, color: isDark ? "#f3d57a" : tpl.textColor, bold: true, align: "center", fontSize: tpl.layout === "dark-gala" ? 48 : 46, widthPct: 80, x: 50, y: 30.5 },
    { id: "lead", label: isSi ? "පෙරවදන" : "Presented line", text: isSi ? "මෙම සහතිකය ගෞරවයෙන් පිරිනමනු ලබන්නේ" : "This certificate is proudly presented to", font: bodyFont, color: isDark ? "#cbd5e1" : tpl.textColor, bold: false, italic: !isSi, align: "center", fontSize: 20, widthPct: 68, x: 50, y: 39.5 },
    { id: "recipient", label: isSi ? "නම" : "Recipient name", text: isSi ? "අමායා පෙරේරා" : "Amaya Perera", font: nameFont, color: isDark ? "#ffffff" : tpl.textColor, bold: !nameFont.includes("Great Vibes"), align: "center", fontSize: nameFont.includes("Great Vibes") ? 78 : 56, widthPct: 76, x: 50, y: 50.5 },
    { id: "reason", label: isSi ? "විස්තරය" : "Reason (auto-wraps)", text: isSi ? tpl.defaultSubtitleSi : tpl.defaultSubtitleEn, font: bodyFont, color: isDark ? "#e2e8f0" : tpl.textColor, bold: false, align: "center", fontSize: 19.5, widthPct: 64, x: 50, y: 66.5 },
    { id: "date", label: isSi ? "දිනය" : "Date", text: todayFormatted, font: bodyFont, color: isDark ? "#f8fafc" : tpl.textColor, bold: true, align: "center", fontSize: 16.5, widthPct: 24, x: 23.5, y: 83.5 },
    { id: "sig", label: isSi ? "අත්සන" : "Authorized signatory", text: isSi ? "විදුහල්පති / අධ්‍යක්ෂ" : "Authorized Signatory", font: bodyFont, color: isDark ? "#f8fafc" : tpl.textColor, bold: true, align: "center", fontSize: 16, widthPct: 26, x: 76.5, y: 83.5 },
    { id: "certId", label: isSi ? "සහතික අංකය" : "Certificate ID", text: "CREDENTIAL NO: ZB-2026-0042", font: isSi ? "Noto Sans Sinhala" : "Montserrat", color: tpl.accentColor, bold: false, letterSpacing: isSi ? 0 : 0.9, align: "center", fontSize: 11, widthPct: 40, x: 50, y: 92.8 },
  ];
}
