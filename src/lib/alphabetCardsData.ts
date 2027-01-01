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
  { letter: "අ", phonetic: "a", items: [{ word: "අලියා", emoji: "🐘", imageSrc: "/art/real/elephant.jpg" }, { word: "අඹ", emoji: "🥭", imageSrc: "/art/real/mango.jpg" }, { word: "අන්නාසි", emoji: "🍍", imageSrc: "/art/real/pineapple.jpg" }, { word: "අම්මා", emoji: "👩", imageSrc: "/art/real/sl-mother.jpg" }], extras: [{ word: "අත්ත", emoji: "🌿" }, { word: "අහස", emoji: "🌤️" }, { word: "අශ්වයා", emoji: "🐴", imageSrc: "/art/real/horse.jpg" }, { word: "අගුල", emoji: "🔒" }] },
  { letter: "ආ", phonetic: "aa", items: [{ word: "ආප්ප", emoji: "🥞", imageSrc: "/art/learning/sl-hopper.jpg" }, { word: "ආච්චි", emoji: "👵", imageSrc: "/art/real/sl-grandmother.jpg" }, { word: "ආහාර", emoji: "🍛" }, { word: "ආලෝකය", emoji: "💡" }], extras: [{ word: "ආදරය", emoji: "❤️" }, { word: "ආපනශාලාව", emoji: "🍽️" }] },
  { letter: "ඇ", phonetic: "ae", items: [{ word: "ඇස", emoji: "👁️" }, { word: "ඇඳ", emoji: "🛏️" }, { word: "ඇපල්", emoji: "🍎", imageSrc: "/art/real/apple.jpg" }, { word: "ඇතා", emoji: "🐘", imageSrc: "/art/real/elephant.jpg" }], extras: [{ word: "ඇඳුම්", emoji: "👕" }, { word: "ඇඟිල්ල", emoji: "☝️" }] },
  { letter: "ඈ", phonetic: "aae", items: [{ word: "ඈ", emoji: "👧", imageSrc: "/art/real/sl-girl.jpg" }, { word: "ඈත", emoji: "🏔️" }, { word: "ඈයා", emoji: "🦔" }, { word: "ඈනුම", emoji: "🥱" }], extras: [{ word: "ඈඳ", emoji: "🪢" }] },
  { letter: "ඉ", phonetic: "i", items: [{ word: "ඉර", emoji: "☀️" }, { word: "ඉබ්බා", emoji: "🐢", imageSrc: "/art/real/tortoise.jpg" }, { word: "ඉස්සා", emoji: "🦐", imageSrc: "/art/real/prawn.jpg" }, { word: "ඉටිපන්දම", emoji: "🕯️", imageSrc: "/art/learning/item-candle.svg" }], extras: [{ word: "ඉණිමඟ", emoji: "🪜" }, { word: "ඉස්කෝලය", emoji: "🏫" }] },
  { letter: "ඊ", phonetic: "ee", items: [{ word: "ඊතලය", emoji: "🏹" }, { word: "ඊයේ", emoji: "📅" }, { word: "ඊරි", emoji: "🐖" }, { word: "ඊමේල්", emoji: "📧" }], extras: [] },
  { letter: "උ", phonetic: "u", items: [{ word: "උකුස්සා", emoji: "🦅", imageSrc: "/art/real/eagle.jpg" }, { word: "උයන", emoji: "🌳" }, { word: "උදැල්ල", emoji: "⛏️" }, { word: "උපන්දිනය", emoji: "🎂" }], extras: [{ word: "උළුවස්ස", emoji: "🚪" }] },
  { letter: "ඌ", phonetic: "uu", items: [{ word: "ඌරා", emoji: "🐖" }, { word: "ඌරුමීයා", emoji: "🐀" }, { word: "ඌරුපැටියා", emoji: "🐷" }, { word: "ඌව", emoji: "⛰️" }], extras: [] },
  { letter: "එ", phonetic: "e", items: [{ word: "එළුවා", emoji: "🐐", imageSrc: "/art/real/goat.jpg" }, { word: "එළවළු", emoji: "🥦", imageSrc: "/art/real/broccoli.jpg" }, { word: "එක", emoji: "1️⃣" }, { word: "එළදෙන", emoji: "🐄", imageSrc: "/art/real/cow.jpg" }], extras: [{ word: "එරබදු", emoji: "🌺", imageSrc: "/art/learning/item-erabadu.svg" }] },
  { letter: "ඒ", phonetic: "ea", items: [{ word: "ඒකකය", emoji: "📦" }, { word: "ඒප්‍රිල්", emoji: "📆" }, { word: "ඒරියල්", emoji: "📡" }, { word: "ඒසී", emoji: "❄️" }], extras: [] },
  { letter: "ඔ", phonetic: "o", items: [{ word: "ඔරුව", emoji: "🛶" }, { word: "ඔරලෝසුව", emoji: "⏰" }, { word: "ඔටුවා", emoji: "🐪" }, { word: "ඔටුන්න", emoji: "👑" }], extras: [] },
  { letter: "ඕ", phonetic: "oo", items: [{ word: "ඕලු මල", emoji: "🪷", imageSrc: "/art/real/waterlily.jpg" }, { word: "ඕකිඩ්", emoji: "🌸" }, { word: "ඕවල්", emoji: "🥚" }, { word: "ඕගනය", emoji: "🎹" }], extras: [] },
  { letter: "ක", phonetic: "ka", items: [{ word: "කුරුල්ලා", emoji: "🐦", imageSrc: "/art/real/sparrow.jpg" }, { word: "කුඩය", emoji: "☂️" }, { word: "කැස්බෑවා", emoji: "🐢", imageSrc: "/art/real/seaturtle.jpg" }, { word: "කෝච්චිය", emoji: "🚂", imageSrc: "/art/real/train.jpg" }], extras: [{ word: "කෙසෙල්", emoji: "🍌", imageSrc: "/art/real/banana.jpg" }, { word: "කපුටා", emoji: "🐦" }, { word: "කේක්", emoji: "🎂" }, { word: "කන්ද", emoji: "⛰️" }] },
  { letter: "ග", phonetic: "ga", items: [{ word: "ගස", emoji: "🌳" }, { word: "ගෙය", emoji: "🏠" }, { word: "ගෙම්බා", emoji: "🐸", imageSrc: "/art/real/frog.jpg" }, { word: "ගිටාරය", emoji: "🎸" }], extras: [{ word: "ගිනි", emoji: "🔥" }, { word: "ගෝවා", emoji: "🥬", imageSrc: "/art/real/broccoli.jpg" }] },
  { letter: "ච", phonetic: "cha", items: [{ word: "චිත්‍රය", emoji: "🎨" }, { word: "චන්ද්‍රයා", emoji: "🌙" }, { word: "චොකලට්", emoji: "🍫" }, { word: "චීස්", emoji: "🧀" }], extras: [] },
  { letter: "ජ", phonetic: "ja", items: [{ word: "ජලය", emoji: "💧", imageSrc: "/art/learning/sl-drinking-water.jpg" }, { word: "ජනේලය", emoji: "🪟" }, { word: "ජම්බු", emoji: "🍒" }, { word: "ජීප් රථය", emoji: "🚙" }], extras: [] },
  { letter: "ට", phonetic: "ta", items: [{ word: "ට්‍රැක්ටරය", emoji: "🚜" }, { word: "ටෙනිස්", emoji: "🎾" }, { word: "ටයරය", emoji: "⚫" }, { word: "ටෙඩි බෙයා", emoji: "🧸" }], extras: [] },
  { letter: "ඩ", phonetic: "da", items: [{ word: "ඩොල්ෆින්", emoji: "🐬", imageSrc: "/art/real/dolphin.jpg" }, { word: "ඩ්‍රම්", emoji: "🥁" }, { word: "ඩයිනෝසෝර්", emoji: "🦕" }, { word: "ඩෝනට්", emoji: "🍩" }], extras: [] },
  { letter: "ත", phonetic: "tha", items: [{ word: "තරුව", emoji: "⭐" }, { word: "තාරාවා", emoji: "🦆" }, { word: "තැඹිලි", emoji: "🥥" }, { word: "තොප්පිය", emoji: "👒" }], extras: [{ word: "තේ", emoji: "🍃", imageSrc: "/art/learning/sl-tea-leaves.jpg" }, { word: "තක්කාලි", emoji: "🍅", imageSrc: "/art/real/tomato.jpg" }] },
  { letter: "ද", phonetic: "dha", items: [{ word: "දත", emoji: "🦷" }, { word: "දේදුන්න", emoji: "🌈" }, { word: "දියමන්තිය", emoji: "💎" }, { word: "දොඩම්", emoji: "🍊", imageSrc: "/art/real/orange.jpg" }], extras: [{ word: "දෙහි", emoji: "🍋", imageSrc: "/art/learning/sl-lime.jpg" }, { word: "දොර", emoji: "🚪" }] },
  { letter: "න", phonetic: "na", items: [{ word: "නයා", emoji: "🐍", imageSrc: "/art/real/cobra.jpg" }, { word: "නැව", emoji: "🚢", imageSrc: "/art/real/ship.jpg" }, { word: "නහය", emoji: "👃" }, { word: "නෙළුම් මල", emoji: "🪷", imageSrc: "/art/real/lotus.jpg" }], extras: [] },
  { letter: "ප", phonetic: "pa", items: [{ word: "පොත", emoji: "📘", imageSrc: "/art/real/textbook.jpg" }, { word: "පෑන", emoji: "🖊️", imageSrc: "/art/real/pen.jpg" }, { word: "පූසා", emoji: "🐱", imageSrc: "/art/real/cat.jpg" }, { word: "පන්දුව", emoji: "⚽" }], extras: [{ word: "පැන්සල", emoji: "✏️", imageSrc: "/art/real/pencil.jpg" }, { word: "පාපැදිය", emoji: "🚲", imageSrc: "/art/real/bicycle.jpg" }] },
  { letter: "බ", phonetic: "ba", items: [{ word: "බස් රථය", emoji: "🚌", imageSrc: "/art/real/bus.jpg" }, { word: "බල්ලා", emoji: "🐶", imageSrc: "/art/real/dog.jpg" }, { word: "බෝට්ටුව", emoji: "⛵" }, { word: "බැලූනය", emoji: "🎈" }], extras: [{ word: "බිත්තරය", emoji: "🥚" }, { word: "බතල", emoji: "🍠" }] },
  { letter: "ම", phonetic: "ma", items: [{ word: "මල", emoji: "🌸" }, { word: "මාළුවා", emoji: "🐟", imageSrc: "/art/real/fish.jpg" }, { word: "මී මැස්සා", emoji: "🐝", imageSrc: "/art/real/honeybee.jpg" }, { word: "මුවා", emoji: "🦌", imageSrc: "/art/real/deer.jpg" }], extras: [{ word: "මිදි", emoji: "🍇", imageSrc: "/art/real/grapes.jpg" }, { word: "මල්ල", emoji: "👜" }] },
  { letter: "ය", phonetic: "ya", items: [{ word: "යතුර", emoji: "🔑" }, { word: "යානය", emoji: "🚀" }, { word: "යතුරුපැදිය", emoji: "🏍️", imageSrc: "/art/real/motorbike.jpg" }, { word: "යෝගට්", emoji: "🥣" }], extras: [] },
  { letter: "ර", phonetic: "ra", items: [{ word: "රෝස මල", emoji: "🌹", imageSrc: "/art/real/rose.jpg" }, { word: "රොකට්ටුව", emoji: "🚀" }, { word: "රථය", emoji: "🚗", imageSrc: "/art/real/car.jpg" }, { word: "රටකජු", emoji: "🥜" }], extras: [{ word: "රබාන", emoji: "🥁", imageSrc: "/art/learning/sl-raban.jpg" }] },
  { letter: "ල", phonetic: "la", items: [{ word: "ලේනා", emoji: "🐿️", imageSrc: "/art/real/squirrel.jpg" }, { word: "ලියුම", emoji: "✉️" }, { word: "ලුණු", emoji: "🧂" }, { word: "ලාම්පුව", emoji: "🪔", imageSrc: "/art/learning/sl-oil-lamp.jpg" }], extras: [] },
  { letter: "ව", phonetic: "wa", items: [{ word: "වඳුරා", emoji: "🐒" }, { word: "වට්ටක්කා", emoji: "🎃", imageSrc: "/art/real/pumpkin.jpg" }, { word: "වලාකුළ", emoji: "☁️" }, { word: "වයලීනය", emoji: "🎻" }], extras: [{ word: "වැස්ස", emoji: "🌧️" }] },
  { letter: "ශ", phonetic: "sha", items: [{ word: "ශිෂ්‍යයා", emoji: "🧑‍🎓", imageSrc: "/art/real/sl-boy.jpg" }, { word: "ශාකය", emoji: "🪴" }, { word: "ශබ්දය", emoji: "🔊" }, { word: "ශ්‍රී ලංකා", emoji: "🏳️", imageSrc: "/art/learning/sl-flag.jpg" }], extras: [] },
  { letter: "ස", phonetic: "sa", items: [{ word: "සමනලයා", emoji: "🦋", imageSrc: "/art/real/butterfly.jpg" }, { word: "සිංහයා", emoji: "🦁", imageSrc: "/art/real/lion.jpg" }, { word: "සඳ", emoji: "🌙" }, { word: "සපත්තුව", emoji: "👟" }], extras: [{ word: "සීනුව", emoji: "🔔" }, { word: "සීබ්‍රා", emoji: "🦓", imageSrc: "/art/real/zebra.jpg" }] },
  { letter: "හ", phonetic: "ha", items: [{ word: "හාවා", emoji: "🐰", imageSrc: "/art/real/rabbit.jpg" }, { word: "හිරු", emoji: "☀️" }, { word: "හදවත", emoji: "❤️" }, { word: "හංසයා", emoji: "🦢" }], extras: [{ word: "හැන්ද", emoji: "🥄" }] },
];

export const ENGLISH_ALPHA_CARDS: AlphaCardDef[] = [
  { letter: "A", lower: "a", items: [{ word: "Apple", emoji: "🍎", imageSrc: "/art/real/apple.jpg" }, { word: "Ant", emoji: "🐜", imageSrc: "/art/real/ant.jpg" }, { word: "Airplane", emoji: "✈️", imageSrc: "/art/real/airplane.jpg" }, { word: "Alligator", emoji: "🐊", imageSrc: "/art/real/crocodile.jpg" }], extras: [{ word: "Avocado", emoji: "🥑" }, { word: "Anchor", emoji: "⚓" }] },
  { letter: "B", lower: "b", items: [{ word: "Ball", emoji: "⚽" }, { word: "Banana", emoji: "🍌", imageSrc: "/art/real/banana.jpg" }, { word: "Butterfly", emoji: "🦋", imageSrc: "/art/real/butterfly.jpg" }, { word: "Bus", emoji: "🚌", imageSrc: "/art/real/bus.jpg" }], extras: [{ word: "Book", emoji: "📘", imageSrc: "/art/real/textbook.jpg" }, { word: "Bird", emoji: "🐦", imageSrc: "/art/real/sparrow.jpg" }] },
  { letter: "C", lower: "c", items: [{ word: "Cat", emoji: "🐱", imageSrc: "/art/real/cat.jpg" }, { word: "Car", emoji: "🚗", imageSrc: "/art/real/car.jpg" }, { word: "Cake", emoji: "🎂" }, { word: "Carrot", emoji: "🥕", imageSrc: "/art/real/carrot.jpg" }], extras: [{ word: "Crown", emoji: "👑" }, { word: "Candle", emoji: "🕯️", imageSrc: "/art/learning/item-candle.svg" }] },
  { letter: "D", lower: "d", items: [{ word: "Dog", emoji: "🐶", imageSrc: "/art/real/dog.jpg" }, { word: "Duck", emoji: "🦆", imageSrc: "/art/real/duck.jpg" }, { word: "Drum", emoji: "🥁", imageSrc: "/art/learning/sl-raban.jpg" }, { word: "Dolphin", emoji: "🐬", imageSrc: "/art/real/dolphin.jpg" }], extras: [{ word: "Diamond", emoji: "💎" }, { word: "Door", emoji: "🚪" }] },
  { letter: "E", lower: "e", items: [{ word: "Elephant", emoji: "🐘", imageSrc: "/art/real/elephant.jpg" }, { word: "Egg", emoji: "🥚" }, { word: "Eagle", emoji: "🦅", imageSrc: "/art/real/eagle.jpg" }, { word: "Earth", emoji: "🌍" }], extras: [{ word: "Eye", emoji: "👁️" }] },
  { letter: "F", lower: "f", items: [{ word: "Fish", emoji: "🐟", imageSrc: "/art/real/fish.jpg" }, { word: "Flower", emoji: "🌸", imageSrc: "/art/real/hibiscus.jpg" }, { word: "Frog", emoji: "🐸", imageSrc: "/art/real/frog.jpg" }, { word: "Flag", emoji: "🏳️", imageSrc: "/art/learning/sl-flag.jpg" }], extras: [{ word: "Fox", emoji: "🦊", imageSrc: "/art/real/fox.jpg" }, { word: "Fire", emoji: "🔥" }] },
  { letter: "G", lower: "g", items: [{ word: "Grapes", emoji: "🍇", imageSrc: "/art/real/grapes.jpg" }, { word: "Giraffe", emoji: "🦒", imageSrc: "/art/real/giraffe.jpg" }, { word: "Gift", emoji: "🎁" }, { word: "Guitar", emoji: "🎸" }], extras: [{ word: "Goat", emoji: "🐐", imageSrc: "/art/real/goat.jpg" }] },
  { letter: "H", lower: "h", items: [{ word: "House", emoji: "🏠" }, { word: "Horse", emoji: "🐴", imageSrc: "/art/real/horse.jpg" }, { word: "Hat", emoji: "👒" }, { word: "Hopper", emoji: "🥞", imageSrc: "/art/learning/sl-hopper.jpg" }], extras: [{ word: "Heart", emoji: "❤️" }, { word: "Honeybee", emoji: "🐝", imageSrc: "/art/real/honeybee.jpg" }] },
  { letter: "I", lower: "i", items: [{ word: "Ice cream", emoji: "🍦" }, { word: "Island", emoji: "🏝️" }, { word: "Idli", emoji: "🥟", imageSrc: "/art/learning/sl-idli.jpg" }, { word: "Ice", emoji: "🧊" }], extras: [{ word: "Insect", emoji: "🐞" }] },
  { letter: "J", lower: "j", items: [{ word: "Juice", emoji: "🧃" }, { word: "Jellyfish", emoji: "🪼" }, { word: "Jeep", emoji: "🚙" }, { word: "Jacket", emoji: "🧥" }], extras: [] },
  { letter: "K", lower: "k", items: [{ word: "Kite", emoji: "🪁" }, { word: "Key", emoji: "🔑" }, { word: "Kangaroo", emoji: "🦘" }, { word: "King", emoji: "🤴" }], extras: [{ word: "Koala", emoji: "🐨" }] },
  { letter: "L", lower: "l", items: [{ word: "Lion", emoji: "🦁", imageSrc: "/art/real/lion.jpg" }, { word: "Lime", emoji: "🍋", imageSrc: "/art/learning/sl-lime.jpg" }, { word: "Lamp", emoji: "🪔", imageSrc: "/art/learning/sl-oil-lamp.jpg" }, { word: "Lock", emoji: "🔒" }], extras: [{ word: "Leaf", emoji: "🍃" }, { word: "Ladybug", emoji: "🐞", imageSrc: "/art/real/ladybug.jpg" }] },
  { letter: "M", lower: "m", items: [{ word: "Mango", emoji: "🥭", imageSrc: "/art/real/mango.jpg" }, { word: "Monkey", emoji: "🐒" }, { word: "Moon", emoji: "🌙" }, { word: "Mushroom", emoji: "🍄" }], extras: [{ word: "Milk", emoji: "🥛" }] },
  { letter: "N", lower: "n", items: [{ word: "Nest", emoji: "🪹" }, { word: "Notebook", emoji: "📓" }, { word: "Nut", emoji: "🥜" }, { word: "Night", emoji: "🌃" }], extras: [] },
  { letter: "O", lower: "o", items: [{ word: "Orange", emoji: "🍊", imageSrc: "/art/real/orange.jpg" }, { word: "Owl", emoji: "🦉", imageSrc: "/art/real/owl.jpg" }, { word: "Octopus", emoji: "🐙", imageSrc: "/art/real/octopus.jpg" }, { word: "Onion", emoji: "🧅", imageSrc: "/art/real/onion.jpg" }], extras: [] },
  { letter: "P", lower: "p", items: [{ word: "Penguin", emoji: "🐧", imageSrc: "/art/penguin-pals.png" }, { word: "Pineapple", emoji: "🍍", imageSrc: "/art/real/pineapple.jpg" }, { word: "Pencil", emoji: "✏️", imageSrc: "/art/real/pencil.jpg" }, { word: "Panda", emoji: "🐼" }], extras: [{ word: "Parrot", emoji: "🦜" }] },
  { letter: "Q", lower: "q", items: [{ word: "Queen", emoji: "👸" }, { word: "Question", emoji: "❓" }, { word: "Quail", emoji: "🐦" }, { word: "Quiet", emoji: "🤫" }], extras: [] },
  { letter: "R", lower: "r", items: [{ word: "Rabbit", emoji: "🐰", imageSrc: "/art/real/rabbit.jpg" }, { word: "Rainbow", emoji: "🌈" }, { word: "Rocket", emoji: "🚀" }, { word: "Rose", emoji: "🌹", imageSrc: "/art/real/rose.jpg" }], extras: [{ word: "Robot", emoji: "🤖" }] },
  { letter: "S", lower: "s", items: [{ word: "Sun", emoji: "☀️" }, { word: "Star", emoji: "⭐" }, { word: "Ship", emoji: "🚢", imageSrc: "/art/real/ship.jpg" }, { word: "Spear", emoji: "🏹", imageSrc: "/art/learning/item-spear.svg" }], extras: [{ word: "Strawberry", emoji: "🍓", imageSrc: "/art/real/strawberry.jpg" }, { word: "Snake", emoji: "🐍", imageSrc: "/art/real/cobra.jpg" }] },
  { letter: "T", lower: "t", items: [{ word: "Tree", emoji: "🌳" }, { word: "Tiger", emoji: "🐯", imageSrc: "/art/real/tiger.jpg" }, { word: "Train", emoji: "🚂", imageSrc: "/art/real/train.jpg" }, { word: "Tea Leaf", emoji: "🍃", imageSrc: "/art/learning/sl-tea-leaves.jpg" }], extras: [{ word: "Turtle", emoji: "🐢", imageSrc: "/art/real/seaturtle.jpg" }, { word: "Tomato", emoji: "🍅", imageSrc: "/art/real/tomato.jpg" }] },
  { letter: "U", lower: "u", items: [{ word: "Umbrella", emoji: "☂️" }, { word: "Unicorn", emoji: "🦄", imageSrc: "/art/rainbow-unicorn.png" }, { word: "Up", emoji: "⬆️" }, { word: "Utensils", emoji: "🍴" }], extras: [] },
  { letter: "V", lower: "v", items: [{ word: "Van", emoji: "🚐" }, { word: "Violin", emoji: "🎻" }, { word: "Volcano", emoji: "🌋" }, { word: "Vegetables", emoji: "🥦", imageSrc: "/art/real/broccoli.jpg" }], extras: [] },
  { letter: "W", lower: "w", items: [{ word: "Well", emoji: "💧", imageSrc: "/art/learning/sl-well.jpg" }, { word: "Waterfall", emoji: "🌊", imageSrc: "/art/learning/sl-waterfall.jpg" }, { word: "Watermelon", emoji: "🍉", imageSrc: "/art/real/watermelon.jpg" }, { word: "Watch", emoji: "⌚" }], extras: [{ word: "Whale", emoji: "🐋", imageSrc: "/art/real/whale.jpg" }] },
  { letter: "X", lower: "x", items: [{ word: "X-ray", emoji: "🩻" }, { word: "Xylophone", emoji: "🎵" }, { word: "Box", emoji: "📦" }, { word: "Six", emoji: "6️⃣" }], extras: [] },
  { letter: "Y", lower: "y", items: [{ word: "Yacht", emoji: "⛵" }, { word: "Yarn", emoji: "🧶" }, { word: "Yellow", emoji: "💛" }, { word: "Yogurt", emoji: "🥣" }], extras: [] },
  { letter: "Z", lower: "z", items: [{ word: "Zebra", emoji: "🦓", imageSrc: "/art/real/zebra.jpg" }, { word: "Zoo", emoji: "🦁", imageSrc: "/art/real/lion.jpg" }, { word: "Zipper", emoji: "🤐" }, { word: "Zero", emoji: "0️⃣" }], extras: [] },
];

export const TAMIL_ALPHA_CARDS: AlphaCardDef[] = [
  { letter: "அ", phonetic: "a", items: [{ word: "அம்மா", emoji: "👩", imageSrc: "/art/real/sl-mother.jpg" }, { word: "அணில்", emoji: "🐿️", imageSrc: "/art/real/squirrel.jpg" }, { word: "அன்னம்", emoji: "🦢" }, { word: "அப்பிள்", emoji: "🍎", imageSrc: "/art/real/apple.jpg" }], extras: [] },
  { letter: "ஆ", phonetic: "aa", items: [{ word: "ஆடு", emoji: "🐐", imageSrc: "/art/real/goat.jpg" }, { word: "ஆமை", emoji: "🐢", imageSrc: "/art/real/tortoise.jpg" }, { word: "ஆறு", emoji: "🏞️" }, { word: "ஆந்தை", emoji: "🦉", imageSrc: "/art/real/owl.jpg" }], extras: [] },
  { letter: "இ", phonetic: "i", items: [{ word: "இலை", emoji: "🍃", imageSrc: "/art/learning/sl-tea-leaves.jpg" }, { word: "இட்லி", emoji: "🍚", imageSrc: "/art/learning/sl-idli.jpg" }, { word: "இஞ்சி", emoji: "🫚" }, { word: "இதயம்", emoji: "❤️" }], extras: [] },
  { letter: "ஈ", phonetic: "ee", items: [{ word: "ஈட்டி", emoji: "🗡️", imageSrc: "/art/learning/item-spear.svg" }, { word: "ஈ", emoji: "🪰" }, { word: "ஈச்ச மரம்", emoji: "🌴" }, { word: "ஈரம்", emoji: "💧" }], extras: [] },
  { letter: "உ", phonetic: "u", items: [{ word: "உலகம்", emoji: "🌍" }, { word: "உடுப்பு", emoji: "👕" }, { word: "உரல்", emoji: "🥣" }, { word: "உருளைக்கிழங்கு", emoji: "🥔", imageSrc: "/art/real/potato.jpg" }], extras: [] },
  { letter: "ஊ", phonetic: "uu", items: [{ word: "ஊதா", emoji: "🟣" }, { word: "ஊசி", emoji: "🪡" }, { word: "ஊர்தி", emoji: "🚌", imageSrc: "/art/real/bus.jpg" }, { word: "ஊர்", emoji: "🏘️" }], extras: [] },
  { letter: "எ", phonetic: "e", items: [{ word: "எலி", emoji: "🐭" }, { word: "எறும்பு", emoji: "🐜", imageSrc: "/art/real/ant.jpg" }, { word: "எலுமிச்சை", emoji: "🍋", imageSrc: "/art/learning/sl-lime.jpg" }, { word: "எண்", emoji: "🔢" }], extras: [] },
  { letter: "ஏ", phonetic: "ea", items: [{ word: "ஏணி", emoji: "🪜" }, { word: "ஏரி", emoji: "🏞️" }, { word: "ஏவுகணை", emoji: "🚀" }, { word: "ஏழு", emoji: "7️⃣" }], extras: [] },
  { letter: "ஐ", phonetic: "ai", items: [{ word: "ஐந்து", emoji: "5️⃣" }, { word: "ஐஸ்கிரீம்", emoji: "🍦" }, { word: "ஐயர்", emoji: "🙏" }, { word: "ஐக்கியம்", emoji: "🤝" }], extras: [] },
  { letter: "ஒ", phonetic: "o", items: [{ word: "ஒட்டகம்", emoji: "🐪" }, { word: "ஒன்று", emoji: "1️⃣" }, { word: "ஒலி", emoji: "🔊" }, { word: "ஒளி", emoji: "💡" }], extras: [] },
  { letter: "ஓ", phonetic: "oo", items: [{ word: "ஓடம்", emoji: "🛶" }, { word: "ஓநாய்", emoji: "🐺", imageSrc: "/art/real/wolf.jpg" }, { word: "ஓவியம்", emoji: "🎨" }, { word: "ஓட்டம்", emoji: "🏃" }], extras: [] },
  { letter: "க", phonetic: "ka", items: [{ word: "கண்", emoji: "👁️" }, { word: "கப்பல்", emoji: "🚢", imageSrc: "/art/real/ship.jpg" }, { word: "காகம்", emoji: "🐦" }, { word: "கார்", emoji: "🚗", imageSrc: "/art/real/car.jpg" }], extras: [] },
  { letter: "ச", phonetic: "sa", items: [{ word: "சந்திரன்", emoji: "🌙" }, { word: "சக்கரம்", emoji: "⚙️" }, { word: "சங்கு", emoji: "🐚" }, { word: "சமையல்", emoji: "🍳", imageSrc: "/art/learning/water-cooking.svg" }], extras: [] },
  { letter: "த", phonetic: "tha", items: [{ word: "தாமரை", emoji: "🪷", imageSrc: "/art/real/lotus.jpg" }, { word: "தக்காளி", emoji: "🍅", imageSrc: "/art/real/tomato.jpg" }, { word: "தேன்", emoji: "🍯" }, { word: "தண்ணீர்", emoji: "💧", imageSrc: "/art/learning/sl-drinking-water.jpg" }], extras: [] },
  { letter: "ந", phonetic: "na", items: [{ word: "நாய்", emoji: "🐶", imageSrc: "/art/real/dog.jpg" }, { word: "நட்சத்திரம்", emoji: "⭐" }, { word: "நத்தை", emoji: "🐌", imageSrc: "/art/real/snail.jpg" }, { word: "நண்டு", emoji: "🦀", imageSrc: "/art/real/crab.jpg" }], extras: [] },
  { letter: "ப", phonetic: "pa", items: [{ word: "பந்து", emoji: "⚽" }, { word: "பசு", emoji: "🐄", imageSrc: "/art/real/cow.jpg" }, { word: "பழம்", emoji: "🍎", imageSrc: "/art/real/apple.jpg" }, { word: "பறவை", emoji: "🐦", imageSrc: "/art/real/sparrow.jpg" }], extras: [] },
  { letter: "ம", phonetic: "ma", items: [{ word: "மரம்", emoji: "🌳" }, { word: "மீன்", emoji: "🐟", imageSrc: "/art/real/fish.jpg" }, { word: "மலர்", emoji: "🌸", imageSrc: "/art/real/lotus.jpg" }, { word: "மழை", emoji: "🌧️" }], extras: [] },
  { letter: "வ", phonetic: "va", items: [{ word: "வானவில்", emoji: "🌈" }, { word: "வாழை", emoji: "🍌", imageSrc: "/art/real/banana.jpg" }, { word: "வண்டு", emoji: "🪲", imageSrc: "/art/real/ladybug.jpg" }, { word: "வீடு", emoji: "🏠" }], extras: [] },
];
