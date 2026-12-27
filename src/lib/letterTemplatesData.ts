export type LetterLang = "si" | "en" | "ta";
export type LetterPageSizeId = "A4" | "Letter" | "Legal" | "A5";
export type LetterMarginPresetId = "official" | "standard" | "narrow" | "wide";
export type LetterStyleId =
  | "classic-official"
  | "executive-band"
  | "sidebar-accent"
  | "framed-formal"
  | "minimal-clean"
  | "government-lk";

export interface LetterPageSizeDef {
  id: LetterPageSizeId;
  label: string;
  widthMm: number;
  heightMm: number;
  note: string;
}

export const LETTER_PAGE_SIZES: LetterPageSizeDef[] = [
  { id: "A4", label: "A4", widthMm: 210, heightMm: 297, note: "Sri Lanka / Official Standard" },
  { id: "Letter", label: "US Letter", widthMm: 215.9, heightMm: 279.4, note: "Corporate / International" },
  { id: "Legal", label: "Legal", widthMm: 215.9, heightMm: 355.6, note: "Agreements & Affidavits" },
  { id: "A5", label: "A5", widthMm: 148, heightMm: 210, note: "Short Letters, Memos & Bills" },
];

export const LETTER_MARGIN_PRESETS: { id: LetterMarginPresetId; label: string; sideMm: number; topMm: number; bottomMm: number }[] = [
  { id: "official", label: "Official (25mm)", sideMm: 25, topMm: 20, bottomMm: 22 },
  { id: "standard", label: "Standard (20mm)", sideMm: 20, topMm: 18, bottomMm: 20 },
  { id: "narrow", label: "Narrow (14mm)", sideMm: 14, topMm: 14, bottomMm: 16 },
  { id: "wide", label: "Wide (30mm)", sideMm: 30, topMm: 24, bottomMm: 26 },
];

export const LETTER_STYLES: { id: LetterStyleId; label: string; desc: string }[] = [
  { id: "classic-official", label: "Classic Official", desc: "Top rule & formal letter balance" },
  { id: "executive-band", label: "Executive Band", desc: "Bold header banner with contact strip" },
  { id: "sidebar-accent", label: "Side Accent", desc: "Modern vertical left margin stripe" },
  { id: "framed-formal", label: "Framed Legal", desc: "Double hairline border for affidavits" },
  { id: "minimal-clean", label: "Minimal Clean", desc: "Crisp hairline executive cover letter" },
  { id: "government-lk", label: "Gov / Official LK", desc: "Emblem, My Ref / Your Ref memo format" },
];

export const LETTER_FONT_OPTIONS = [
  { value: "Noto Sans Sinhala", label: "Noto Sans Sinhala (සිංහල Modern)", group: "Sinhala" },
  { value: "Noto Serif Sinhala", label: "Noto Serif Sinhala (සිංහල Official)", group: "Sinhala" },
  { value: "Abhaya Libre", label: "Abhaya Libre (සිංහල Classic)", group: "Sinhala" },
  { value: "Yaldevi", label: "Yaldevi (සිංහල Clean)", group: "Sinhala" },
  { value: "Noto Sans Tamil", label: "Noto Sans Tamil (தமிழ் Official)", group: "Tamil" },
  { value: "Inter", label: "Inter (English Modern)", group: "English" },
  { value: "Lora", label: "Lora (English Classic Serif)", group: "English" },
  { value: "Playfair Display", label: "Playfair Display (Prestige Serif)", group: "English" },
  { value: "Lato", label: "Lato (Corporate Friendly)", group: "English" },
  { value: "Roboto", label: "Roboto (Balanced Official)", group: "English" },
  { value: "DM Sans", label: "DM Sans (Crisp Contemporary)", group: "English" },
];

export const LETTER_ACCENT_SWATCHES = [
  { hex: "#0f172a", name: "Obsidian Ink" },
  { hex: "#1e3a8a", name: "Royal Navy" },
  { hex: "#14532d", name: "Official Green" },
  { hex: "#0f766e", name: "Deep Teal" },
  { hex: "#334155", name: "Slate Steel" },
  { hex: "#7c2d12", name: "Espresso" },
  { hex: "#881337", name: "Burgundy" },
  { hex: "#1e40af", name: "Cobalt" },
  { hex: "#4338ca", name: "Indigo" },
  { hex: "#92400e", name: "Bronze" },
];

export interface LetterLineItem {
  desc: string;
  qty: number;
  unitPrice: number;
}

export interface LetterRenderConfig {
  templateId: string;
  title: string;
  language: LetterLang;
  pageSize: LetterPageSizeId;
  marginPreset: LetterMarginPresetId;
  styleId: LetterStyleId;
  fontFamily: string;
  fontSizePt: number;
  lineHeight: number;
  bodyAlign: "left" | "justify";
  accentColor: string;
  showLetterhead: boolean;
  showEmblem: boolean;
  logoDataUrl: string;
  orgName: string;
  orgTagline: string;
  senderName: string;
  senderTitle: string;
  senderAddress: string;
  senderPhone: string;
  senderEmail: string;
  refNo: string;
  yourRefNo: string;
  date: string;
  bodyText: string;
  ccText: string;
  attachmentsText: string;
  signatureDataUrl: string;
  isInvoiceLike: boolean;
  invoiceNo: string;
  recipientName: string;
  invoiceNotes: string;
  lineItems: LetterLineItem[];
}

export interface LetterTemplateDef {
  id: string;
  titleEn: string;
  titleSi: string;
  titleTa: string;
  category: string;
  desc: string;
  defaultStyle?: LetterStyleId;
  defaultPageSize?: LetterPageSizeId;
  isInvoiceLike?: boolean;
  bodyEn: string;
  bodySi: string;
  bodyTa: string;
}

export const LETTER_CATEGORIES = [
  "All",
  "General & Official Requests",
  "Grama Niladhari & Divisional Sec.",
  "Personal Certificates & Forms",
  "School & Education",
  "Employment & Career",
  "Business & Billing",
  "House, Land & Vehicle",
  "Medical, Bank & Police",
];

export const LETTER_TEMPLATES_32: LetterTemplateDef[] = [
  // General & Official Requests (3)
  {
    id: "gen-request",
    titleEn: "General Request Letter",
    titleSi: "පොදු ඉල්ලීම් ලිපිය",
    titleTa: "பொது கோரிக்கைக் கடிதம்",
    category: "General & Official Requests",
    desc: "Formal request to a public office, bank, or institution.",
    defaultStyle: "classic-official",
    bodyEn:
      "To:\n{{recipient}}\n{{recipientAddress}}\n\nDear Sir / Madam,\n\nSubject: {{subject}}\n\nI, {{sender}}, residing at {{address}} (NIC No: {{nic}}), respectfully submit this request regarding {{details}}.\n\nI would be grateful if you could kindly consider this matter and provide the necessary assistance at your earliest convenience. Please contact me on {{phone}} should you require any further clarification or supporting documents.\n\nThank you very much for your kind cooperation.\n\nYours faithfully,\n\n{{sender}}\n{{senderTitle}}",
    bodySi:
      "{{recipient}},\n{{recipientAddress}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: {{subject}}\n\n{{address}} ලිපිනයේ පදිංචි, ජාතික හැඳුනුම්පත් අංක {{nic}} දරන {{sender}} වන මම, {{details}} සම්බන්ධයෙන් මෙයින් කාරුණිකව ඉල්ලා සිටිමි.\n\nමෙම කටයුත්ත සම්බන්ධයෙන් ඔබතුමාගේ කාරුණික අවධානය යොමු කර අවශ්‍ය සහයෝගය හැකි ඉක්මනින් ලබා දෙන මෙන් ඉල්ලා සිටිමි. වැඩිදුර තොරතුරු අවශ්‍ය වන්නේ නම් {{phone}} අංකයෙන් මා සම්බන්ධ කර ගත හැකිය.\n\nස්තුතියි,\nමෙයට විශ්වාසී,\n\n{{sender}}\n{{senderTitle}}",
    bodyTa:
      "பெறுநர்:\n{{recipient}},\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nபொருள்: {{subject}}\n\n{{address}} என்ற முகவரியில் வசிக்கும் {{sender}} (தேசிய அடையாள அட்டை எண்: {{nic}}) ஆகிய நான், {{details}} தொடர்பாக தங்களின் உதவியைத் தாழ்மையுடன் கேட்டுக்கொள்கிறேன்.\n\nஇவ்விடயம் தொடர்பாக விரைவில் ஆவன செய்யுமாறு அன்புடன் கேட்டுக்கொள்கிறேன். மேலதிக விபரங்களுக்கு {{phone}} என்ற எண்ணில் என்னைத் தொடர்பு கொள்ளவும்.\n\nதங்களின் ஒத்துழைப்புக்கு மிக்க நன்றி.\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}\n{{senderTitle}}",
  },
  {
    id: "gen-complaint",
    titleEn: "Formal Complaint Letter",
    titleSi: "නිල පැමිණිලි ලිපිය",
    titleTa: "அதிகாரப்பூர்வ முறைப்பாட்டுக் கடிதம்",
    category: "General & Official Requests",
    desc: "Official written complaint to an authority or service provider.",
    defaultStyle: "government-lk",
    bodyEn:
      "To:\n{{recipient}}\n{{recipientAddress}}\n\nDear Sir / Madam,\n\nSubject: Formal Complaint regarding {{subject}}\n\nI am writing to bring to your urgent attention an issue regarding {{details}}. This matter has caused significant inconvenience to the residents/customers affected.\n\nI kindly request that you investigate this matter promptly and take necessary corrective action.\n\nThank you for your attention.\n\nYours sincerely,\n\n{{sender}}\nNIC: {{nic}} | Tel: {{phone}}",
    bodySi:
      "{{recipient}},\n{{recipientAddress}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: {{subject}} පිළිබඳ නිල පැමිණිල්ල\n\n{{details}} පිළිබඳව ඔබතුමාගේ කඩිනම් අවධානය යොමු කිරීමට මෙයින් කැමැත්තෙමි. මෙම ගැටළුව හේතුවෙන් මා හට/ප්‍රදේශවාසීන් හට දැඩි අපහසුතාවයක් ඇති වී තිබේ.\n\nකරුණාකර මෙම කරුණ පිළිබඳව කඩිනම් පරීක්ෂණයක් සිදු කර සුදුසු පියවර ගන්නා මෙන් ඉල්ලා සිටිමි.\n\nමෙයට විශ්වාසී,\n\n{{sender}}\nජා.හැ.අංකය: {{nic}} | දු.ක: {{phone}}",
    bodyTa:
      "பெறுநர்:\n{{recipient}},\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nபொருள்: {{subject}} குறித்த அதிகாரப்பூர்வ முறைப்பாடு\n\n{{details}} தொடர்பாக தங்களின் உடனடிக் கவனத்திற்குக் கொண்டு வருகிறேன். இதனால் மிகுந்த அசௌகரியம் ஏற்பட்டுள்ளது.\n\nஇவ்விடயம் தொடர்பாக விரைந்து விசாரணை மேற்கொண்டு உரிய நடவடிக்கை எடுக்குமாறு கேட்டுக்கொள்கிறேன்.\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}\nதொ.பே: {{phone}}",
  },
  {
    id: "gen-permission",
    titleEn: "Permission Request Letter",
    titleSi: "අවසර ඉල්ලීමේ ලිපිය",
    titleTa: "அனுமதி கோரும் கடிதம்",
    category: "General & Official Requests",
    desc: "Request formal approval for an event, utility, or activity.",
    defaultStyle: "classic-official",
    bodyEn:
      "To:\n{{recipient}}\n{{recipientAddress}}\n\nDear Sir / Madam,\n\nSubject: Request for Permission — {{subject}}\n\nWe respectfully seek your approval regarding {{details}}. All safety, cleanliness, and regulatory guidelines will be strictly followed.\n\nWe look forward to your favourable response.\n\nYours faithfully,\n\n{{sender}}\n{{senderTitle}}",
    bodySi:
      "{{recipient}},\n{{recipientAddress}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: {{subject}} සඳහා අවසර ඉල්ලීම\n\n{{details}} සඳහා ඔබතුමාගේ අනුමැතිය ලබා දෙන මෙන් කාරුණිකව ඉල්ලා සිටිමු. අදාළ සියලුම නීතිරීති හා පිරිසිදුභාවය නිසි පරිදි ආරක්ෂා කිරීමට අපි එකඟ වෙමු.\n\nමෙයට විශ්වාසී,\n\n{{sender}}\n{{senderTitle}}",
    bodyTa:
      "பெறுநர்:\n{{recipient}},\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nபொருள்: {{subject}} — அனுமதி கோரிக்கை\n\n{{details}} என்பதற்கு தங்களின் அனுமதியை வழங்குமாறு பணிவுடன் கேட்டுக்கொள்கிறோம். அனைத்து விதிமுறைகளும் முழுமையாகப் பின்பற்றப்படும்.\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}\n{{senderTitle}}",
  },

  // Grama Niladhari & Divisional Sec. (4)
  {
    id: "gn-letter",
    titleEn: "Letter to Grama Niladhari",
    titleSi: "ග්‍රාම නිලධාරී වෙත ලිපිය",
    titleTa: "கிராம அலுவலருக்கான கடிதம்",
    category: "Grama Niladhari & Divisional Sec.",
    desc: "Formal request to your Grama Niladhari officer.",
    defaultStyle: "government-lk",
    bodyEn:
      "Grama Niladhari,\n{{recipient}},\n{{recipientAddress}}.\n\nDear Sir / Madam,\n\nSubject: {{subject}}\n\nI, {{sender}} of {{address}} (Holder of NIC No: {{nic}}), kindly request your recommendation and official confirmation regarding {{details}}.\n\nThank you.\n\nYours faithfully,\n\n{{sender}}\nTel: {{phone}}",
    bodySi:
      "ග්‍රාම නිලධාරීතුමා / ග්‍රාම නිලධාරීතුමිය,\n{{recipient}} වසම,\n{{recipientAddress}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: {{subject}}\n\n{{address}} ලිපිනයේ පදිංචි, ජාතික හැඳුනුම්පත් අංක {{nic}} දරන {{sender}} වන මම, {{details}} සඳහා ඔබතුමාගේ නිර්දේශය හා සහතිකය ලබා දෙන මෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\nස්තුතියි,\nමෙයට විශ්වාසී,\n\n{{sender}}\nදු.ක: {{phone}}",
    bodyTa:
      "கிராம அலுவலர்,\n{{recipient}} பிரிவு,\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nபொருள்: {{subject}}\n\n{{address}} என்ற முகவரியில் வசிக்கும் {{sender}} (தே.அ.அ. எண்: {{nic}}) ஆகிய நான், {{details}} தொடர்பாக தங்களின் பரிந்துரை மற்றும் உறுதிப்படுத்தலை வழங்குமாறு அன்புடன் கேட்டுக்கொள்கிறேன்.\n\nநன்றி,\nதங்கள் உண்மையுள்ள,\n\n{{sender}}\nதொ.பே: {{phone}}",
  },
  {
    id: "ds-letter",
    titleEn: "Divisional Secretariat Letter",
    titleSi: "ප්‍රාදේශීය ලේකම් වෙත ලිපිය",
    titleTa: "பிரதேச செயலாளருக்கான கடிதம்",
    category: "Grama Niladhari & Divisional Sec.",
    desc: "Official request addressed to the Divisional Secretary.",
    defaultStyle: "government-lk",
    bodyEn:
      "The Divisional Secretary,\n{{recipient}},\n{{recipientAddress}}.\n\nDear Sir / Madam,\n\nSubject: {{subject}}\n\nI respectfully submit this letter regarding {{details}}. Copies of my supporting documents are attached herewith for your kind consideration.\n\nYours faithfully,\n\n{{sender}}\nNIC: {{nic}}",
    bodySi:
      "ප්‍රාදේශීය ලේකම්තුමා / ලේකම්තුමිය,\n{{recipient}},\n{{recipientAddress}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: {{subject}}\n\n{{details}} සම්බන්ධයෙන් මෙයින් කාරුණිකව දන්වා සිටිමි. අදාළ සනාථ ලේඛනවල පිටපත් මේ සමඟ අමුණා ඇත.\n\nමෙයට විශ්වාසී,\n\n{{sender}}\nජා.හැ.අංකය: {{nic}}",
    bodyTa:
      "பிரதேச செயலாளர்,\n{{recipient}},\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nபொருள்: {{subject}}\n\n{{details}} தொடர்பாக இக்கடிதத்தைத் தாழ்மையுடன் சமர்ப்பிக்கிறேன். தொடர்புடைய ஆவணங்களின் நகல்கள் இத்துடன் இணைக்கப்பட்டுள்ளன.\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}\nதே.அ.அ: {{nic}}",
  },
  {
    id: "gn-residence",
    titleEn: "Residence Certificate Request",
    titleSi: "පදිංචි සහතික ඉල්ලීම",
    titleTa: "வதிவிடச் சான்றிதழ் கோரிக்கை",
    category: "Grama Niladhari & Divisional Sec.",
    desc: "Request written confirmation of permanent/temporary residence.",
    defaultStyle: "government-lk",
    bodyEn:
      "Grama Niladhari,\n{{recipient}}.\n\nSubject: Request for Residence Confirmation Certificate\n\nI have been residing at {{address}} (NIC: {{nic}}) regarding {{details}}. Kindly issue a residence confirmation certificate to proceed with my official requirement.\n\nYours faithfully,\n\n{{sender}}",
    bodySi:
      "ග්‍රාම නිලධාරීතුමා,\n{{recipient}} වසම.\n\nවිෂය: පදිංචිය සනාථ කිරීමේ සහතිකයක් ඉල්ලීම\n\n{{address}} ලිපිනයේ පදිංචි {{sender}} (ජා.හැ.අංකය: {{nic}}) වන මම, {{details}} සඳහා පදිංචිය සනාථ කිරීමේ සහතිකයක් නිකුත් කරන මෙන් ඉල්ලා සිටිමි.\n\nමෙයට,\n{{sender}}",
    bodyTa:
      "கிராம அலுவலர்,\n{{recipient}}.\n\nபொருள்: வதிவிட உறுதிப்படுத்தல் சான்றிதழ் கோரிக்கை\n\n{{address}} என்ற முகவரியில் வசித்து வரும் {{sender}} (தே.அ.அ: {{nic}}) ஆகிய நான், {{details}} தேவைக்காக வதிவிடச் சான்றிதழை வழங்குமாறு கேட்டுக்கொள்கிறேன்.\n\nதங்கள் உண்மையுள்ள,\n{{sender}}",
  },
  {
    id: "gn-income",
    titleEn: "Income Certificate Request",
    titleSi: "ආදායම් සහතික ඉල්ලීම",
    titleTa: "வருமானச் சான்றிதழ் கோரிக்கை",
    category: "Grama Niladhari & Divisional Sec.",
    desc: "Request official income confirmation from GN/DS office.",
    defaultStyle: "government-lk",
    bodyEn:
      "To:\n{{recipient}}\n\nSubject: Request for Income Certificate\n\nKindly issue an official income certificate for {{sender}} (NIC: {{nic}}) residing at {{address}} for {{details}}.\n\nYours faithfully,\n\n{{sender}}",
    bodySi:
      "{{recipient}} වෙත,\n\nවිෂය: ආදායම් සහතිකයක් ලබා ගැනීම\n\n{{details}} කටයුත්ත සඳහා {{address}} ලිපිනයේ පදිංචි {{sender}} (ජා.හැ.අංකය: {{nic}}) වන මා හට ආදායම් සහතිකයක් නිකුත් කරන මෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\nමෙයට,\n{{sender}}",
    bodyTa:
      "பெறுநர்:\n{{recipient}}\n\nபொருள்: வருமானச் சான்றிதழ் கோரிக்கை\n\n{{details}} தேவைக்காக {{address}} முகவரியில் வசிக்கும் {{sender}} (தே.அ.அ: {{nic}}) ஆகிய எனக்கு வருமானச் சான்றிதழ் வழங்குமாறு கேட்டுக்கொள்கிறேன்.\n\nதங்கள் உண்மையுள்ள,\n{{sender}}",
  },

  // Personal Certificates & Forms (3)
  {
    id: "cert-copy",
    titleEn: "Certified Copy Request",
    titleSi: "සහතික පිටපත් ඉල්ලීම",
    titleTa: "சான்றுப்படுத்தப்பட்ட நகல் கோரிக்கை",
    category: "Personal Certificates & Forms",
    desc: "Request a certified duplicate of birth/marriage/death certificate.",
    defaultStyle: "classic-official",
    bodyEn:
      "Registrar / Office:\n{{recipient}}\n\nSubject: Certified Copy Request — {{subject}}\n\nI kindly request a certified copy of the certificate mentioned below:\n\n{{details}}\n\nApplicant: {{sender}} (NIC: {{nic}})\nAddress: {{address}}\nContact: {{phone}}",
    bodySi:
      "{{recipient}} වෙත,\n\nවිෂය: {{subject}} සහතික පිටපතක් ඉල්ලීම\n\nපහත සඳහන් සහතිකයේ සහතික කළ පිටපතක් නිකුත් කරන මෙන් කාරුණිකව ඉල්ලා සිටිමි:\n\n{{details}}\n\nඅයදුම්කරු: {{sender}} (ජා.හැ.අංකය: {{nic}})\nලිපිනය: {{address}}\nදු.ක: {{phone}}",
    bodyTa:
      "{{recipient}} அவர்களுக்கு,\n\nபொருள்: {{subject}} சான்றிதழ் நகல் கோரிக்கை\n\nகீழ்க்காணும் சான்றிதழின் சான்றுப்படுத்தப்பட்ட நகல் ஒன்றை வழங்குமாறு கேட்டுக்கொள்கிறேன்:\n\n{{details}}\n\nவிண்ணப்பதாரி: {{sender}} (தே.அ.அ: {{nic}})\nமுகவரி: {{address}}\nதொ.பே: {{phone}}",
  },
  {
    id: "auth-letter",
    titleEn: "Letter of Authorization",
    titleSi: "බලය පැවරීමේ ලිපිය",
    titleTa: "அதிகாரப் பத்திரம் / கடிதம்",
    category: "Personal Certificates & Forms",
    desc: "Authorize another person to collect documents or represent you.",
    defaultStyle: "framed-formal",
    bodyEn:
      "To:\n{{recipient}}\n\nSubject: Letter of Authorization\n\nI, {{sender}}, residing at {{address}} (Holder of NIC No: {{nic}}), hereby authorize the following person to act and/or collect documents on my behalf:\n\n{{details}}\n\nCopies of our National Identity Cards are attached herewith.\n\nYours faithfully,\n\n{{sender}}",
    bodySi:
      "{{recipient}} වෙත,\n\nවිෂය: බලය පැවරීමේ ලිපිය\n\n{{address}} ලිපිනයේ පදිංචි, ජා.හැ.අංක {{nic}} දරන {{sender}} වන මම, මා වෙනුවෙන් අදාළ ලේඛන භාර ගැනීමට හා කටයුතු කිරීමට පහත සඳහන් අය හට පූර්ණ බලය පවරමි:\n\n{{details}}\n\nඅප දෙදෙනාගේ ජාතික හැඳුනුම්පත් පිටපත් මේ සමඟ අමුණා ඇත.\n\nමෙයට විශ්වාසී,\n\n{{sender}}",
    bodyTa:
      "பெறுநர்:\n{{recipient}}\n\nபொருள்: அதிகாரமளிக்கும் கடிதம்\n\n{{address}} முகவரியில் வசிக்கும் {{sender}} (தே.அ.அ: {{nic}}) ஆகிய நான், எனது சார்பாக ஆவணங்களைப் பெற்றுக்கொள்ள பின்வரும் நபருக்கு இதன்மூலம் அதிகாரம் அளிக்கிறேன்:\n\n{{details}}\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}",
  },
  {
    id: "affidavit-draft",
    titleEn: "Affidavit Draft (JP)",
    titleSi: "දිවුරුම් ප්‍රකාශය (JP)",
    titleTa: "சத்தியக் கடதாசி (JP)",
    category: "Personal Certificates & Forms",
    desc: "Standard Sri Lankan affidavit format for Justice of the Peace attestation.",
    defaultStyle: "framed-formal",
    defaultPageSize: "Legal",
    bodyEn:
      "AFFIDAVIT\n\nI, {{sender}} of {{address}}, being the holder of National Identity Card No. {{nic}}, do hereby solemnly, sincerely and truly declare and affirm as follows:\n\n1. That I am the deponent above named.\n2. {{details}}\n3. That the statements made above are true and accurate to the best of my knowledge and belief.\n\nRead over, explained and affirmed at {{recipient}} on this {{date}} before me.\n\n_____________________________\nJustice of the Peace / Commissioner for Oaths",
    bodySi:
      "දිවුරුම් ප්‍රකාශය\n\n{{address}} ලිපිනයේ පදිංචි, ජාතික හැඳුනුම්පත් අංක {{nic}} දරන {{sender}} වන මම මෙයින් ගෞරවයෙන් හා සත්‍ය ලෙස දිවුරා ප්‍රකාශ කර සිටින්නේ:\n\n1. මම ඉහත නම් සඳහන් දිවුරුම්කරු වෙමි.\n2. {{details}}\n3. ඉහත සඳහන් සියලු කරුණු මගේ දැනුම හා විශ්වාසය පරිදි සත්‍ය හා නිවැරදි බවට ප්‍රකාශ කරමි.\n\n{{date}} දින {{recipient}} දී සාමදාන විනිශ්චයකාරතුමා ඉදිරිපිටදී කියවා තේරුම් කර දී අත්සන් තබන ලදී.\n\n_____________________________\nසාමදාන විනිශ්චයකාර / දිවුරුම් කොමසාරිස්",
    bodyTa:
      "சத்தியக் கடதாசி\n\n{{address}} என்ற முகவரியில் வசிக்கும் தேசிய அடையாள அட்டை எண் {{nic}} கொண்ட {{sender}} ஆகிய நான் இதன்மூலம் உண்மையாகவும் நேர்மையாகவும் சத்தியம் செய்து கூறுவதாவது:\n\n1. மேலே குறிப்பிடப்பட்டுள்ள சத்தியவான் நானேயாவேன்.\n2. {{details}}\n3. மேலே கூறப்பட்ட விடயங்கள் அனைத்தும் எனது அறிவுக்கும் நம்பிக்கைக்கும் எட்டியவரை உண்மையானவை ஆகும்.\n\n{{date}} அன்று {{recipient}} இல் சமாதான நீதவான் முன்னிலையில் வாசித்துக் காண்பிக்கப்பட்டு கையொப்பமிடப்பட்டது.\n\n_____________________________\nசமாதான நீதவான் / சத்தியப் பிரமாண ஆணையாளர்",
  },

  // School & Education (5)
  {
    id: "school-leave",
    titleEn: "School Leave Letter",
    titleSi: "පාසල් නිවාඩු ලිපිය",
    titleTa: "பாடசாலை விடுமுறைக் கடிதம்",
    category: "School & Education",
    desc: "Inform the class teacher regarding student absence.",
    defaultStyle: "minimal-clean",
    defaultPageSize: "A5",
    bodyEn:
      "The Class Teacher,\n{{recipient}}.\n\nDear Teacher,\n\nSubject: Request to Excuse Student Absence\n\nKindly excuse my child, {{sender}}, for being absent from school due to {{details}}. Thank you very much for your kind understanding.\n\nYours sincerely,\n\nParent / Guardian\nTel: {{phone}}",
    bodySi:
      "පන්ති භාර ගුරුතුමා / ගුරුතුමිය,\n{{recipient}}.\n\nගරු ගුරුතුමනි / ගුරුතුමියනි,\n\nවිෂය: දරුවාගේ නිවාඩුව අනුමත කර ගැනීම\n\nමගේ දරුවා වන {{sender}} හට {{details}} හේතුවෙන් පාසලට පැමිණීමට නොහැකි වූ බැවින් එම නිවාඩුව කාරුණිකව අනුමත කර දෙන මෙන් ඉල්ලා සිටිමි.\n\nස්තුතියි,\nමව / පියා / භාරකරු\nදු.ක: {{phone}}",
    bodyTa:
      "வகுப்பாசிரியர் அவர்களுக்கு,\n{{recipient}}.\n\nமதிப்பிற்குரிய ஆசிரியர் / ஆசிரியை அவர்களே,\n\nபொருள்: மாணவர் விடுமுறையை அனுமதிக்குமாறு கோருதல்\n\nஎனது பிள்ளையான {{sender}}, {{details}} காரணமாக பாடசாலைக்கு வர இயலவில்லை என்பதை அன்புடன் தெரிவித்துக்கொள்கிறேன். தயவுசெய்து விடுமுறையை அனுமதிக்குமாறு கேட்டுக்கொள்கிறேன்.\n\nநன்றி,\nபெற்றோர் / பாதுகாவலர்\nதொ.பே: {{phone}}",
  },
  {
    id: "school-principal",
    titleEn: "Letter to Principal",
    titleSi: "විදුහල්පති වෙත ලිපිය",
    titleTa: "அதிபருக்கான கடிதம்",
    category: "School & Education",
    desc: "Formal letter from parent or student to the School Principal.",
    defaultStyle: "classic-official",
    bodyEn:
      "The Principal,\n{{recipient}},\n{{recipientAddress}}.\n\nDear Sir / Madam,\n\nSubject: {{subject}}\n\nI respectfully wish to inform you regarding {{details}}. I would sincerely appreciate your kind support and guidance.\n\nYours faithfully,\n\n{{sender}}\nTel: {{phone}}",
    bodySi:
      "විදුහල්පතිතුමා / විදුහල්පතිතුමිය,\n{{recipient}},\n{{recipientAddress}}.\n\nගරු විදුහල්පතිතුමනි / තුමියනි,\n\nවිෂය: {{subject}}\n\n{{details}} පිළිබඳව ඔබතුමාගේ කාරුණික අවධානය යොමු කර අවශ්‍ය අනුමැතිය ලබා දෙන මෙන් ගෞරවයෙන් ඉල්ලා සිටිමි.\n\nමෙයට විශ්වාසී,\n\n{{sender}}\nදු.ක: {{phone}}",
    bodyTa:
      "அதிபர் அவர்களுக்கு,\n{{recipient}},\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய அதிபர் அவர்களே,\n\nபொருள்: {{subject}}\n\n{{details}} தொடர்பாக தங்களின் மேலான கவனத்திற்குத் தெரிவித்துக் கொள்கிறேன். தயவுசெய்து ஆவன செய்யுமாறு பணிவுடன் கேட்டுக்கொள்கிறேன்.\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}\nதொ.பே: {{phone}}",
  },
  {
    id: "school-admission",
    titleEn: "School Admission Request",
    titleSi: "පාසල් ඇතුළත් කිරීමේ ඉල්ලීම",
    titleTa: "பாடசாலை அனுமதி கோரிக்கை",
    category: "School & Education",
    desc: "Request school admission or grade transfer.",
    defaultStyle: "classic-official",
    bodyEn:
      "The Principal,\n{{recipient}}.\n\nSubject: Application for School Admission\n\nI kindly request admission for my child as follows: {{details}}. All supporting documents are ready for verification.\n\nParent: {{sender}} (NIC: {{nic}})\nAddress: {{address}}",
    bodySi:
      "විදුහල්පතිතුමා,\n{{recipient}}.\n\nවිෂය: පාසලට ඇතුළත් කර ගැනීමේ ඉල්ලීම\n\n{{details}} සඳහා මගේ දරුවා ඔබ පාසලට ඇතුළත් කර ගන්නා මෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\nදෙමාපිය නම: {{sender}} (ජා.හැ.අංකය: {{nic}})\nලිපිනය: {{address}}",
    bodyTa:
      "அதிபர் அவர்களுக்கு,\n{{recipient}}.\n\nபொருள்: பாடசாலை அனுமதிக்கான விண்ணப்பம்\n\nஎனது பிள்ளைக்கு {{details}} அனுமதி வழங்குமாறு அன்புடன் கேட்டுக்கொள்கிறேன்.\n\nபெற்றோர்: {{sender}} (தே.அ.அ: {{nic}})",
  },
  {
    id: "school-scholarship",
    titleEn: "Scholarship Request Letter",
    titleSi: "ශිෂ්‍යත්ව ආධාර ඉල්ලීම",
    titleTa: "புலமைப்பரிசில் உதவி கோரிக்கை",
    category: "School & Education",
    desc: "Apply for educational or financial scholarship assistance.",
    defaultStyle: "minimal-clean",
    bodyEn:
      "To:\n{{recipient}}\n\nSubject: Request for Educational Scholarship Assistance\n\nI am writing to respectfully apply for scholarship assistance regarding {{details}}. Any support granted will greatly aid my studies.\n\nYours faithfully,\n\n{{sender}}",
    bodySi:
      "{{recipient}} වෙත,\n\nවිෂය: ශිෂ්‍යත්ව ආධාර ඉල්ලීම\n\n{{details}} සඳහා අධ්‍යාපන ශිෂ්‍යත්ව ආධාරයක් ලබා දෙන මෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\nමෙයට විශ්වාසී,\n\n{{sender}}",
    bodyTa:
      "பெறுநர்:\n{{recipient}}\n\nபொருள்: புலமைப்பரிசில் உதவி கோரிக்கை\n\n{{details}} தொடர்பாக கல்விப் புலமைப்பரிசில் உதவி வழங்குமாறு பணிவுடன் கேட்டுக்கொள்கிறேன்.\n\nதங்கள் உண்மையுள்ள,\n{{sender}}",
  },
  {
    id: "school-exam-cert",
    titleEn: "Exam Certificate Request",
    titleSi: "විභාග සහතික පිටපත් ඉල්ලීම",
    titleTa: "பரீட்சைச் சான்றிதழ் நகல் கோரிக்கை",
    category: "School & Education",
    desc: "Request O/L or A/L result verification or duplicate copy.",
    defaultStyle: "government-lk",
    bodyEn:
      "Commissioner General of Examinations,\n{{recipient}}.\n\nSubject: Duplicate Exam Certificate Request\n\nI kindly request a certified copy of my examination results: {{details}}.\n\nApplicant: {{sender}} (NIC: {{nic}})",
    bodySi:
      "විභාග කොමසාරිස් ජනරාල්,\n{{recipient}}.\n\nවිෂය: විභාග සහතික පිටපතක් ලබා ගැනීම\n\n{{details}} විභාග ප්‍රතිඵල සහතිකයේ පිටපතක් නිකුත් කරන මෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\n{{sender}} (ජා.හැ.අංකය: {{nic}})",
    bodyTa:
      "பரீட்சை ஆணையாளர் நாயகம்,\n{{recipient}}.\n\nபொருள்: பரீட்சைச் சான்றிதழ் நகல் கோரிக்கை\n\n{{details}} பரீட்சைப் பெறுபேற்றுச் சான்றிதழின் நகல் ஒன்றை வழங்குமாறு கேட்டுக்கொள்கிறேன்.\n\n{{sender}} (தே.அ.அ: {{nic}})",
  },

  // Employment & Career (5)
  {
    id: "emp-job-app",
    titleEn: "Job Application Letter",
    titleSi: "රැකියා අයදුම්පත",
    titleTa: "தொழில் விண்ணப்பக் கடிதம்",
    category: "Employment & Career",
    desc: "Formal application letter accompanying your CV.",
    defaultStyle: "executive-band",
    bodyEn:
      "The HR Manager,\n{{recipient}},\n{{recipientAddress}}.\n\nDear Sir / Madam,\n\nSubject: Application for the Post of {{subject}}\n\nWith reference to your vacancy announcement, I am pleased to submit my application for the post of {{subject}}. {{details}}\n\nI have enclosed my Curriculum Vitae along with copies of relevant certificates for your consideration. I would welcome the opportunity for an interview.\n\nYours faithfully,\n\n{{sender}}\nTel: {{phone}} | Email: {{email}}",
    bodySi:
      "මානව සම්පත් කළමනාකරු,\n{{recipient}},\n{{recipientAddress}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: {{subject}} තනතුර සඳහා අයදුම් කිරීම\n\nඔබ ආයතනයේ පවතින {{subject}} තනතුර සඳහා මෙයින් අයදුම් කරමි. {{details}}\n\nමාගේ ජීව දත්ත පත්‍රිකාව හා අදාළ සහතිකපත් පිටපත් මේ සමඟ අමුණා ඇත.\n\nමෙයට විශ්වාසී,\n\n{{sender}}\nදු.ක: {{phone}} | Email: {{email}}",
    bodyTa:
      "மனிதவள முகாமையாளர்,\n{{recipient}},\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nபொருள்: {{subject}} பதவிக்கான விண்ணப்பம்\n\nதங்கள் நிறுவனத்தின் {{subject}} பதவிக்காக எனது விண்ணப்பத்தைச் சமர்ப்பிக்கிறேன். {{details}}\n\nஎனது சுயவிபரக் கோவை (CV) மற்றும் சான்றிதழ் நகல்கள் இத்துடன் இணைக்கப்பட்டுள்ளன.\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}\nதொ.பே: {{phone}}",
  },
  {
    id: "emp-cover",
    titleEn: "Executive Cover Letter",
    titleSi: "ආවරණ ලිපිය (Cover Letter)",
    titleTa: "அறிமுகக் கடிதம் (Cover Letter)",
    category: "Employment & Career",
    desc: "Clean modern cover letter for corporate & IT roles.",
    defaultStyle: "sidebar-accent",
    bodyEn:
      "Hiring Manager,\n{{recipient}}.\n\nDear Hiring Manager,\n\nI am writing to express my strong interest in the {{subject}} role at your organization. {{details}}\n\nI am confident that my skills, professionalism, and dedication would make a valuable contribution to your team. Thank you for reviewing my application.\n\nWarm regards,\n\n{{sender}}\n{{senderTitle}}",
    bodySi:
      "{{recipient}} වෙත,\n\nහිතවත් කළමනාකාරතුමනි,\n\nඔබ ආයතනයේ {{subject}} තනතුර වෙනුවෙන් මාගේ ජීව දත්ත පත්‍රිකාව මෙයින් ඉදිරිපත් කරමි. {{details}}\n\nඔබගේ කණ්ඩායමට වටිනා දායකත්වයක් ලබා දීමට මට හැකි බව විශ්වාස කරමි.\n\nමෙයට විශ්වාසී,\n\n{{sender}}\n{{senderTitle}}",
    bodyTa:
      "ஆட்சேர்ப்பு முகாமையாளர்,\n{{recipient}}.\n\nஅன்புள்ள முகாமையாளர் அவர்களுக்கு,\n\nஉங்கள் நிறுவனத்தின் {{subject}} பதவிக்காக எனது விண்ணப்பத்தைத் தெரிவித்துக்கொள்கிறேன். {{details}}\n\nநேர்முகத் தேர்வில் தங்களைச் சந்திக்க ஆவலாக உள்ளேன்.\n\nநன்றி,\n\n{{sender}}",
  },
  {
    id: "emp-resignation",
    titleEn: "Resignation Letter",
    titleSi: "සේවයෙන් ඉල්ලා අස්වීම",
    titleTa: "இராஜினாமா கடிதம்",
    category: "Employment & Career",
    desc: "Polite formal notice of resignation from employment.",
    defaultStyle: "minimal-clean",
    bodyEn:
      "The Manager,\n{{recipient}}.\n\nDear Sir / Madam,\n\nSubject: Letter of Resignation\n\nPlease accept this letter as formal notice that I am resigning from my position, effective {{details}}.\n\nI am grateful for the guidance and opportunities provided during my tenure and will ensure a smooth handover of my duties.\n\nYours sincerely,\n\n{{sender}}\n{{senderTitle}}",
    bodySi:
      "කළමනාකාරතුමා,\n{{recipient}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: සේවයෙන් ඉල්ලා අස්වීම\n\n{{details}} දින සිට මම මගේ තනතුරෙන් ඉල්ලා අස්වන බව කාරුණිකව දන්වා සිටිමි. මා මෙතෙක් ලැබූ සියලු සහයෝගයට හදවතින්ම ස්තුතිවන්ත වෙමි.\n\nමෙයට විශ්වාසී,\n\n{{sender}}\n{{senderTitle}}",
    bodyTa:
      "முகாமையாளர் அவர்களுக்கு,\n{{recipient}}.\n\nபொருள்: பதவி விலகல் கடிதம்\n\n{{details}} முதல் எனது பதவியிலிருந்து விலகிக்கொள்ளத் தீர்மானித்துள்ளேன் என்பதை அன்புடன் தெரிவித்துக்கொள்கிறேன். இதுவரை வழங்கிய ஆதரவுக்கு மிக்க நன்றி.\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}",
  },
  {
    id: "emp-service-cert",
    titleEn: "Service Certificate Request",
    titleSi: "සේවා සහතික ඉල්ලීම",
    titleTa: "சேவைச் சான்றிதழ் கோரிக்கை",
    category: "Employment & Career",
    desc: "Request written confirmation of employment tenure.",
    defaultStyle: "classic-official",
    bodyEn:
      "HR Department,\n{{recipient}}.\n\nSubject: Request for Service Certificate\n\nKindly issue a service certificate confirming my employment period and designation: {{details}}.\n\nYours faithfully,\n\n{{sender}}",
    bodySi:
      "මානව සම්පත් අංශය,\n{{recipient}}.\n\nවිෂය: සේවා සහතිකයක් නිකුත් කරන මෙන් ඉල්ලීම\n\n{{details}} සේවා කාලය හා තනතුර සනාථ කරමින් සේවා සහතිකයක් නිකුත් කරන මෙන් ඉල්ලා සිටිමි.\n\nමෙයට,\n{{sender}}",
    bodyTa:
      "மனிதவளத் துறை,\n{{recipient}}.\n\nபொருள்: சேவைச் சான்றிதழ் கோரிக்கை\n\nஎனது சேவைக் காலத்தை ({{details}}) உறுதிப்படுத்தி சேவைச் சான்றிதழ் ஒன்றை வழங்குமாறு கேட்டுக்கொள்கிறேன்.\n\n{{sender}}",
  },
  {
    id: "emp-leave",
    titleEn: "Work Leave Request",
    titleSi: "රැකියා නිවාඩු ඉල්ලීම",
    titleTa: "தொழில் விடுமுறைக் கடிதம்",
    category: "Employment & Career",
    desc: "Request annual, casual, or medical leave from work.",
    defaultStyle: "minimal-clean",
    bodyEn:
      "The Manager,\n{{recipient}}.\n\nSubject: Request for Leave\n\nI kindly request leave regarding {{details}}. Necessary coverage of urgent tasks has been arranged.\n\nYours sincerely,\n\n{{sender}}\n{{senderTitle}}",
    bodySi:
      "කළමනාකාරතුමා,\n{{recipient}}.\n\nවිෂය: නිවාඩු අනුමත කර ගැනීම\n\n{{details}} සඳහා නිවාඩු අනුමත කර දෙන මෙන් කාරුණිකව ඉල්ලා සිටිමි.\n\nමෙයට,\n{{sender}}",
    bodyTa:
      "முகாமையாளர் அவர்களுக்கு,\n{{recipient}}.\n\nபொருள்: விடுமுறைக் கோரிக்கை\n\n{{details}} என்பதற்காக விடுமுறை அனுமதி வழங்குமாறு கேட்டுக்கொள்கிறேன்.\n\nதங்கள் உண்மையுள்ள,\n{{sender}}",
  },

  // Business & Billing (4)
  {
    id: "biz-invoice",
    titleEn: "Tax / Commercial Invoice",
    titleSi: "ඉන්වොයිසිය (Invoice)",
    titleTa: "விலைப்பட்டியல் (Invoice)",
    category: "Business & Billing",
    desc: "Crisp LKR item table, subtotal, and grand total.",
    defaultStyle: "executive-band",
    isInvoiceLike: true,
    bodyEn: "INVOICE",
    bodySi: "ඉන්වොයිසිය (INVOICE)",
    bodyTa: "விலைப்பட்டியல் (INVOICE)",
  },
  {
    id: "biz-quotation",
    titleEn: "Service Quotation",
    titleSi: "මිල ගණන් පත්‍රය (Quotation)",
    titleTa: "விலை மதிப்பீடு (Quotation)",
    category: "Business & Billing",
    desc: "Professional price quotation for printing or services.",
    defaultStyle: "executive-band",
    isInvoiceLike: true,
    bodyEn: "QUOTATION",
    bodySi: "මිල ගණන් පත්‍රය (QUOTATION)",
    bodyTa: "விலை மதிப்பீடு (QUOTATION)",
  },
  {
    id: "biz-receipt",
    titleEn: "Official Payment Receipt",
    titleSi: "නිල ලදුපත (Receipt)",
    titleTa: "அதிகாரப்பூர்வ பற்றுச்சீட்டு",
    category: "Business & Billing",
    desc: "Record customer payments with clean LKR breakdown.",
    defaultStyle: "sidebar-accent",
    defaultPageSize: "A5",
    isInvoiceLike: true,
    bodyEn: "OFFICIAL RECEIPT",
    bodySi: "ලදුපත (OFFICIAL RECEIPT)",
    bodyTa: "பற்றுச்சீட்டு (RECEIPT)",
  },
  {
    id: "biz-voucher",
    titleEn: "Payment Voucher",
    titleSi: "ගෙවීම් වවුචරය",
    titleTa: "கொடுப்பனவு உறுதிச்சீட்டு",
    category: "Business & Billing",
    desc: "Internal petty cash or expense payment voucher.",
    defaultStyle: "framed-formal",
    defaultPageSize: "A5",
    isInvoiceLike: true,
    bodyEn: "PAYMENT VOUCHER",
    bodySi: "ගෙවීම් වවුචරය",
    bodyTa: "கொடுப்பனவுச் சீட்டு",
  },

  // House, Land & Vehicle (2)
  {
    id: "prop-vehicle",
    titleEn: "Vehicle Sale Agreement",
    titleSi: "වාහන විකිණීමේ ගිවිසුම",
    titleTa: "வாகன விற்பனை ஒப்பந்தம்",
    category: "House, Land & Vehicle",
    desc: "Standard buyer/seller vehicle transfer draft.",
    defaultStyle: "framed-formal",
    defaultPageSize: "Legal",
    bodyEn:
      "VEHICLE SALE AGREEMENT\n\nDate: {{date}}\nSeller: {{sender}} (NIC: {{nic}}), {{address}}\nBuyer: {{recipient}}\n\nVehicle & Payment Terms:\n{{details}}\n\nBoth parties agree to complete RMV transfer formalities upon settlement.",
    bodySi:
      "වාහන විකිණීමේ ගිවිසුම\n\nදිනය: {{date}}\nවිකුණුම්කරු: {{sender}} (ජා.හැ.අංකය: {{nic}}), {{address}}\nගැණුම්කරු: {{recipient}}\n\nවාහන හා ගෙවීම් විස්තර:\n{{details}}\n\nමුදල් ගෙවා අවසන් වූ පසු නියමිත පරිදි වාහනය පැවරීමට දෙපාර්ශ්වයම එකඟ වේ.",
    bodyTa:
      "வாகன விற்பனை ஒப்பந்தம்\n\nதிகதி: {{date}}\nவிற்பனையாளர்: {{sender}} (தே.அ.அ: {{nic}})\nவாங்குபவர்: {{recipient}}\n\nவிபரங்கள்:\n{{details}}\n\nமுழுத் தொகையும் செலுத்தப்பட்ட பின்னர் வாகனப் பெயர் மாற்றத்தை நிறைவு செய்ய இருதரப்பினரும் சம்மதிக்கின்றனர்.",
  },
  {
    id: "prop-rent",
    titleEn: "House Rental Agreement",
    titleSi: "නිවාස කුලී ගිවිසුම",
    titleTa: "வீட்டு வாடகை ஒப்பந்தம்",
    category: "House, Land & Vehicle",
    desc: "Residential lease & key money terms draft.",
    defaultStyle: "framed-formal",
    defaultPageSize: "Legal",
    bodyEn:
      "HOUSE RENTAL AGREEMENT\n\nDate: {{date}}\nLandlord: {{sender}} (NIC: {{nic}})\nTenant: {{recipient}}\nProperty: {{address}}\n\nTerms & Conditions:\n{{details}}",
    bodySi:
      "නිවාස කුලී ගිවිසුම\n\nදිනය: {{date}}\nහිමිකරු: {{sender}} (ජා.හැ.අංකය: {{nic}})\nකුලීකරු: {{recipient}}\nදේපළ ලිපිනය: {{address}}\n\nකොන්දේසි:\n{{details}}",
    bodyTa:
      "வீட்டு வாடகை ஒப்பந்தம்\n\nதிகதி: {{date}}\nஉரிமையாளர்: {{sender}} (தே.அ.அ: {{nic}})\nகுத்தகைதாரர்: {{recipient}}\nமுகவரி: {{address}}\n\nநிபந்தனைகள்:\n{{details}}",
  },

  // Medical, Bank & Police (4)
  {
    id: "bank-request",
    titleEn: "Bank Manager Request",
    titleSi: "බැංකු කළමනාකරු වෙත ලිපිය",
    titleTa: "வங்கி முகாமையாளருக்கான கடிதம்",
    category: "Medical, Bank & Police",
    desc: "Request bank statement, card reissue, loan letter, or KYC update.",
    defaultStyle: "sidebar-accent",
    bodyEn:
      "The Branch Manager,\n{{recipient}},\n{{recipientAddress}}.\n\nDear Sir / Madam,\n\nSubject: {{subject}}\n\nI maintain an account with your branch (NIC: {{nic}}) and kindly request your assistance regarding {{details}}.\n\nYours faithfully,\n\n{{sender}}\nTel: {{phone}}",
    bodySi:
      "ශාඛා කළමනාකාරතුමා,\n{{recipient}},\n{{recipientAddress}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: {{subject}}\n\nඔබ ශාඛාවේ ගිණුම් හිමියෙකු වන මා (ජා.හැ.අංකය: {{nic}}), {{details}} සම්බන්ධයෙන් ඔබතුමාගේ කාරුණික සහයෝගය ඉල්ලා සිටිමි.\n\nමෙයට විශ්වාසී,\n\n{{sender}}\nදු.ක: {{phone}}",
    bodyTa:
      "கிளை முகாமையாளர்,\n{{recipient}},\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nபொருள்: {{subject}}\n\nஉங்கள் கிளையில் கணக்கு வைத்துள்ள நான் (தே.அ.அ: {{nic}}), {{details}} தொடர்பாக தங்களின் உதவியை அன்புடன் கேட்டுக்கொள்கிறேன்.\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}\nதொ.பே: {{phone}}",
  },
  {
    id: "police-loss",
    titleEn: "Police Lost Item Report",
    titleSi: "පොලිස් නැතිවූ දේ පැමිණිල්ල",
    titleTa: "காவல்துறை இழந்த பொருள் முறைப்பாடு",
    category: "Medical, Bank & Police",
    desc: "Written cover statement for lost NIC, passport, or license.",
    defaultStyle: "government-lk",
    bodyEn:
      "The Officer-in-Charge,\n{{recipient}} Police Station.\n\nSubject: Report of Lost Document / Item — {{subject}}\n\nI, {{sender}} of {{address}} (NIC: {{nic}}, Tel: {{phone}}), respectfully report that {{details}}. I kindly request a certified copy of this complaint for official replacement purposes.\n\nYours faithfully,\n\n{{sender}}",
    bodySi:
      "ස්ථානාධිපතිතුමා,\n{{recipient}} පොලිස් ස්ථානය.\n\nවිෂය: නැතිවූ ලේඛනය / භාණ්ඩය පිළිබඳ පැමිණිල්ල — {{subject}}\n\n{{address}} ලිපිනයේ පදිංචි {{sender}} (ජා.හැ.අංකය: {{nic}}, දු.ක: {{phone}}) වන මම, {{details}} බව ගෞරවයෙන් දන්වා සිටිමි. නව පිටපතක් ලබා ගැනීම සඳහා පැමිණිලි පිටපතක් ලබා දෙන මෙන් ඉල්ලා සිටිමි.\n\nමෙයට,\n{{sender}}",
    bodyTa:
      "பொலிஸ் நிலையப் பொறுப்பதிகாரி,\n{{recipient}} பொலிஸ் நிலையம்.\n\nபொருள்: இழந்த ஆவணம் / பொருள் குறித்த முறைப்பாடு — {{subject}}\n\n{{address}} முகவரியில் வசிக்கும் {{sender}} (தே.அ.அ: {{nic}}) ஆகிய நான், {{details}} என்பதைத் தெரிவித்துக் கொள்கிறேன்.\n\nதங்கள் உண்மையுள்ள,\n{{sender}}",
  },
  {
    id: "med-record",
    titleEn: "Medical Record Request",
    titleSi: "වෛද්‍ය වාර්තා ඉල්ලීම",
    titleTa: "மருத்துவ அறிக்கை கோரிக்கை",
    category: "Medical, Bank & Police",
    desc: "Request clinic or hospital medical report copies.",
    defaultStyle: "classic-official",
    bodyEn:
      "Medical Officer In-Charge,\n{{recipient}}.\n\nSubject: Request for Medical Record Copy\n\nPatient: {{sender}} (NIC: {{nic}})\nDetails: {{details}}",
    bodySi:
      "වෛද්‍ය අධිකාරිතුමා,\n{{recipient}}.\n\nවිෂය: වෛද්‍ය වාර්තා පිටපතක් ඉල්ලීම\n\nරෝගියා: {{sender}} (ජා.හැ.අංකය: {{nic}})\nවිස්තර: {{details}}",
    bodyTa:
      "மருத்துவ அதிகாரி,\n{{recipient}}.\n\nபொருள்: மருத்துவ அறிக்கை நகல் கோரிக்கை\n\nநோயாளி: {{sender}} (தே.அ.அ: {{nic}})\nவிபரம்: {{details}}",
  },
  {
    id: "med-insurance",
    titleEn: "Insurance Claim Letter",
    titleSi: "රක්ෂණ වන්දි ඉල්ලීම",
    titleTa: "காப்புறுதி இழப்பீடு கோரிக்கை",
    category: "Medical, Bank & Police",
    desc: "Submit a medical or motor insurance claim notice.",
    defaultStyle: "classic-official",
    bodyEn:
      "Claims Manager,\n{{recipient}}.\n\nSubject: Insurance Claim — {{subject}}\n\nPolicyholder: {{sender}} (NIC: {{nic}})\nClaim Details: {{details}}",
    bodySi:
      "හිමිකම් කළමනාකරු,\n{{recipient}}.\n\nවිෂය: රක්ෂණ වන්දි ඉල්ලීම — {{subject}}\n\nරක්ෂිතයා: {{sender}} (ජා.හැ.අංකය: {{nic}})\nවිස්තර: {{details}}",
    bodyTa:
      "கோரிக்கை முகாமையாளர்,\n{{recipient}}.\n\nபொருள்: காப்புறுதி இழப்பீடு கோரிக்கை — {{subject}}\n\nகாப்புறுதிதாரர்: {{sender}} (தே.அ.அ: {{nic}})\nவிபரம்: {{details}}",
  },
  {
    id: "pub-passport",
    titleEn: "Passport / NIC Cover Note",
    titleSi: "විදේශ ගමන් බලපත්‍ර / හැඳුනුම්පත් සටහන",
    titleTa: "கடவுச்சீட்டு / தே.அ.அ. கடிதம்",
    category: "General & Official Requests",
    desc: "Cover note for Sri Lankan Passport / DRP NIC applications.",
    defaultStyle: "government-lk",
    bodyEn:
      "Department of Immigration & Emigration / DRP,\n{{recipient}}.\n\nSubject: Passport / NIC Application Cover Note — {{subject}}\n\nApplicant: {{sender}} (NIC: {{nic}})\nAddress: {{address}}\nTel: {{phone}}\n\nRemarks: {{details}}\n\nYours faithfully,\n\n{{sender}}",
    bodySi:
      "ආගමන විගමන / පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව,\n{{recipient}}.\n\nවිෂය: විදේශ ගමන් බලපත්‍ර / ජා.හැ.අංක අයදුම්පත් සටහන — {{subject}}\n\nඅයදුම්කරු: {{sender}} (ජා.හැ.අංකය: {{nic}})\nලිපිනය: {{address}}\nදු.ක: {{phone}}\n\nවිස්තර: {{details}}\n\nමෙයට විශ්වාසී,\n\n{{sender}}",
    bodyTa:
      "குடிவரவு குடியகல்வு / ஆட்பதிவுத் திணைக்களம்,\n{{recipient}}.\n\nபொருள்: கடவுச்சீட்டு / தே.அ.அ. விண்ணப்பக் குறிப்பு — {{subject}}\n\nவிண்ணப்பதாரி: {{sender}} (தே.அ.அ: {{nic}})\nமுகவரி: {{address}}\nதொ.பே: {{phone}}\n\nவிபரம்: {{details}}\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}",
  },
  {
    id: "pub-utility",
    titleEn: "CEB / Water Connection Request",
    titleSi: "විදුලි / ජල සැපයුම් ඉල්ලීම",
    titleTa: "மின்சாரம் / நீர் இணைப்பு கோரிக்கை",
    category: "General & Official Requests",
    desc: "Request a new electricity or water service connection.",
    defaultStyle: "classic-official",
    bodyEn:
      "The Area Engineer,\n{{recipient}},\n{{recipientAddress}}.\n\nDear Sir / Madam,\n\nSubject: Request for New Service Connection — {{subject}}\n\nI, {{sender}} (NIC: {{nic}}, Tel: {{phone}}), kindly request a new utility service connection for the premises at {{address}}. {{details}}\n\nYours faithfully,\n\n{{sender}}",
    bodySi:
      "ප්‍රාදේශීය ඉංජිනේරුතුමා,\n{{recipient}},\n{{recipientAddress}}.\n\nගරු මහත්මයාණනි / මහත්මියනි,\n\nවිෂය: නව සේවා සැපයුමක් ඉල්ලීම — {{subject}}\n\n{{address}} ස්ථානය සඳහා නව විදුලි/ජල සැපයුමක් ලබා දෙන මෙන් {{sender}} (ජා.හැ.අංකය: {{nic}}, දු.ක: {{phone}}) වන මම කාරුණිකව ඉල්ලා සිටිමි. {{details}}\n\nමෙයට විශ්වාසී,\n\n{{sender}}",
    bodyTa:
      "பிராந்திய பொறியாளர்,\n{{recipient}},\n{{recipientAddress}}.\n\nமதிப்பிற்குரிய ஐயா / அம்மா,\n\nபொருள்: புதிய சேவை இணைப்பு கோரிக்கை — {{subject}}\n\n{{address}} என்ற இடத்திற்கு புதிய மின்சார/நீர் இணைப்பு வழங்குமாறு {{sender}} (தே.அ.அ: {{nic}}, தொ.பே: {{phone}}) ஆகிய நான் பணிவுடன் கேட்டுக்கொள்கிறேன். {{details}}\n\nதங்கள் உண்மையுள்ள,\n\n{{sender}}",
  },
];
