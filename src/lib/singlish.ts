// Phonetic Singlish-to-Sinhala transliteration engine & Tamil/Sinhala quick-key helpers

const VOWELS: Record<string, { standalone: string; sign: string }> = {
  a: { standalone: "අ", sign: "" },
  aa: { standalone: "ආ", sign: "ා" },
  A: { standalone: "ඇ", sign: "ැ" },
  ae: { standalone: "ඇ", sign: "ැ" },
  aae: { standalone: "ඈ", sign: "ෑ" },
  AA: { standalone: "ඈ", sign: "ෑ" },
  i: { standalone: "ඉ", sign: "ි" },
  ii: { standalone: "ඊ", sign: "ී" },
  ee: { standalone: "ඊ", sign: "ී" },
  u: { standalone: "උ", sign: "ු" },
  uu: { standalone: "ඌ", sign: "ූ" },
  oo: { standalone: "ඌ", sign: "ූ" },
  e: { standalone: "එ", sign: "ෙ" },
  E: { standalone: "ඒ", sign: "ේ" },
  ea: { standalone: "ඒ", sign: "ේ" },
  ei: { standalone: "ඓ", sign: "ෛ" },
  ai: { standalone: "ඓ", sign: "ෛ" },
  o: { standalone: "ඔ", sign: "ො" },
  O: { standalone: "ඕ", sign: "ෝ" },
  oe: { standalone: "ඕ", sign: "ෝ" },
  au: { standalone: "ඖ", sign: "ෞ" },
  ou: { standalone: "ඖ", sign: "ෞ" },
  ri: { standalone: "ඍ", sign: "ෘ" },
};

const CONSONANTS: Record<string, string> = {
  nndh: "ඳ",
  nnd: "ඬ",
  nng: "ඟ",
  mmb: "ඹ",
  ksh: "ක්ෂ",
  kh: "ඛ",
  gh: "ඝ",
  ch: "ච",
  Ch: "ඡ",
  jh: "ඣ",
  gn: "ඤ",
  th: "ත",
  Th: "ථ",
  dh: "ද",
  Dh: "ධ",
  ph: "ඵ",
  bh: "භ",
  sh: "ශ",
  Sh: "ෂ",
  ng: "ං",
  nd: "ඳ",
  mb: "ඹ",
  k: "ක",
  g: "ග",
  c: "ච",
  j: "ජ",
  T: "ට",
  D: "ඩ",
  N: "ණ",
  t: "ට",
  d: "ඩ",
  n: "න",
  p: "ප",
  b: "බ",
  m: "ම",
  y: "ය",
  r: "ර",
  l: "ල",
  L: "ළ",
  v: "ව",
  w: "ව",
  s: "ස",
  h: "හ",
  f: "ෆ",
  x: "ක්ස්",
  q: "ක",
  z: "ස",
};

const CONSONANT_KEYS = Object.keys(CONSONANTS).sort((a, b) => b.length - a.length);
const VOWEL_KEYS = Object.keys(VOWELS).sort((a, b) => b.length - a.length);

// Common Sri Lankan school/name word shortcuts for super accurate conversion
const WORD_HINTS: Record<string, string> = {
  sinhala: "සිංහල",
  ganithaya: "ගණිතය",
  vidyawa: "විද්‍යාව",
  ithihasaya: "ඉතිහාසය",
  buddhagama: "බුද්ධාගම",
  ingrisi: "ඉංග්‍රීසි",
  demala: "දෙමළ",
  pasala: "පාසල",
  vidyalaya: "විද්‍යාලය",
  maha: "මහා",
  balika: "බාලිකා",
  shreniya: "ශ්‍රේණිය",
  vishaya: "විෂය",
  nama: "නම",
  potha: "පොත",
  abhyasa: "අභ්‍යාස",
  geethaya: "ගීතය",
  chithra: "චිත්‍ර",
  sangeethaya: "සංගීතය",
  natum: "නැටුම්",
  parisaraya: "පරිසරය",
  saukhya: "සෞඛ්‍ය",
  krida: "ක්‍රීඩා",
  purawasi: "පුරවැසි",
  bhugola: "භූගෝල",
  sri: "ශ්‍රී",
  lanka: "ලංකා",
};

export function singlishToSinhala(input: string): string {
  if (!input) return "";
  // Preserve tokens and translate word-by-word
  return input.replace(/[A-Za-z]+/g, (word) => {
    const lower = word.toLowerCase();
    if (WORD_HINTS[lower]) return WORD_HINTS[lower];

    let out = "";
    let i = 0;

    while (i < word.length) {
      // Special cluster: rakaransha (Cr -> ක්‍ර) or yansaya (Cy -> ක්‍ය)
      let matchedConsonant: string | null = null;
      for (const ck of CONSONANT_KEYS) {
        if (word.startsWith(ck, i)) {
          matchedConsonant = ck;
          break;
        }
      }

      if (matchedConsonant) {
        const baseChar = CONSONANTS[matchedConsonant];
        i += matchedConsonant.length;

        // Check for anusvara 'n' before consonant or end? Keep simple unless 'ng' already matched
        // Check for rakaransha / yansaya
        let med = "";
        if (i < word.length && word[i] === "r" && matchedConsonant !== "r") {
          med = "\u0DCA\u200Dර";
          i += 1;
        } else if (i < word.length && word[i] === "y" && matchedConsonant !== "y") {
          med = "\u0DCA\u200Dය";
          i += 1;
        }

        // Check following vowel
        let matchedVowel: string | null = null;
        for (const vk of VOWEL_KEYS) {
          if (word.startsWith(vk, i)) {
            matchedVowel = vk;
            break;
          }
        }

        if (matchedVowel) {
          i += matchedVowel.length;
          const v = VOWELS[matchedVowel];
          // Special: 'ng' is already ං
          if (matchedConsonant === "ng") {
            out += baseChar + v.standalone;
          } else {
            out += baseChar + med + v.sign;
          }
        } else {
          if (matchedConsonant === "ng") {
            out += baseChar;
          } else {
            out += baseChar + med + "්";
          }
        }
        continue;
      }

      // Standalone vowel
      let matchedVowel: string | null = null;
      for (const vk of VOWEL_KEYS) {
        if (word.startsWith(vk, i)) {
          matchedVowel = vk;
          break;
        }
      }

      if (matchedVowel) {
        out += VOWELS[matchedVowel].standalone;
        i += matchedVowel.length;
        continue;
      }

      out += word[i];
      i += 1;
    }

    return out;
  });
}

export const SINHALA_QUICK_KEYS = [
  "අ", "ආ", "ඇ", "ඈ", "ඉ", "ඊ", "උ", "ඌ", "එ", "ඒ", "ඔ", "ඕ",
  "ක", "ග", "ච", "ජ", "ට", "ඩ", "ණ", "ත", "ද", "න", "ප", "බ", "ම", "ය", "ර", "ල", "ව", "ශ", "ෂ", "ස", "හ", "ළ", "ෆ",
  "ං", "්", "ා", "ැ", "ෑ", "ි", "ී", "ු", "ූ", "ෙ", "ේ", "ො", "ෝ", "්‍ර", "්‍ය",
];

export const TAMIL_QUICK_KEYS = [
  "அ", "ஆ", "இ", "ஈ", "உ", "ஊ", "எ", "ஏ", "ஐ", "ஒ", "ஓ", "ஔ",
  "க", "ங", "ச", "ஞ", "ட", "ண", "த", "ந", "ப", "ம", "ய", "ர", "ல", "வ", "ழ", "ள", "ற", "ன", "ஸ", "ஷ", "ஜ", "ஹ",
  "்", "ா", "ி", "ீ", "ு", "ூ", "ெ", "ே", "ை", "ொ", "ோ", "ௌ",
];

export const ENGLISH_FONTS = [
  "Fredoka",
  "Baloo 2",
  "Comic Sans MS",
  "Poppins",
  "Inter",
  "Lato",
  "DM Sans",
  "Nunito",
  "Quicksand",
  "Playfair Display",
  "Lora",
  "Georgia",
  "Cambria",
  "Montserrat",
  "Roboto",
  "Trebuchet MS",
];

export const SINHALA_FONTS = [
  "Noto Sans Sinhala",
  "Gemunu Libre",
  "Yaldevi",
  "Noto Serif Sinhala",
  "Abhaya Libre",
  "Seela",
  "Viriya",
  "Maname",
  "AdBhashitha",
  "Saddha",
  "Nirmala UI",
  "Iskoola Pota",
];
