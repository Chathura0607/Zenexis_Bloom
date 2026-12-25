export type SubjectCategory =
  | "Grades 1-5"
  | "Grades 6-11"
  | "New curriculum 2027"
  | "O/L Basket 1"
  | "O/L Basket 2"
  | "O/L Basket 3"
  | "Grades 12-13 / A/L"
  | "Additional books";

export interface CurriculumSubject {
  id: string;
  en: string;
  si: string;
  ta: string;
  category: SubjectCategory;
  color: string;
  badgeEmoji: string;
}

export const SUBJECT_CATALOG: CurriculumSubject[] = [
  // Grades 1-5
  { id: "buddhism", en: "Buddhism", si: "බුද්ධ ධර්මය", ta: "பௌத்த சமயம்", category: "Grades 1-5", color: "#d97706", badgeEmoji: "☸️" },
  { id: "sinhala", en: "Sinhala", si: "සිංහල", ta: "சிங்களம்", category: "Grades 1-5", color: "#0d9488", badgeEmoji: "📖" },
  { id: "mathematics", en: "Mathematics", si: "ගණිතය", ta: "கணிதம்", category: "Grades 1-5", color: "#2563eb", badgeEmoji: "📐" },
  { id: "english", en: "English", si: "ඉංග්‍රීසි", ta: "ஆங்கிலம்", category: "Grades 1-5", color: "#7c3aed", badgeEmoji: "🔤" },
  { id: "environment", en: "Environment", si: "පරිසරය", ta: "சுற்றாடல்", category: "Grades 1-5", color: "#16a34a", badgeEmoji: "🌿" },
  { id: "tamil-second", en: "Tamil", si: "දෙමළ", ta: "தமிழ்", category: "Grades 1-5", color: "#db2777", badgeEmoji: "✍️" },
  { id: "christianity", en: "Christianity", si: "ක්‍රිස්තියානි ධර්මය", ta: "கிறிஸ்தவம்", category: "Grades 1-5", color: "#4f46e5", badgeEmoji: "✝️" },
  { id: "islam", en: "Islam", si: "ඉස්ලාම් ධර්මය", ta: "இஸ்லாம்", category: "Grades 1-5", color: "#059669", badgeEmoji: "☪️" },
  { id: "hinduism", en: "Hinduism", si: "හින්දු ධර්මය", ta: "இந்து சமயம்", category: "Grades 1-5", color: "#ea580c", badgeEmoji: "🕉️" },

  // Grades 6-11
  { id: "science", en: "Science", si: "විද්‍යාව", ta: "விஞ்ஞானம்", category: "Grades 6-11", color: "#0284c7", badgeEmoji: "🔬" },
  { id: "history", en: "History", si: "ඉතිහාසය", ta: "வரலாறு", category: "Grades 6-11", color: "#b45309", badgeEmoji: "🏛️" },
  { id: "geography", en: "Geography", si: "භූගෝල විද්‍යාව", ta: "புவியியல்", category: "Grades 6-11", color: "#15803d", badgeEmoji: "🌍" },
  { id: "civic", en: "Civic Education", si: "පුරවැසි අධ්‍යාපනය", ta: "குடியியல் கல்வி", category: "Grades 6-11", color: "#0369a1", badgeEmoji: "⚖️" },
  { id: "health", en: "Health & Physical Ed.", si: "සෞඛ්‍ය හා ශාරීරික අධ්‍යාපනය", ta: "சுகாதாரமும் உடற்கல்வியும்", category: "Grades 6-11", color: "#dc2626", badgeEmoji: "⚽" },
  { id: "pts", en: "Practical & Tech Skills", si: "ප්‍රායෝගික හා තාක්ෂණික කුසලතා", ta: "செய்முறை தொழில்நுட்பத் திறன்", category: "Grades 6-11", color: "#475569", badgeEmoji: "🛠️" },
  { id: "ict", en: "ICT", si: "තොරතුරු හා සන්නිවේදන තාක්ෂණය", ta: "தகவல் தொடர்பாடல் தொழில்நுட்பம்", category: "Grades 6-11", color: "#1d4ed8", badgeEmoji: "💻" },

  // New Curriculum 2027
  { id: "stem-2027", en: "Integrated STEM", si: "ඒකාබද්ධ STEM", ta: "ஒருங்கிணைந்த STEM", category: "New curriculum 2027", color: "#0f766e", badgeEmoji: "🤖" },
  { id: "digital-lit-2027", en: "Digital Literacy", si: "ඩිජිටල් සාක්ෂරතාව", ta: "டிஜிட்டல் எழுத்தறிவு", category: "New curriculum 2027", color: "#4338ca", badgeEmoji: "🖥️" },
  { id: "life-skills-2027", en: "Life Competencies", si: "ජීවන නිපුණතා", ta: "வாழ்க்கைத் திறன்கள்", category: "New curriculum 2027", color: "#16a34a", badgeEmoji: "🌱" },

  // O/L Basket 1
  { id: "commerce", en: "Business & Accounting", si: "ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය", ta: "வணிகமும் கணக்கீடும்", category: "O/L Basket 1", color: "#047857", badgeEmoji: "📊" },
  { id: "entrepreneurship", en: "Entrepreneurship Studies", si: "ව්‍යවසායකත්ව අධ්‍යයනය", ta: "தொழில்முனைவோர் கல்வி", category: "O/L Basket 1", color: "#b91c1c", badgeEmoji: "💼" },
  { id: "second-sinhala", en: "Second Language (Sinhala)", si: "දෙවන බස (සිංහල)", ta: "இரண்டாம் மொழி (சிங்களம்)", category: "O/L Basket 1", color: "#0d9488", badgeEmoji: "🗣️" },
  { id: "second-tamil", en: "Second Language (Tamil)", si: "දෙවන බස (දෙමළ)", ta: "இரண்டாம் மொழி (தமிழ்)", category: "O/L Basket 1", color: "#be185d", badgeEmoji: "🗣️" },

  // O/L Basket 2
  { id: "art", en: "Art", si: "චිත්‍ර කලාව", ta: "சித்திரக் கலை", category: "O/L Basket 2", color: "#e11d48", badgeEmoji: "🎨" },
  { id: "music", en: "Oriental Music", si: "පෙරදිග සංගීතය", ta: "கீழைத்தேய சங்கீதம்", category: "O/L Basket 2", color: "#9333ea", badgeEmoji: "🎵" },
  { id: "western-music", en: "Western Music", si: "බටහිර සංගීතය", ta: "மேலைத்தேய சங்கீதம்", category: "O/L Basket 2", color: "#6d28d9", badgeEmoji: "🎹" },
  { id: "dancing", en: "Dancing", si: "නැටුම්", ta: "நடனம்", category: "O/L Basket 2", color: "#c026d3", badgeEmoji: "💃" },
  { id: "drama", en: "Drama & Theatre", si: "නාට්‍ය හා රංග කලාව", ta: "நாடகமும் அரங்கியலும்", category: "O/L Basket 2", color: "#be123c", badgeEmoji: "🎭" },
  { id: "sinhala-lit", en: "Sinhala Literature", si: "සිංහල සාහිත්‍ය රසාස්වාදය", ta: "சிங்கள இலக்கியம்", category: "O/L Basket 2", color: "#0f766e", badgeEmoji: "📜" },
  { id: "english-lit", en: "English Literature", si: "ඉංග්‍රීසි සාහිත්‍යය", ta: "ஆங்கில இலக்கியம்", category: "O/L Basket 2", color: "#4338ca", badgeEmoji: "📚" },

  // O/L Basket 3
  { id: "agri", en: "Agriculture & Food Tech", si: "කෘෂි හා ආහාර තාක්ෂණය", ta: "விவசாயமும் உணவுத் தொழில்நுட்பமும்", category: "O/L Basket 3", color: "#15803d", badgeEmoji: "🌾" },
  { id: "home-eco", en: "Home Economics", si: "ගෘහ ආර්ථික විද්‍යාව", ta: "மனையியல்", category: "O/L Basket 3", color: "#db2777", badgeEmoji: "🏠" },
  { id: "media", en: "Communication & Media", si: "සන්නිවේදනය හා මාධ්‍ය අධ්‍යයනය", ta: "தொடர்பாடலும் ஊடகக் கல்வியும்", category: "O/L Basket 3", color: "#0284c7", badgeEmoji: "🎙️" },
  { id: "design-tech", en: "Design & Mechanical Tech", si: "නිර්මාණකරණය හා තාක්ෂණවේදය", ta: "வடிவமைப்பும் தொழில்நுட்பமும்", category: "O/L Basket 3", color: "#334155", badgeEmoji: "⚙️" },

  // Grades 12-13 / A/L
  { id: "combined-maths", en: "Combined Mathematics", si: "සංයුක්ත ගණිතය", ta: "இணைந்த கணிதம்", category: "Grades 12-13 / A/L", color: "#1d4ed8", badgeEmoji: "∫" },
  { id: "physics", en: "Physics", si: "භෞතික විද්‍යාව", ta: "பௌதிகவியல்", category: "Grades 12-13 / A/L", color: "#0369a1", badgeEmoji: "⚛️" },
  { id: "chemistry", en: "Chemistry", si: "රසායන විද්‍යාව", ta: "இரசாயனவியல்", category: "Grades 12-13 / A/L", color: "#7c3aed", badgeEmoji: "🧪" },
  { id: "biology", en: "Biology", si: "ජීව විද්‍යාව", ta: "உயிரியல்", category: "Grades 12-13 / A/L", color: "#16a34a", badgeEmoji: "🧬" },
  { id: "accounting", en: "Accounting", si: "ගිණුම්කරණය", ta: "கணக்கீடு", category: "Grades 12-13 / A/L", color: "#047857", badgeEmoji: "🧾" },
  { id: "business-studies", en: "Business Studies", si: "ව්‍යාපාර අධ්‍යයනය", ta: "வணிகக் கல்வி", category: "Grades 12-13 / A/L", color: "#0f766e", badgeEmoji: "📈" },
  { id: "economics", en: "Economics", si: "ආර්ථික විද්‍යාව", ta: "பொருளியல்", category: "Grades 12-13 / A/L", color: "#b45309", badgeEmoji: "💰" },
  { id: "political-science", en: "Political Science", si: "දේශපාලන විද්‍යාව", ta: "அரசியல் விஞ்ஞானம்", category: "Grades 12-13 / A/L", color: "#991b1b", badgeEmoji: "🏛️" },
  { id: "logic", en: "Logic & Scientific Method", si: "තර්ක ශාස්ත්‍රය", ta: "அளவையியலும் விஞ்ஞான முறையும்", category: "Grades 12-13 / A/L", color: "#6d28d9", badgeEmoji: "🧠" },
  { id: "sft", en: "Science for Technology", si: "තාක්ෂණවේදය සඳහා විද්‍යාව", ta: "தொழில்நுட்பத்திற்கான விஞ்ஞானம்", category: "Grades 12-13 / A/L", color: "#0284c7", badgeEmoji: "🔭" },
  { id: "et", en: "Engineering Technology", si: "ඉංජිනේරු තාක්ෂණවේදය", ta: "பொறியியல் தொழில்நுட்பவியல்", category: "Grades 12-13 / A/L", color: "#475569", badgeEmoji: "🏗️" },
  { id: "bst", en: "Bio Systems Technology", si: "ජෛව පද්ධති තාක්ෂණවේදය", ta: "உயிர் முறைமைகள் தொழில்நுட்பம்", category: "Grades 12-13 / A/L", color: "#15803d", badgeEmoji: "🌿" },

  // Additional books
  { id: "homework-book", en: "Homework Book", si: "ගෙදර වැඩ පොත", ta: "வீட்டுப்பாடப் புத்தகம்", category: "Additional books", color: "#2563eb", badgeEmoji: "📝" },
  { id: "essay-book", en: "Essay & Writing Book", si: "රචනා පොත", ta: "கட்டுரைப் புத்தகம்", category: "Additional books", color: "#7c3aed", badgeEmoji: "✒️" },
  { id: "dictation-book", en: "Dictation Book", si: "අක්ෂර වින්‍යාස පොත", ta: "சொல்வதெழுதுதல் புத்தகம்", category: "Additional books", color: "#0d9488", badgeEmoji: "📖" },
  { id: "copy-book", en: "Handwriting / Copy Book", si: "පිටපත් පොත", ta: "கையெழுத்துப் புத்தகம்", category: "Additional books", color: "#db2777", badgeEmoji: "✏️" },
  { id: "rough-book", en: "Rough Note Book", si: "සටහන් පොත", ta: "குறிப்புப் புத்தகம்", category: "Additional books", color: "#64748b", badgeEmoji: "📒" },
  { id: "graph-book", en: "Graph & Geometry Book", si: "ප්‍රස්තාර පොත", ta: "வரைபுப் புத்தகம்", category: "Additional books", color: "#0284c7", badgeEmoji: "📏" },
  { id: "practical-book", en: "Practical Record Book", si: "ප්‍රායෝගික පොත", ta: "செய்முறைப் புத்தகம்", category: "Additional books", color: "#059669", badgeEmoji: "🔬" },
  { id: "past-paper-file", en: "Past Paper File", si: "ප්‍රශ්න පත්‍ර ගොනුව", ta: "வினாத்தாள் கோப்பு", category: "Additional books", color: "#b45309", badgeEmoji: "📁" },
];

export const GRADES_LIST = [
  "Nursery / Pre-School",
  "Grade 01",
  "Grade 02",
  "Grade 03",
  "Grade 04",
  "Grade 05",
  "Grade 06",
  "Grade 07",
  "Grade 08",
  "Grade 09",
  "Grade 10",
  "Grade 11",
  "Grade 12",
  "Grade 13",
];
