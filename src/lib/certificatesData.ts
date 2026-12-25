import { CanvasTextLine } from "./types";

export type CertificateCategory =
  | "All"
  | "English"
  | "Signature"
  | "Online Courses"
  | "Simple"
  | "Classic"
  | "Modern"
  | "Advanced";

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
  | "course-emerald";

export interface CertificateTemplate {
  id: string;
  name: string;
  nameSi: string;
  category: Exclude<CertificateCategory, "All">;
  styleKind: CertStyleKind;
  defaultTitleEn: string;
  defaultTitleSi: string;
  defaultSubtitleEn: string;
  defaultSubtitleSi: string;
  bgColor: string;
  frameColor: string;
  accentColor: string;
  textColor: string;
  borderThickness: number;
  showRibbonBadge?: boolean;
  ribbonColor?: string;
}

export const CERT_PALETTES = [
  { key: "Ocean", bg: "#f4faff", frame: "#163f6b", accent: "#2b6ea8", text: "#102d4c" },
  { key: "Garnet", bg: "#fff8f8", frame: "#7b1e2e", accent: "#b23b4e", text: "#4f141e" },
  { key: "Jade", bg: "#f4fbf8", frame: "#165c4a", accent: "#2c8a71", text: "#113d31" },
  { key: "Gold", bg: "#fffcf3", frame: "#6d4e16", accent: "#b38728", text: "#3f2e10" },
] as const;

export const CERT_CATEGORIES: { id: CertificateCategory; en: string; si: string }[] = [
  { id: "All", en: "All", si: "සියල්ල" },
  { id: "English", en: "English", si: "English" },
  { id: "Signature", en: "Signature", si: "විශේෂ සම්මාන" },
  { id: "Online Courses", en: "Online Courses", si: "මාර්ගගත පාඨමාලා" },
  { id: "Simple", en: "Simple", si: "සරල" },
  { id: "Classic", en: "Classic", si: "සාම්ප්‍රදායික" },
  { id: "Modern", en: "Modern", si: "නවීන" },
  { id: "Advanced", en: "Advanced", si: "විශේෂ සැරසිලි" },
];

// 12 English templates
const ENGLISH_TEMPLATES: CertificateTemplate[] = [
  ["en-excellence", "Certificate of Excellence", "Excellence in Service", "#162f54", "#ab7c32", "#fffcf3", "classic-corners"],
  ["en-leadership", "Leadership Award", "Leadership", "#1b3b6f", "#c9973b", "#f8fbff", "laurel"],
  ["en-participation", "Certificate of Participation", "Workshop", "#0f5132", "#2d8a68", "#f4fbf7", "fine-lines"],
  ["en-completion", "Certificate of Completion", "Digital Skills", "#1e3a8a", "#3b82f6", "#f5f9ff", "orbit"],
  ["en-employee", "Employee of the Month", "Employee Recognition", "#5c1a2a", "#c89b3c", "#fffaf5", "art-deco"],
  ["en-sports", "Sports Achievement Award", "Athletics", "#7c2d12", "#ea580c", "#fffaf3", "prism"],
  ["en-merit", "Certificate of Merit", "Academic Merit", "#1e293b", "#b48a34", "#fcfbf7", "jubilee"],
  ["en-internship", "Internship Certificate", "Internship", "#115e59", "#0f766e", "#f4fbfa", "editorial"],
  ["en-graduation", "Certificate of Graduation", "Graduation", "#172554", "#d4af37", "#fffdf7", "royal-lace"],
  ["en-appreciation", "Certificate of Appreciation", "Volunteering", "#7f1d1d", "#be123c", "#fff8f8", "botanical"],
  ["en-innovation", "Innovation Award", "Innovation", "#312e81", "#6366f1", "#f8f7ff", "cascade"],
  ["en-distinction", "Certificate of Distinction", "Music", "#3b0764", "#c084fc", "#fdf9ff", "lotus"],
].map(([id, title, sub, frame, accent, bg, styleKind]) => ({
  id,
  name: `${title} · ${sub}`,
  nameSi: `${title} · ${sub}`,
  category: "English" as const,
  styleKind: styleKind as CertStyleKind,
  defaultTitleEn: title,
  defaultTitleSi: title,
  defaultSubtitleEn: `In recognition of outstanding ${sub.toLowerCase()}`,
  defaultSubtitleSi: `In recognition of outstanding ${sub.toLowerCase()}`,
  bgColor: bg,
  frameColor: frame,
  accentColor: accent,
  textColor: frame,
  borderThickness: 7,
}));

// 12 Signature templates
const SIGNATURE_TEMPLATES: CertificateTemplate[] = [
  ["sig-onyx-gala", "Onyx gala", "කළු රන්", "onyx-gala", "Certificate of Excellence", "#0f172a", "#d4af37", "#ffffff", "#b4881d"],
  ["sig-navy-pennant", "Navy pennant", "නිල් ධජය", "navy-pennant", "Certificate of Appreciation", "#132f5e", "#d4a437", "#fffdf8", "#1d4ed8"],
  ["sig-scarlet-silk", "Scarlet silk", "රතු සේද", "scarlet-silk", "Certificate of Participation", "#8b1d2c", "#d9a94b", "#fffaf5", "#b41c32"],
  ["sig-azure-tide", "Azure tide", "නිල් රළ", "azure-tide", "Certificate of Completion", "#124c8c", "#38bdf8", "#f6fbff", "#1d4ed8"],
  ["sig-bordeaux", "Bordeaux", "රතු පටිය", "bordeaux", "Certificate of Merit", "#6b1526", "#cfa14b", "#fffaf6", "#881337"],
  ["sig-varsity", "Varsity", "විදුහල් අභිමානය", "varsity", "Sports Achievement", "#142952", "#c89632", "#fffdf6", "#1e3a8a"],
  ["sig-golden-filigree", "Golden filigree", "රන් මල් වැල්", "golden-filigree", "Certificate of Excellence", "#6e4f12", "#d4af37", "#fffdf4", "#a16207"],
  ["sig-emerald-fold", "Emerald fold", "හරිත රටා", "emerald-fold", "Certificate of Completion", "#14532d", "#c8a24a", "#f4fbf7", "#15803d"],
  ["sig-sapphire-arch", "Sapphire arch", "නිල් ආරුක්කු", "sapphire-arch", "Leadership Award", "#17376e", "#b58d3d", "#f7faff", "#1d4ed8"],
  ["sig-rose-laurel", "Rose laurel", "රෝස පත්‍ර", "rose-laurel", "Certificate of Appreciation", "#831843", "#db2777", "#fff7fb", "#be185d"],
  ["sig-deco-diamonds", "Deco diamonds", "රන් දියමන්ති", "deco-diamonds", "Certificate of Distinction", "#1f2937", "#d4af37", "#fefdf9", "#92400e"],
  ["sig-royal-scroll", "Royal scroll", "රාජකීය රටා", "royal-scroll", "Certificate of Honour", "#3f2e10", "#c4962c", "#fffbef", "#991b1b"],
].map(([id, name, nameSi, styleKind, title, frame, accent, bg, ribbon]) => ({
  id,
  name,
  nameSi,
  category: "Signature" as const,
  styleKind: styleKind as CertStyleKind,
  defaultTitleEn: title,
  defaultTitleSi: "විශිෂ්ටතා සහතිකය",
  defaultSubtitleEn: "In recognition of outstanding dedication and achievement",
  defaultSubtitleSi: "කැපවීම සහ විශිෂ්ට දක්ෂතා අගය කරමින්",
  bgColor: bg,
  frameColor: frame,
  accentColor: accent,
  textColor: frame,
  borderThickness: 7,
  showRibbonBadge: true,
  ribbonColor: ribbon,
}));

// 6 Online Course templates
const COURSE_TEMPLATES: CertificateTemplate[] = [
  ["course-midnight", "Midnight gold", "කළු සහ රන්", "course-midnight", "#0f172a", "#d4af37", "#fffdf7"],
  ["course-navy", "Academy navy", "නාවික නිල්", "course-navy", "#142c54", "#3b82f6", "#f7faff"],
  ["course-ruby", "Ruby arc", "රතු රන්", "course-ruby", "#7f1d1d", "#d9a94b", "#fffaf7"],
  ["course-ocean", "Ocean wave", "නිල් රැළි", "course-ocean", "#0e5a8a", "#0ea5e9", "#f4fbff"],
  ["course-merlot", "Merlot", "බර්ගන්ඩි", "course-merlot", "#581c36", "#d4a437", "#fff8fb"],
  ["course-emerald", "Emerald", "මරකත", "course-emerald", "#0f5132", "#10b981", "#f4fbf8"],
].map(([id, name, nameSi, styleKind, frame, accent, bg]) => ({
  id,
  name,
  nameSi,
  category: "Online Courses" as const,
  styleKind: styleKind as CertStyleKind,
  defaultTitleEn: "Certificate of Completion",
  defaultTitleSi: "පාඨමාලා සම්පූර්ණ කිරීමේ සහතිකය",
  defaultSubtitleEn: "Has successfully completed the accredited online programme",
  defaultSubtitleSi: "මාර්ගගත පාඨමාලාව සාර්ථකව නිම කළ බවට සහතික කරමු",
  bgColor: bg,
  frameColor: frame,
  accentColor: accent,
  textColor: frame,
  borderThickness: 6,
  showRibbonBadge: true,
  ribbonColor: accent,
}));

function expandPaletted(
  category: "Simple" | "Classic" | "Modern" | "Advanced",
  styles: { key: string; name: string; nameSi: string; styleKind: CertStyleKind; titleEn: string; titleSi: string }[],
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
      });
    }
  }
  return out;
}

// 8 Simple (2 x 4)
const SIMPLE_TEMPLATES = expandPaletted("Simple", [
  { key: "fine-lines", name: "Fine lines", nameSi: "සිහින් රේඛා", styleKind: "fine-lines", titleEn: "Certificate of Achievement", titleSi: "ජයග්‍රහණ සහතිකය" },
  { key: "editorial", name: "Editorial", nameSi: "සරල තීරු", styleKind: "editorial", titleEn: "Certificate of Recognition", titleSi: "ඇගයීම් සහතිකය" },
]);

// 14 Classic (6 base + 2 x 4)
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
}));

const CLASSIC_TEMPLATES: CertificateTemplate[] = [
  ...CLASSIC_BASE,
  ...expandPaletted("Classic", [
    { key: "laurel", name: "Laurel", nameSi: "පත්‍ර මාලා", styleKind: "laurel", titleEn: "Certificate of Excellence", titleSi: "විශිෂ්ටතා සහතිකය" },
    { key: "art-deco", name: "Art Deco", nameSi: "ජ්‍යාමිතික", styleKind: "art-deco", titleEn: "Certificate of Merit", titleSi: "කුසලතා සහතිකය" },
  ]),
];

// 12 Modern (3 x 4)
const MODERN_TEMPLATES = expandPaletted("Modern", [
  { key: "cascade", name: "Cascade", nameSi: "රැළි", styleKind: "cascade", titleEn: "Certificate of Completion", titleSi: "සම්පූර්ණ කිරීමේ සහතිකය" },
  { key: "prism", name: "Prism", nameSi: "ප්‍රිස්ම", styleKind: "prism", titleEn: "Certificate of Excellence", titleSi: "විශිෂ්ටතා සහතිකය" },
  { key: "orbit", name: "Orbit", nameSi: "කව", styleKind: "orbit", titleEn: "Certificate of Achievement", titleSi: "ජයග්‍රහණ සහතිකය" },
]);

// 16 Advanced (4 x 4)
const ADVANCED_TEMPLATES = expandPaletted(
  "Advanced",
  [
    { key: "lotus", name: "Lotus", nameSi: "නෙළුම්", styleKind: "lotus", titleEn: "Certificate of Participation", titleSi: "සහභාගිත්ව සහතිකය" },
    { key: "royal-lace", name: "Royal lace", nameSi: "රාජකීය රේන්ද", styleKind: "royal-lace", titleEn: "Certificate of Appreciation", titleSi: "කෘතඥතා සහතිකය" },
    { key: "jubilee", name: "Jubilee", nameSi: "ජය සැමරුම්", styleKind: "jubilee", titleEn: "Certificate of Completion", titleSi: "සම්පූර්ණ කිරීමේ සහතිකය" },
    { key: "botanical", name: "Botanical", nameSi: "මල් වැල්", styleKind: "botanical", titleEn: "Sports Achievement", titleSi: "ක්‍රීඩා ජයග්‍රහණ සහතිකය" },
  ],
  true
);

export const CERTIFICATE_TEMPLATES: CertificateTemplate[] = [
  ...CLASSIC_BASE,
  ...ENGLISH_TEMPLATES,
  ...SIGNATURE_TEMPLATES,
  ...COURSE_TEMPLATES,
  ...SIMPLE_TEMPLATES,
  ...CLASSIC_TEMPLATES.slice(6),
  ...MODERN_TEMPLATES,
  ...ADVANCED_TEMPLATES,
];

export function createDefaultCertificateLines(
  tpl: CertificateTemplate,
  lang: "en" | "si"
): CanvasTextLine[] {
  const isSi = lang === "si";
  const serifFont = isSi ? "Noto Sans Sinhala" : "Playfair Display";
  const bodyFont = isSi ? "Noto Sans Sinhala" : "Lora";
  const todayFormatted = isSi
    ? new Date().toLocaleDateString("si-LK")
    : new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });

  return [
    {
      id: "org",
      label: isSi ? "ආයතනය / පාසල" : "Organisation",
      text: isSi ? "නිල්මිණි විද්‍යාලය · ශ්‍රී ලංකාව" : "ZENEXIS ACADEMY · SRI LANKA",
      font: isSi ? "Noto Sans Sinhala" : "Montserrat",
      color: tpl.accentColor,
      bold: true,
      fontSize: 20,
      widthPct: 72,
      x: 50,
      y: 20.5,
    },
    {
      id: "title",
      label: isSi ? "ශීර්ෂය" : "Title",
      text: isSi ? tpl.defaultTitleSi : tpl.defaultTitleEn,
      font: serifFont,
      color: tpl.textColor,
      bold: true,
      fontSize: 54,
      widthPct: 80,
      x: 50,
      y: 30.5,
    },
    {
      id: "lead",
      label: isSi ? "පෙරවදන" : "Presented line",
      text: isSi ? "මෙම සහතිකය ගෞරවයෙන් පිරිනමනු ලබන්නේ" : "This certificate is proudly presented to",
      font: bodyFont,
      color: tpl.textColor,
      bold: false,
      fontSize: 21,
      widthPct: 68,
      x: 50,
      y: 39.5,
    },
    {
      id: "recipient",
      label: isSi ? "නම" : "Recipient name",
      text: isSi ? "අමායා පෙරේරා" : "Amaya Perera",
      font: isSi ? "Noto Sans Sinhala" : "Playfair Display",
      color: tpl.textColor,
      bold: true,
      fontSize: 60,
      widthPct: 76,
      x: 50,
      y: 50.5,
    },
    {
      id: "reason",
      label: isSi ? "විස්තරය" : "Reason (auto-wraps)",
      text: isSi
        ? tpl.defaultSubtitleSi
        : `${tpl.defaultSubtitleEn}, demonstrating exemplary discipline, creativity, and excellence.`,
      font: bodyFont,
      color: tpl.textColor,
      bold: false,
      fontSize: 20,
      widthPct: 64,
      x: 50,
      y: 66.5,
    },
    {
      id: "date",
      label: isSi ? "දිනය" : "Date",
      text: todayFormatted,
      font: bodyFont,
      color: tpl.textColor,
      bold: true,
      fontSize: 17,
      widthPct: 24,
      x: 23.5,
      y: 83.5,
    },
    {
      id: "sig",
      label: isSi ? "අත්සන" : "Authorized signatory",
      text: isSi ? "විදුහල්පති / අධ්‍යක්ෂ" : "Principal / Authorized Signatory",
      font: bodyFont,
      color: tpl.textColor,
      bold: true,
      fontSize: 16,
      widthPct: 26,
      x: 76.5,
      y: 83.5,
    },
    {
      id: "certId",
      label: isSi ? "සහතික අංකය" : "Certificate ID",
      text: "CREDENTIAL NO: ZB-2026-0042",
      font: isSi ? "Noto Sans Sinhala" : "Montserrat",
      color: tpl.accentColor,
      bold: false,
      fontSize: 11,
      widthPct: 40,
      x: 50,
      y: 93,
    },
  ];
}
