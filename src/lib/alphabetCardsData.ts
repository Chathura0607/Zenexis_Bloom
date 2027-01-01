export type AlphaCardLang = "si" | "en" | "ta";

export type AlphaCardTemplateId =
  | "classic"
  | "colourful"
  | "minimal"
  | "pastel"
  | "bw-colouring"
  | "tracing"
  | "poster";

export interface AlphaCardItem {
  word: string;
  emoji: string;
  imageSrc?: string;
  customSrc?: string;
}

export interface AlphaCardDef {
  letter: string;
  lower?: string;
  phonetic?: string;
  items: AlphaCardItem[];
  extras: AlphaCardItem[];
}

export interface AlphaCardTemplateDef {
  id: AlphaCardTemplateId;
  name: string;
  desc: string;
  bg: string;
  ring: string;
  ringBg: string;
  highlight: string;
  defaultPerPage?: 1 | 2 | 4 | 6 | 8;
}

export const ALPHA_CARD_TEMPLATES: AlphaCardTemplateDef[] = [
  { id: "classic", name: "Classic Preschool Card", desc: "Clean card with crisp green ring & 4 pictures", bg: "#fffdf8", ring: "#15803d", ringBg: "#ffffff", highlight: "#dc2626" },
  { id: "colourful", name: "Colourful Kids Card", desc: "Warm peach badge with bright pastel tiles", bg: "#fff7ed", ring: "#ea580c", ringBg: "#ffedd5", highlight: "#c2410c" },
  { id: "minimal", name: "Minimal White Card", desc: "Ink-saver clean white layout for laser print", bg: "#ffffff", ring: "#0f172a", ringBg: "#f8fafc", highlight: "#1e3a8a" },
  { id: "pastel", name: "Pastel Learning Card", desc: "Soft lavender tint with corner dots", bg: "#f5f3ff", ring: "#7c3aed", ringBg: "#ede9fe", highlight: "#6d28d9" },
  { id: "bw-colouring", name: "B&W Colouring Card", desc: "High-contrast outline cards kids can colour", bg: "#ffffff", ring: "#0f172a", ringBg: "#f8fafc", highlight: "#0f172a" },
  { id: "tracing", name: "Letter Tracing Card", desc: "Traceable guide letter + handwriting strip", bg: "#ffffff", ring: "#2563eb", ringBg: "#eff6ff", highlight: "#1d4ed8" },
  { id: "poster", name: "Classroom Wall Poster", desc: "Full-page A4 giant letter & 4 pictures", bg: "#fffef5", ring: "#0f766e", ringBg: "#ccfbf1", highlight: "#0f766e", defaultPerPage: 1 },
];

export const SINHALA_ALPHA_CARDS: AlphaCardDef[] = [
  { letter: "අ", phonetic: "a", items: [{ word: "අලියා", emoji: "🐘" }, { word: "අඹ", emoji: "🥭" }, { word: "අන්නාසි", emoji: "🍍" }, { word: "අම්මා", emoji: "👩" }], extras: [{ word: "අත්ත", emoji: "🌿" }, { word: "අහස", emoji: "🌤️" }, { word: "අශ්වයා", emoji: "🐴" }, { word: "අගුල", emoji: "🔒" }] },
  { letter: "ආ", phonetic: "aa", items: [{ word: "ආප්ප", emoji: "🥞", imageSrc: "/art/learning/sl-hopper.jpg" }, { word: "ආච්චි", emoji: "👵" }, { word: "ආහාර", emoji: "🍛" }, { word: "ආලෝකය", emoji: "💡" }], extras: [{ word: "ආදරය", emoji: "❤️" }, { word: "ආපනශාලාව", emoji: "🍽️" }] },
  { letter: "ඇ", phonetic: "ae", items: [{ word: "ඇස", emoji: "👁️" }, { word: "ඇඳ", emoji: "🛏️" }, { word: "ඇපල්", emoji: "🍎" }, { word: "ඇතා", emoji: "🐘" }], extras: [{ word: "ඇඳුම්", emoji: "👕" }, { word: "ඇඟිල්ල", emoji: "☝️" }] },
  { letter: "ඈ", phonetic: "aae", items: [{ word: "ඈ", emoji: "👧" }, { word: "ඈත", emoji: "🏔️" }, { word: "ඈයා", emoji: "🦔" }, { word: "ඈනුම", emoji: "🥱" }], extras: [{ word: "ඈඳ", emoji: "🪢" }] },
  { letter: "ඉ", phonetic: "i", items: [{ word: "ඉර", emoji: "☀️" }, { word: "ඉබ්බා", emoji: "🐢" }, { word: "ඉස්සා", emoji: "🦐" }, { word: "ඉටිපන්දම", emoji: "🕯️", imageSrc: "/art/learning/item-candle.svg" }], extras: [{ word: "ඉණිමඟ", emoji: "🪜" }, { word: "ඉස්කෝලය", emoji: "🏫" }] },
  { letter: "ඊ", phonetic: "ee", items: [{ word: "ඊතලය", emoji: "🏹" }, { word: "ඊයේ", emoji: "📅" }, { word: "ඊරි", emoji: "🐖" }, { word: "ඊමේල්", emoji: "📧" }], extras: [] },
  { letter: "උ", phonetic: "u", items: [{ word: "උකුස්සා", emoji: "🦅" }, { word: "උයන", emoji: "🌳" }, { word: "උදැල්ල", emoji: "⛏️" }, { word: "උපන්දිනය", emoji: "🎂" }], extras: [{ word: "උළුවස්ස", emoji: "🚪" }] },
  { letter: "ඌ", phonetic: "uu", items: [{ word: "ඌරා", emoji: "🐖" }, { word: "ඌරුමීයා", emoji: "🐀" }, { word: "ඌරුපැටියා", emoji: "🐷" }, { word: "ඌව", emoji: "⛰️" }], extras: [] },
  { letter: "එ", phonetic: "e", items: [{ word: "එළුවා", emoji: "🐐" }, { word: "එළවළු", emoji: "🥦" }, { word: "එක", emoji: "1️⃣" }, { word: "එළදෙන", emoji: "🐄" }], extras: [{ word: "එරබදු", emoji: "🌺", imageSrc: "/art/learning/item-erabadu.svg" }] },
  { letter: "ඒ", phonetic: "ea", items: [{ word: "ඒකකය", emoji: "📦" }, { word: "ඒප්‍රිල්", emoji: "📆" }, { word: "ඒරියල්", emoji: "📡" }, { word: "ඒසී", emoji: "❄️" }], extras: [] },
  { letter: "ඔ", phonetic: "o", items: [{ word: "ඔරුව", emoji: "🛶" }, { word: "ඔරලෝසුව", emoji: "⏰" }, { word: "ඔටුවා", emoji: "🐪" }, { word: "ඔටුන්න", emoji: "👑" }], extras: [] },
  { letter: "ඕ", phonetic: "oo", items: [{ word: "ඕලු මල", emoji: "🪷" }, { word: "ඕකිඩ්", emoji: "🌸" }, { word: "ඕවල්", emoji: "🥚" }, { word: "ඕගනය", emoji: "🎹" }], extras: [] },
  { letter: "ක", phonetic: "ka", items: [{ word: "කුරුල්ලා", emoji: "🐦" }, { word: "කුඩය", emoji: "☂️" }, { word: "කැස්බෑවා", emoji: "🐢" }, { word: "කෝච්චිය", emoji: "🚂" }], extras: [{ word: "කෙසෙල්", emoji: "🍌" }, { word: "කපුටා", emoji: "🐦" }, { word: "කේක්", emoji: "🎂" }, { word: "කන්ද", emoji: "⛰️" }] },
  { letter: "ග", phonetic: "ga", items: [{ word: "ගස", emoji: "🌳" }, { word: "ගෙය", emoji: "🏠" }, { word: "ගෙම්බා", emoji: "🐸" }, { word: "ගිටාරය", emoji: "🎸" }], extras: [{ word: "ගිනි", emoji: "🔥" }, { word: "ගෝවා", emoji: "🥬" }] },
  { letter: "ච", phonetic: "cha", items: [{ word: "චිත්‍රය", emoji: "🎨" }, { word: "චන්ද්‍රයා", emoji: "🌙" }, { word: "චොකලට්", emoji: "🍫" }, { word: "චීස්", emoji: "🧀" }], extras: [] },
  { letter: "ජ", phonetic: "ja", items: [{ word: "ජලය", emoji: "💧", imageSrc: "/art/learning/sl-drinking-water.jpg" }, { word: "ජනේලය", emoji: "🪟" }, { word: "ජම්බු", emoji: "🍒" }, { word: "ජීප් රථය", emoji: "🚙" }], extras: [] },
  { letter: "ට", phonetic: "ta", items: [{ word: "ට්‍රැක්ටරය", emoji: "🚜" }, { word: "ටෙනිස්", emoji: "🎾" }, { word: "ටයරය", emoji: "⚫" }, { word: "ටෙඩි බෙයා", emoji: "🧸" }], extras: [] },
  { letter: "ඩ", phonetic: "da", items: [{ word: "ඩොල්ෆින්", emoji: "🐬" }, { word: "ඩ්‍රම්", emoji: "🥁" }, { word: "ඩයිනෝසෝර්", emoji: "🦕" }, { word: "ඩෝනට්", emoji: "🍩" }], extras: [] },
  { letter: "ත", phonetic: "tha", items: [{ word: "තරුව", emoji: "⭐" }, { word: "තාරාවා", emoji: "🦆" }, { word: "තැඹිලි", emoji: "🥥" }, { word: "තොප්පිය", emoji: "👒" }], extras: [{ word: "තේ", emoji: "🍃", imageSrc: "/art/learning/sl-tea-leaves.jpg" }, { word: "තක්කාලි", emoji: "🍅" }] },
  { letter: "ද", phonetic: "dha", items: [{ word: "දත", emoji: "🦷" }, { word: "දේදුන්න", emoji: "🌈" }, { word: "දියමන්තිය", emoji: "💎" }, { word: "දොඩම්", emoji: "🍊" }], extras: [{ word: "දෙහි", emoji: "🍋", imageSrc: "/art/learning/sl-lime.jpg" }, { word: "දොර", emoji: "🚪" }] },
  { letter: "න", phonetic: "na", items: [{ word: "නයා", emoji: "🐍" }, { word: "නැව", emoji: "🚢" }, { word: "නහය", emoji: "👃" }, { word: "නෙළුම් මල", emoji: "🪷" }], extras: [] },
  { letter: "ප", phonetic: "pa", items: [{ word: "පොත", emoji: "📘" }, { word: "පෑන", emoji: "🖊️" }, { word: "පූසා", emoji: "🐱" }, { word: "පන්දුව", emoji: "⚽" }], extras: [{ word: "පැන්සල", emoji: "✏️" }, { word: "පාපැදිය", emoji: "🚲" }] },
  { letter: "බ", phonetic: "ba", items: [{ word: "බස් රථය", emoji: "🚌", imageSrc: "/art/school-bus.png" }, { word: "බල්ලා", emoji: "🐶" }, { word: "බෝට්ටුව", emoji: "⛵" }, { word: "බැලූනය", emoji: "🎈" }], extras: [{ word: "බිත්තරය", emoji: "🥚" }, { word: "බතල", emoji: "🍠" }] },
  { letter: "ම", phonetic: "ma", items: [{ word: "මල", emoji: "🌸" }, { word: "මාළුවා", emoji: "🐟" }, { word: "මී මැස්සා", emoji: "🐝" }, { word: "මුවා", emoji: "🦌" }], extras: [{ word: "මිදි", emoji: "🍇" }, { word: "මල්ල", emoji: "👜" }] },
  { letter: "ය", phonetic: "ya", items: [{ word: "යතුර", emoji: "🔑" }, { word: "යානය", emoji: "🚀" }, { word: "යතුරුපැදිය", emoji: "🏍️" }, { word: "යෝගට්", emoji: "🥣" }], extras: [] },
  { letter: "ර", phonetic: "ra", items: [{ word: "රෝස මල", emoji: "🌹", imageSrc: "/art/rose-garden.png" }, { word: "රොකට්ටුව", emoji: "🚀" }, { word: "රථය", emoji: "🚗" }, { word: "රටකජු", emoji: "🥜" }], extras: [{ word: "රබාන", emoji: "🥁", imageSrc: "/art/learning/sl-raban.jpg" }] },
  { letter: "ල", phonetic: "la", items: [{ word: "ලේනා", emoji: "🐿️" }, { word: "ලියුම", emoji: "✉️" }, { word: "ලුණු", emoji: "🧂" }, { word: "ලාම්පුව", emoji: "🪔", imageSrc: "/art/learning/sl-oil-lamp.jpg" }], extras: [] },
  { letter: "ව", phonetic: "wa", items: [{ word: "වඳුරා", emoji: "🐒" }, { word: "වට්ටක්කා", emoji: "🎃" }, { word: "වලාකුළ", emoji: "☁️" }, { word: "වයලීනය", emoji: "🎻" }], extras: [{ word: "වැස්ස", emoji: "🌧️" }] },
  { letter: "ශ", phonetic: "sha", items: [{ word: "ශිෂ්‍යයා", emoji: "🧑‍🎓" }, { word: "ශාකය", emoji: "🪴" }, { word: "ශබ්දය", emoji: "🔊" }, { word: "ශ්‍රී ලංකා", emoji: "🏳️", imageSrc: "/art/learning/sl-flag.jpg" }], extras: [] },
  { letter: "ස", phonetic: "sa", items: [{ word: "සමනලයා", emoji: "🦋" }, { word: "සිංහයා", emoji: "🦁" }, { word: "සඳ", emoji: "🌙" }, { word: "සපත්තුව", emoji: "👟" }], extras: [{ word: "සීනුව", emoji: "🔔" }, { word: "සීබ්‍රා", emoji: "🦓" }] },
  { letter: "හ", phonetic: "ha", items: [{ word: "හාවා", emoji: "🐰", imageSrc: "/art/gingham-bunny.png" }, { word: "හිරු", emoji: "☀️" }, { word: "හදවත", emoji: "❤️" }, { word: "හංසයා", emoji: "🦢" }], extras: [{ word: "හැන්ද", emoji: "🥄" }] },
];

export const ENGLISH_ALPHA_CARDS: AlphaCardDef[] = [
  { letter: "A", lower: "a", items: [{ word: "Apple", emoji: "🍎" }, { word: "Ant", emoji: "🐜" }, { word: "Airplane", emoji: "✈️" }, { word: "Alligator", emoji: "🐊" }], extras: [{ word: "Avocado", emoji: "🥑" }, { word: "Anchor", emoji: "⚓" }] },
  { letter: "B", lower: "b", items: [{ word: "Ball", emoji: "⚽" }, { word: "Banana", emoji: "🍌" }, { word: "Butterfly", emoji: "🦋" }, { word: "Bus", emoji: "🚌", imageSrc: "/art/school-bus.png" }], extras: [{ word: "Book", emoji: "📘" }, { word: "Bird", emoji: "🐦" }] },
  { letter: "C", lower: "c", items: [{ word: "Cat", emoji: "🐱" }, { word: "Car", emoji: "🚗" }, { word: "Cake", emoji: "🎂" }, { word: "Carrot", emoji: "🥕" }], extras: [{ word: "Crown", emoji: "👑" }, { word: "Candle", emoji: "🕯️", imageSrc: "/art/learning/item-candle.svg" }] },
  { letter: "D", lower: "d", items: [{ word: "Dog", emoji: "🐶" }, { word: "Duck", emoji: "🦆" }, { word: "Drum", emoji: "🥁", imageSrc: "/art/learning/sl-raban.jpg" }, { word: "Dolphin", emoji: "🐬" }], extras: [{ word: "Diamond", emoji: "💎" }, { word: "Door", emoji: "🚪" }] },
  { letter: "E", lower: "e", items: [{ word: "Elephant", emoji: "🐘" }, { word: "Egg", emoji: "🥚" }, { word: "Eagle", emoji: "🦅" }, { word: "Earth", emoji: "🌍" }], extras: [{ word: "Eye", emoji: "👁️" }] },
  { letter: "F", lower: "f", items: [{ word: "Fish", emoji: "🐟" }, { word: "Flower", emoji: "🌸" }, { word: "Frog", emoji: "🐸" }, { word: "Flag", emoji: "🏳️", imageSrc: "/art/learning/sl-flag.jpg" }], extras: [{ word: "Fox", emoji: "🦊" }, { word: "Fire", emoji: "🔥" }] },
  { letter: "G", lower: "g", items: [{ word: "Grapes", emoji: "🍇" }, { word: "Giraffe", emoji: "🦒" }, { word: "Gift", emoji: "🎁" }, { word: "Guitar", emoji: "🎸" }], extras: [{ word: "Goat", emoji: "🐐" }] },
  { letter: "H", lower: "h", items: [{ word: "House", emoji: "🏠" }, { word: "Horse", emoji: "🐴" }, { word: "Hat", emoji: "👒" }, { word: "Hopper", emoji: "🥞", imageSrc: "/art/learning/sl-hopper.jpg" }], extras: [{ word: "Heart", emoji: "❤️" }, { word: "Honeybee", emoji: "🐝" }] },
  { letter: "I", lower: "i", items: [{ word: "Ice cream", emoji: "🍦" }, { word: "Island", emoji: "🏝️" }, { word: "Idli", emoji: "🥟", imageSrc: "/art/learning/sl-idli.jpg" }, { word: "Ice", emoji: "🧊" }], extras: [{ word: "Insect", emoji: "🐞" }] },
  { letter: "J", lower: "j", items: [{ word: "Juice", emoji: "🧃" }, { word: "Jellyfish", emoji: "🪼" }, { word: "Jeep", emoji: "🚙" }, { word: "Jacket", emoji: "🧥" }], extras: [] },
  { letter: "K", lower: "k", items: [{ word: "Kite", emoji: "🪁" }, { word: "Key", emoji: "🔑" }, { word: "Kangaroo", emoji: "🦘" }, { word: "King", emoji: "🤴" }], extras: [{ word: "Koala", emoji: "🐨" }] },
  { letter: "L", lower: "l", items: [{ word: "Lion", emoji: "🦁" }, { word: "Lime", emoji: "🍋", imageSrc: "/art/learning/sl-lime.jpg" }, { word: "Lamp", emoji: "🪔", imageSrc: "/art/learning/sl-oil-lamp.jpg" }, { word: "Lock", emoji: "🔒" }], extras: [{ word: "Leaf", emoji: "🍃" }, { word: "Ladybug", emoji: "🐞" }] },
  { letter: "M", lower: "m", items: [{ word: "Mango", emoji: "🥭" }, { word: "Monkey", emoji: "🐒" }, { word: "Moon", emoji: "🌙" }, { word: "Mushroom", emoji: "🍄" }], extras: [{ word: "Milk", emoji: "🥛" }] },
  { letter: "N", lower: "n", items: [{ word: "Nest", emoji: "🪹" }, { word: "Notebook", emoji: "📓" }, { word: "Nut", emoji: "🥜" }, { word: "Night", emoji: "🌃" }], extras: [] },
  { letter: "O", lower: "o", items: [{ word: "Orange", emoji: "🍊" }, { word: "Owl", emoji: "🦉" }, { word: "Octopus", emoji: "🐙" }, { word: "Onion", emoji: "🧅" }], extras: [] },
  { letter: "P", lower: "p", items: [{ word: "Penguin", emoji: "🐧", imageSrc: "/art/penguin-pals.png" }, { word: "Pineapple", emoji: "🍍" }, { word: "Pencil", emoji: "✏️" }, { word: "Panda", emoji: "🐼" }], extras: [{ word: "Parrot", emoji: "🦜" }] },
  { letter: "Q", lower: "q", items: [{ word: "Queen", emoji: "👸" }, { word: "Question", emoji: "❓" }, { word: "Quail", emoji: "🐦" }, { word: "Quiet", emoji: "🤫" }], extras: [] },
  { letter: "R", lower: "r", items: [{ word: "Rabbit", emoji: "🐰", imageSrc: "/art/gingham-bunny.png" }, { word: "Rainbow", emoji: "🌈" }, { word: "Rocket", emoji: "🚀" }, { word: "Rose", emoji: "🌹", imageSrc: "/art/rose-garden.png" }], extras: [{ word: "Robot", emoji: "🤖" }] },
  { letter: "S", lower: "s", items: [{ word: "Sun", emoji: "☀️" }, { word: "Star", emoji: "⭐" }, { word: "Ship", emoji: "🚢" }, { word: "Spear", emoji: "🏹", imageSrc: "/art/learning/item-spear.svg" }], extras: [{ word: "Strawberry", emoji: "🍓" }, { word: "Snake", emoji: "🐍" }] },
  { letter: "T", lower: "t", items: [{ word: "Tree", emoji: "🌳" }, { word: "Tiger", emoji: "🐯", imageSrc: "/art/tiger-trail.png" }, { word: "Train", emoji: "🚂" }, { word: "Tea Leaf", emoji: "🍃", imageSrc: "/art/learning/sl-tea-leaves.jpg" }], extras: [{ word: "Turtle", emoji: "🐢" }, { word: "Tomato", emoji: "🍅" }] },
  { letter: "U", lower: "u", items: [{ word: "Umbrella", emoji: "☂️" }, { word: "Unicorn", emoji: "🦄", imageSrc: "/art/rainbow-unicorn.png" }, { word: "Up", emoji: "⬆️" }, { word: "Utensils", emoji: "🍴" }], extras: [] },
  { letter: "V", lower: "v", items: [{ word: "Van", emoji: "🚐" }, { word: "Violin", emoji: "🎻" }, { word: "Volcano", emoji: "🌋" }, { word: "Vegetables", emoji: "🥦" }], extras: [] },
  { letter: "W", lower: "w", items: [{ word: "Well", emoji: "💧", imageSrc: "/art/learning/sl-well.jpg" }, { word: "Waterfall", emoji: "🌊", imageSrc: "/art/learning/sl-waterfall.jpg" }, { word: "Watermelon", emoji: "🍉" }, { word: "Watch", emoji: "⌚" }], extras: [{ word: "Whale", emoji: "🐋" }] },
  { letter: "X", lower: "x", items: [{ word: "X-ray", emoji: "🩻" }, { word: "Xylophone", emoji: "🎵" }, { word: "Box", emoji: "📦" }, { word: "Six", emoji: "6️⃣" }], extras: [] },
  { letter: "Y", lower: "y", items: [{ word: "Yacht", emoji: "⛵" }, { word: "Yarn", emoji: "🧶" }, { word: "Yellow", emoji: "💛" }, { word: "Yogurt", emoji: "🥣" }], extras: [] },
  { letter: "Z", lower: "z", items: [{ word: "Zebra", emoji: "🦓" }, { word: "Zoo", emoji: "🦁" }, { word: "Zipper", emoji: "🤐" }, { word: "Zero", emoji: "0️⃣" }], extras: [] },
];

export const TAMIL_ALPHA_CARDS: AlphaCardDef[] = [
  { letter: "அ", phonetic: "a", items: [{ word: "அம்மா", emoji: "👩" }, { word: "அணில்", emoji: "🐿️" }, { word: "அன்னம்", emoji: "🦢" }, { word: "அப்பிள்", emoji: "🍎" }], extras: [] },
  { letter: "ஆ", phonetic: "aa", items: [{ word: "ஆடு", emoji: "🐐" }, { word: "ஆமை", emoji: "🐢" }, { word: "ஆறு", emoji: "🏞️" }, { word: "ஆந்தை", emoji: "🦉" }], extras: [] },
  { letter: "இ", phonetic: "i", items: [{ word: "இலை", emoji: "🍃", imageSrc: "/art/learning/sl-tea-leaves.jpg" }, { word: "இட்லி", emoji: "🍚", imageSrc: "/art/learning/sl-idli.jpg" }, { word: "இஞ்சி", emoji: "🫚" }, { word: "இதயம்", emoji: "❤️" }], extras: [] },
  { letter: "ஈ", phonetic: "ee", items: [{ word: "ஈட்டி", emoji: "🗡️", imageSrc: "/art/learning/item-spear.svg" }, { word: "ஈ", emoji: "🪰" }, { word: "ஈச்ச மரம்", emoji: "🌴" }, { word: "ஈரம்", emoji: "💧" }], extras: [] },
  { letter: "உ", phonetic: "u", items: [{ word: "உலகம்", emoji: "🌍" }, { word: "உடுப்பு", emoji: "👕" }, { word: "உரல்", emoji: "🥣" }, { word: "உருளைக்கிழங்கு", emoji: "🥔" }], extras: [] },
  { letter: "ஊ", phonetic: "uu", items: [{ word: "ஊதா", emoji: "🟣" }, { word: "ஊசி", emoji: "🪡" }, { word: "ஊர்தி", emoji: "🚌", imageSrc: "/art/school-bus.png" }, { word: "ஊர்", emoji: "🏘️" }], extras: [] },
  { letter: "எ", phonetic: "e", items: [{ word: "எலி", emoji: "🐭" }, { word: "எறும்பு", emoji: "🐜" }, { word: "எலுமிச்சை", emoji: "🍋", imageSrc: "/art/learning/sl-lime.jpg" }, { word: "எண்", emoji: "🔢" }], extras: [] },
  { letter: "ஏ", phonetic: "ea", items: [{ word: "ஏணி", emoji: "🪜" }, { word: "ஏரி", emoji: "🏞️" }, { word: "ஏவுகணை", emoji: "🚀" }, { word: "ஏழு", emoji: "7️⃣" }], extras: [] },
  { letter: "ஐ", phonetic: "ai", items: [{ word: "ஐந்து", emoji: "5️⃣" }, { word: "ஐஸ்கிரீம்", emoji: "🍦" }, { word: "ஐயர்", emoji: "🙏" }, { word: "ஐக்கியம்", emoji: "🤝" }], extras: [] },
  { letter: "ஒ", phonetic: "o", items: [{ word: "ஒட்டகம்", emoji: "🐪" }, { word: "ஒன்று", emoji: "1️⃣" }, { word: "ஒலி", emoji: "🔊" }, { word: "ஒளி", emoji: "💡" }], extras: [] },
  { letter: "ஓ", phonetic: "oo", items: [{ word: "ஓடம்", emoji: "🛶" }, { word: "ஓநாய்", emoji: "🐺" }, { word: "ஓவியம்", emoji: "🎨" }, { word: "ஓட்டம்", emoji: "🏃" }], extras: [] },
  { letter: "க", phonetic: "ka", items: [{ word: "கண்", emoji: "👁️" }, { word: "கப்பல்", emoji: "🚢" }, { word: "காகம்", emoji: "🐦" }, { word: "கார்", emoji: "🚗" }], extras: [] },
  { letter: "ச", phonetic: "sa", items: [{ word: "சந்திரன்", emoji: "🌙" }, { word: "சக்கரம்", emoji: "⚙️" }, { word: "சங்கு", emoji: "🐚" }, { word: "சமையல்", emoji: "🍳", imageSrc: "/art/learning/water-cooking.svg" }], extras: [] },
  { letter: "த", phonetic: "tha", items: [{ word: "தாமரை", emoji: "🪷" }, { word: "தக்காளி", emoji: "🍅" }, { word: "தேன்", emoji: "🍯" }, { word: "தண்ணீர்", emoji: "💧", imageSrc: "/art/learning/sl-drinking-water.jpg" }], extras: [] },
  { letter: "ந", phonetic: "na", items: [{ word: "நாய்", emoji: "🐶" }, { word: "நட்சத்திரம்", emoji: "⭐" }, { word: "நத்தை", emoji: "🐌" }, { word: "நண்டு", emoji: "🦀" }], extras: [] },
  { letter: "ப", phonetic: "pa", items: [{ word: "பந்து", emoji: "⚽" }, { word: "பசு", emoji: "🐄" }, { word: "பழம்", emoji: "🍎" }, { word: "பறவை", emoji: "🐦" }], extras: [] },
  { letter: "ம", phonetic: "ma", items: [{ word: "மரம்", emoji: "🌳" }, { word: "மீன்", emoji: "🐟" }, { word: "மலர்", emoji: "🌸", imageSrc: "/art/rose-garden.png" }, { word: "மழை", emoji: "🌧️" }], extras: [] },
  { letter: "வ", phonetic: "va", items: [{ word: "வானவில்", emoji: "🌈" }, { word: "வாழை", emoji: "🍌" }, { word: "வண்டு", emoji: "🪲" }, { word: "வீடு", emoji: "🏠" }], extras: [] },
];
