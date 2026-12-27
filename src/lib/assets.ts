import { ArtAsset } from "./types";

function svgUri(body: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Rich gradient-shaded vector art generators (no plain OS emojis)
function richSubjectArt(kind: "buddhism" | "sinhala" | "maths" | "science" | "history" | "english" | "book" | "art" | "ict" | "music" | "globe"): string {
  if (kind === "buddhism") {
    return svgUri(`
      <defs>
        <radialGradient id="bg" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fde68a"/></radialGradient>
        <linearGradient id="p1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#f43f5e"/></linearGradient>
        <linearGradient id="p2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="100%" stop-color="#fb7185"/></linearGradient>
      </defs>
      <circle cx="80" cy="80" r="66" fill="url(#bg)" stroke="#f59e0b" stroke-width="4"/>
      <circle cx="80" cy="64" r="34" fill="#fef08a" opacity="0.7"/>
      <path d="M80 34 C96 58 98 84 80 106 C62 84 64 58 80 34Z" fill="url(#p1)"/>
      <path d="M50 48 C72 60 80 84 74 106 C50 96 42 70 50 48Z" fill="url(#p2)"/>
      <path d="M110 48 C88 60 80 84 86 106 C110 96 118 70 110 48Z" fill="url(#p2)"/>
      <path d="M32 74 C56 76 72 90 74 110 C48 112 34 94 32 74Z" fill="#fecdd3"/>
      <path d="M128 74 C104 76 88 90 86 110 C112 112 126 94 128 74Z" fill="#fecdd3"/>
      <ellipse cx="80" cy="112" rx="40" ry="10" fill="#10b981"/>
      <circle cx="38" cy="40" r="4" fill="#f59e0b"/><circle cx="124" cy="42" r="3.5" fill="#f59e0b"/>
    `);
  }
  if (kind === "sinhala") {
    return svgUri(`
      <defs>
        <linearGradient id="bk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#0f766e"/></linearGradient>
      </defs>
      <circle cx="80" cy="80" r="66" fill="#ccfbf1" stroke="#0d9488" stroke-width="4"/>
      <path d="M30 48 C52 40 72 44 80 54 C88 44 108 40 130 48 V116 C108 108 88 112 80 122 C72 112 52 108 30 116 Z" fill="#ffffff" stroke="url(#bk)" stroke-width="5"/>
      <line x1="80" y1="54" x2="80" y2="122" stroke="#0d9488" stroke-width="3"/>
      <text x="54" y="88" font-size="26" font-weight="700" fill="#0f766e" text-anchor="middle" font-family="Noto Sans Sinhala, sans-serif">අ</text>
      <text x="106" y="88" font-size="26" font-weight="700" fill="#0d9488" text-anchor="middle" font-family="Noto Sans Sinhala, sans-serif">ආ</text>
      <path d="M98 30 L124 56 L116 64 L90 38 Z" fill="#f59e0b"/>
    `);
  }
  if (kind === "maths") {
    return svgUri(`
      <circle cx="80" cy="80" r="66" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/>
      <polygon points="36,120 124,120 36,42" fill="#fbbf24" stroke="#b45309" stroke-width="3.5"/>
      <polygon points="50,106 86,106 50,74" fill="#dbeafe"/>
      <rect x="76" y="34" width="52" height="52" rx="12" fill="#3b82f6" stroke="#1d4ed8" stroke-width="3"/>
      <text x="102" y="68" font-size="28" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="Arial">+</text>
      <circle cx="116" cy="110" r="18" fill="#ec4899" stroke="#be185d" stroke-width="3"/>
      <text x="116" y="117" font-size="22" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="Arial">%</text>
    `);
  }
  if (kind === "science") {
    return svgUri(`
      <circle cx="80" cy="80" r="66" fill="#e0f2fe" stroke="#0284c7" stroke-width="4"/>
      <path d="M66 32 H94 V56 L118 112 C121 120 115 128 106 128 H54 C45 128 39 120 42 112 L66 56 Z" fill="#ffffff" stroke="#0369a1" stroke-width="4"/>
      <path d="M51 94 H109 L116 112 C118 118 114 124 106 124 H54 C46 124 42 118 44 112 Z" fill="#34d399"/>
      <circle cx="72" cy="108" r="5" fill="#ffffff" opacity="0.8"/><circle cx="88" cy="102" r="4" fill="#ffffff" opacity="0.8"/><circle cx="78" cy="82" r="4" fill="#38bdf8"/>
      <ellipse cx="80" cy="64" rx="46" ry="14" transform="rotate(-24 80 64)" fill="none" stroke="#8b5cf6" stroke-width="3" opacity="0.7"/>
      <ellipse cx="80" cy="64" rx="46" ry="14" transform="rotate(24 80 64)" fill="none" stroke="#ec4899" stroke-width="3" opacity="0.7"/>
    `);
  }
  if (kind === "history") {
    return svgUri(`
      <circle cx="80" cy="80" r="66" fill="#ffedd5" stroke="#b45309" stroke-width="4"/>
      <polygon points="34,62 80,32 126,62" fill="#d97706" stroke="#78350f" stroke-width="3"/>
      <rect x="40" y="62" width="80" height="10" fill="#fbbf24" stroke="#78350f" stroke-width="2.5"/>
      <rect x="46" y="72" width="12" height="44" fill="#fde68a" stroke="#78350f" stroke-width="2.5"/>
      <rect x="74" y="72" width="12" height="44" fill="#fde68a" stroke="#78350f" stroke-width="2.5"/>
      <rect x="102" y="72" width="12" height="44" fill="#fde68a" stroke="#78350f" stroke-width="2.5"/>
      <rect x="34" y="116" width="92" height="12" rx="3" fill="#b45309"/>
    `);
  }
  if (kind === "english") {
    return svgUri(`
      <circle cx="80" cy="80" r="66" fill="#ede9fe" stroke="#7c3aed" stroke-width="4"/>
      <rect x="34" y="42" width="44" height="44" rx="10" fill="#f43f5e" stroke="#be123c" stroke-width="3"/>
      <text x="56" y="74" font-size="28" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="Arial">A</text>
      <rect x="82" y="34" width="44" height="44" rx="10" fill="#3b82f6" stroke="#1d4ed8" stroke-width="3"/>
      <text x="104" y="66" font-size="28" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="Arial">B</text>
      <rect x="58" y="78" width="46" height="46" rx="10" fill="#10b981" stroke="#047857" stroke-width="3"/>
      <text x="81" y="111" font-size="28" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="Arial">C</text>
    `);
  }
  if (kind === "art") {
    return svgUri(`
      <circle cx="80" cy="80" r="66" fill="#fce7f3" stroke="#db2777" stroke-width="4"/>
      <path d="M40 90 C36 52 72 34 106 46 C128 54 130 92 108 108 C94 118 82 102 74 114 C64 128 42 114 40 90 Z" fill="#fef3c7" stroke="#d97706" stroke-width="3.5"/>
      <circle cx="62" cy="64" r="9" fill="#ef4444"/><circle cx="88" cy="56" r="9" fill="#3b82f6"/><circle cx="106" cy="76" r="9" fill="#22c55e"/><circle cx="64" cy="92" r="9" fill="#a855f7"/>
    `);
  }
  if (kind === "ict") {
    return svgUri(`
      <circle cx="80" cy="80" r="66" fill="#e2e8f0" stroke="#334155" stroke-width="4"/>
      <rect x="34" y="42" width="92" height="62" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
      <rect x="42" y="50" width="76" height="44" rx="4" fill="#38bdf8"/>
      <path d="M26 112 H134 L126 124 H34 Z" fill="#64748b"/>
      <circle cx="64" cy="72" r="5" fill="#0f172a"/><circle cx="96" cy="72" r="5" fill="#0f172a"/>
      <path d="M70 82 Q80 90 90 82" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round"/>
    `);
  }
  if (kind === "music") {
    return svgUri(`
      <circle cx="80" cy="80" r="66" fill="#f3e8ff" stroke="#9333ea" stroke-width="4"/>
      <path d="M62 104 V48 L114 38 V94" stroke="#7e22ce" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="52" cy="108" rx="14" ry="10" fill="#a855f7"/>
      <ellipse cx="104" cy="98" rx="14" ry="10" fill="#ec4899"/>
    `);
  }
  if (kind === "globe") {
    return svgUri(`
      <circle cx="80" cy="80" r="66" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>
      <circle cx="80" cy="80" r="44" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/>
      <path d="M56 54 Q76 48 82 68 Q68 84 54 74 Z" fill="#22c55e"/>
      <path d="M90 68 Q112 72 108 98 Q88 106 84 86 Z" fill="#22c55e"/>
      <path d="M58 98 Q72 96 76 114 Q56 116 58 98 Z" fill="#22c55e"/>
    `);
  }
  // book
  return svgUri(`
    <circle cx="80" cy="80" r="66" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/>
    <path d="M36 52 C56 44 74 48 80 56 C86 48 104 44 124 52 V114 C104 106 86 110 80 118 C74 110 56 106 36 114 Z" fill="#ffffff" stroke="#1d4ed8" stroke-width="4"/>
    <line x1="80" y1="56" x2="80" y2="118" stroke="#1d4ed8" stroke-width="3"/>
    <line x1="48" y1="70" x2="70" y2="70" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
    <line x1="48" y1="84" x2="70" y2="84" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
    <line x1="90" y1="70" x2="112" y2="70" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
    <line x1="90" y1="84" x2="112" y2="84" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
  `);
}

function richVehicleSvg(type: "tractor" | "taxi" | "sailboat", main: string, accent: string): string {
  if (type === "sailboat") {
    return svgUri(`
      <circle cx="80" cy="80" r="68" fill="#ecfeff" stroke="#0891b2" stroke-width="3"/>
      <rect x="26" y="42" width="14" height="54" rx="2" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
      <rect x="26" y="54" width="14" height="10" fill="#ef4444"/>
      <polygon points="24,42 42,42 33,28" fill="#f59e0b"/>
      <path d="M84 26 L84 96 L48 96 Z" fill="${main}" stroke="#b91c1c" stroke-width="2"/>
      <path d="M90 36 L90 96 L124 96 Z" fill="${accent}" stroke="#0284c7" stroke-width="2"/>
      <path d="M44 100 H128 L114 118 H56 Z" fill="#1e3a8a"/>
      <path d="M22 124 Q46 116 70 124 T118 124 T140 124" stroke="#38bdf8" stroke-width="5" fill="none" stroke-linecap="round"/>
    `);
  }
  if (type === "tractor") {
    return svgUri(`
      <circle cx="80" cy="80" r="68" fill="#f0fdf4" stroke="#16a34a" stroke-width="3"/>
      <rect x="66" y="42" width="48" height="44" rx="8" fill="${main}" stroke="#14532d" stroke-width="2.5"/>
      <rect x="74" y="50" width="32" height="22" rx="4" fill="#e0f2fe"/>
      <circle cx="84" cy="61" r="3" fill="#0f172a"/><circle cx="96" cy="61" r="3" fill="#0f172a"/>
      <rect x="30" y="64" width="40" height="28" rx="6" fill="${main}" stroke="#14532d" stroke-width="2.5"/>
      <rect x="36" y="44" width="8" height="22" rx="3" fill="#475569"/>
      <circle cx="102" cy="102" r="24" fill="#1e293b"/>
      <circle cx="102" cy="102" r="11" fill="${accent}"/>
      <circle cx="44" cy="110" r="15" fill="#1e293b"/>
      <circle cx="44" cy="110" r="7" fill="${accent}"/>
    `);
  }
  // city taxi
  return svgUri(`
    <circle cx="80" cy="80" r="68" fill="#fefce8" stroke="#ca8a04" stroke-width="3"/>
    <rect x="58" y="42" width="44" height="14" rx="4" fill="#1e293b"/>
    <text x="80" y="52" font-size="9" font-weight="800" fill="#facc15" text-anchor="middle" font-family="Arial">TAXI</text>
    <path d="M36 78 L50 54 H110 L124 78 H134 Q140 78 140 88 V106 H20 V88 Q20 78 26 78 Z" fill="${main}" stroke="#a16207" stroke-width="2.5"/>
    <rect x="52" y="60" width="24" height="16" rx="3" fill="#e0f2fe"/>
    <rect x="84" y="60" width="24" height="16" rx="3" fill="#e0f2fe"/>
    <rect x="26" y="88" width="108" height="7" fill="#1e293b" opacity="0.8"/>
    <circle cx="48" cy="110" r="15" fill="#1e293b"/><circle cx="48" cy="110" r="6.5" fill="#e2e8f0"/>
    <circle cx="112" cy="110" r="15" fill="#1e293b"/><circle cx="112" cy="110" r="6.5" fill="#e2e8f0"/>
  `);
}

function richFlowerSvg(petal: string, petalDark: string, center: string): string {
  return svgUri(`
    <defs><radialGradient id="fg" cx="40%" cy="40%" r="60%"><stop offset="0%" stop-color="${petal}"/><stop offset="100%" stop-color="${petalDark}"/></radialGradient></defs>
    <circle cx="80" cy="36" r="24" fill="url(#fg)"/>
    <circle cx="122" cy="66" r="24" fill="url(#fg)"/>
    <circle cx="106" cy="114" r="24" fill="url(#fg)"/>
    <circle cx="54" cy="114" r="24" fill="url(#fg)"/>
    <circle cx="38" cy="66" r="24" fill="url(#fg)"/>
    <circle cx="80" cy="80" r="23" fill="${center}" stroke="#b45309" stroke-width="2"/>
    <circle cx="72" cy="76" r="3" fill="#1e293b"/><circle cx="88" cy="76" r="3" fill="#1e293b"/>
    <path d="M72 86 Q80 93 88 86" stroke="#1e293b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  `);
}

function richCritterSvg(kind: "bunny" | "panda" | "bear" | "owl" | "rocket" | "rainbow"): string {
  if (kind === "bunny") {
    return svgUri(`
      <ellipse cx="58" cy="40" rx="14" ry="34" fill="#ffffff" stroke="#94a3b8" stroke-width="3"/>
      <ellipse cx="102" cy="40" rx="14" ry="34" fill="#ffffff" stroke="#94a3b8" stroke-width="3"/>
      <ellipse cx="58" cy="42" rx="7" ry="22" fill="#fda4af"/>
      <ellipse cx="102" cy="42" rx="7" ry="22" fill="#fda4af"/>
      <circle cx="80" cy="96" r="44" fill="#ffffff" stroke="#94a3b8" stroke-width="3"/>
      <circle cx="64" cy="90" r="5.5" fill="#1e293b"/><circle cx="96" cy="90" r="5.5" fill="#1e293b"/>
      <circle cx="66" cy="88" r="2" fill="#ffffff"/><circle cx="98" cy="88" r="2" fill="#ffffff"/>
      <circle cx="50" cy="100" r="7" fill="#fda4af" opacity="0.8"/><circle cx="110" cy="100" r="7" fill="#fda4af" opacity="0.8"/>
      <polygon points="75,98 85,98 80,104" fill="#f43f5e"/>
      <path d="M70 110 Q80 118 90 110" stroke="#334155" stroke-width="3" fill="none" stroke-linecap="round"/>
    `);
  }
  if (kind === "panda") {
    return svgUri(`
      <circle cx="44" cy="44" r="18" fill="#1e293b"/><circle cx="116" cy="44" r="18" fill="#1e293b"/>
      <circle cx="80" cy="86" r="46" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
      <ellipse cx="60" cy="80" rx="12" ry="15" transform="rotate(-18 60 80)" fill="#1e293b"/>
      <ellipse cx="100" cy="80" rx="12" ry="15" transform="rotate(18 100 80)" fill="#1e293b"/>
      <circle cx="62" cy="78" r="4" fill="#ffffff"/><circle cx="98" cy="78" r="4" fill="#ffffff"/>
      <circle cx="50" cy="96" r="7" fill="#fda4af" opacity="0.75"/><circle cx="110" cy="96" r="7" fill="#fda4af" opacity="0.75"/>
      <ellipse cx="80" cy="94" rx="7" ry="5" fill="#1e293b"/>
      <path d="M70 105 Q80 112 90 105" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/>
    `);
  }
  if (kind === "rocket") {
    return svgUri(`
      <circle cx="80" cy="80" r="68" fill="#eef2ff" stroke="#4f46e5" stroke-width="3"/>
      <path d="M54 94 L38 118 L64 110 Z" fill="#ef4444"/><path d="M106 94 L122 118 L96 110 Z" fill="#ef4444"/>
      <path d="M80 24 C104 46 106 86 94 112 H66 C54 86 56 46 80 24 Z" fill="#f8fafc" stroke="#312e81" stroke-width="3"/>
      <path d="M68 42 C74 30 86 30 92 42 Z" fill="#ef4444"/>
      <circle cx="80" cy="68" r="14" fill="#38bdf8" stroke="#1d4ed8" stroke-width="3"/>
      <path d="M70 112 L80 134 L90 112 Z" fill="#f59e0b"/>
    `);
  }
  if (kind === "rainbow") {
    return svgUri(`
      <path d="M26 112 A54 54 0 0 1 134 112" stroke="#ef4444" stroke-width="10" fill="none"/>
      <path d="M36 112 A44 44 0 0 1 124 112" stroke="#facc15" stroke-width="10" fill="none"/>
      <path d="M46 112 A34 34 0 0 1 114 112" stroke="#22c55e" stroke-width="10" fill="none"/>
      <path d="M56 112 A24 24 0 0 1 104 112" stroke="#3b82f6" stroke-width="10" fill="none"/>
      <circle cx="34" cy="112" r="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/><circle cx="50" cy="108" r="14" fill="#ffffff"/>
      <circle cx="126" cy="112" r="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/><circle cx="110" cy="108" r="14" fill="#ffffff"/>
    `);
  }
  if (kind === "owl") {
    return svgUri(`
      <ellipse cx="80" cy="88" rx="44" ry="48" fill="#d97706" stroke="#78350f" stroke-width="3"/>
      <ellipse cx="80" cy="104" rx="28" ry="26" fill="#fef3c7"/>
      <circle cx="62" cy="70" r="16" fill="#ffffff" stroke="#78350f" stroke-width="2.5"/>
      <circle cx="98" cy="70" r="16" fill="#ffffff" stroke="#78350f" stroke-width="2.5"/>
      <circle cx="64" cy="70" r="6" fill="#1e293b"/><circle cx="96" cy="70" r="6" fill="#1e293b"/>
      <polygon points="74,80 86,80 80,90" fill="#f59e0b"/>
      <path d="M36 42 L56 54 L46 66 Z" fill="#b45309"/><path d="M124 42 L104 54 L114 66 Z" fill="#b45309"/>
    `);
  }
  // bear
  return svgUri(`
    <circle cx="44" cy="48" r="17" fill="#d97706"/><circle cx="116" cy="48" r="17" fill="#d97706"/>
    <circle cx="44" cy="48" r="9" fill="#fde68a"/><circle cx="116" cy="48" r="9" fill="#fde68a"/>
    <circle cx="80" cy="86" r="44" fill="#f59e0b"/>
    <ellipse cx="80" cy="96" rx="18" ry="14" fill="#fef3c7"/>
    <circle cx="64" cy="76" r="5" fill="#1e293b"/><circle cx="96" cy="76" r="5" fill="#1e293b"/>
    <ellipse cx="80" cy="91" rx="6" ry="4.5" fill="#1e293b"/>
    <path d="M72 100 Q80 107 88 100" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/>
  `);
}

export const BUILT_IN_ASSETS: ArtAsset[] = [
  // Studio Edition — High-resolution commercial stationery illustrations
  { id: "rainbow-unicorn", name: "Rainbow Unicorn", category: "Cartoon", builtIn: true, src: "/art/rainbow-unicorn.png" },
  { id: "teddy-daisies", name: "Daisy Teddy Bear", category: "Animals", builtIn: true, src: "/art/teddy-daisies.png" },
  { id: "lotus-temple", name: "Lotus Temple", category: "Nature", builtIn: true, src: "/art/lotus-temple.png" },
  { id: "school-bus", name: "School Bus Boy", category: "School", builtIn: true, src: "/art/school-bus.png" },
  { id: "book-buddy", name: "Book Buddy Girl", category: "School", builtIn: true, src: "/art/book-buddy.png" },
  { id: "gingham-bunny", name: "Gingham Bunny", category: "Animals", builtIn: true, src: "/art/gingham-bunny.png" },
  { id: "rose-princess", name: "Rose Fairy Princess", category: "Cartoon", builtIn: true, src: "/art/rose-princess.png" },
  { id: "space-astronaut", name: "Space Astronaut", category: "Space", builtIn: true, src: "/art/space-astronaut.png" },
  { id: "football-hero", name: "Football Hero", category: "Sports", builtIn: true, src: "/art/football-hero.png" },
  { id: "royal-castle-cover", name: "Royal Castle Palace", category: "Cartoon", builtIn: true, src: "/art/royal-castle-cover.jpg" },
  { id: "forest-explorer-cover", name: "Forest Explorer", category: "Nature", builtIn: true, src: "/art/forest-explorer-cover.jpg" },
  { id: "ocean-learning-cover", name: "Ocean Reef Learning", category: "Nature", builtIn: true, src: "/art/ocean-learning-cover.jpg" },

  // Cartoon — Real AI-generated transparent PNG illustrations + crisp vector critters
  { id: "stitch-cute", name: "Stitch Blue Buddy", category: "Cartoon", builtIn: true, src: "/art/stitch-cute.png" },
  { id: "labubu-elf", name: "Woodland Bunny Elf", category: "Cartoon", builtIn: true, src: "/art/labubu-elf.png" },
  { id: "moon-cat", name: "Moonlight Cat", category: "Cartoon", builtIn: true, src: "/art/moon-cat.png" },
  { id: "maple-mage", name: "Maple Mage Bear", category: "Cartoon", builtIn: true, src: "/art/maple-mage.png" },
  { id: "coral-axolotl", name: "Coral Reef Axolotl", category: "Cartoon", builtIn: true, src: "/art/coral-axolotl.png" },
  { id: "princess-kitty", name: "Princess Pink Kitty", category: "Cartoon", builtIn: true, src: "/art/princess-kitty.png" },
  { id: "penguin-pals", name: "Penguin Pals", category: "Cartoon", builtIn: true, src: "/art/penguin-pals.png" },
  { id: "ocean-alien", name: "Ocean Dream Buddy", category: "Cartoon", builtIn: true, src: "/art/stitch-cute.png" },
  { id: "fairy-bunny", name: "Fairy Wishes Bunny", category: "Cartoon", builtIn: true, src: "/art/labubu-elf.png" },
  { id: "santa-jolly", name: "Jolly Holiday Bear", category: "Cartoon", builtIn: true, src: "/art/maple-mage.png" },
  { id: "robot-buddy", name: "Robot Scholar", category: "Cartoon", builtIn: true, src: richSubjectArt("ict") },
  { id: "dino-pal", name: "Happy Scholar Bear", category: "Cartoon", builtIn: true, src: richCritterSvg("bear") },

  // Animals
  { id: "tiger-trail", name: "Tiger Cub", category: "Animals", builtIn: true, src: "/art/tiger-trail.png" },
  { id: "woodland-hedgehog", name: "Woodland Hedgehog", category: "Animals", builtIn: true, src: "/art/woodland-hedgehog.png" },
  { id: "bunny-meadow", name: "Meadow Bunny", category: "Animals", builtIn: true, src: richCritterSvg("bunny") },
  { id: "bamboo-panda", name: "Bamboo Panda", category: "Animals", builtIn: true, src: richCritterSvg("panda") },
  { id: "honey-bear", name: "Honey Bear", category: "Animals", builtIn: true, src: richCritterSvg("bear") },
  { id: "owl-wise", name: "Wise Owl", category: "Animals", builtIn: true, src: richCritterSvg("owl") },
  { id: "rainbow-kitten", name: "Rainbow Kitten", category: "Animals", builtIn: true, src: "/art/princess-kitty.png" },
  { id: "little-elephant", name: "Moon Kitty", category: "Animals", builtIn: true, src: "/art/moon-cat.png" },

  // Flowers
  { id: "rose-garden", name: "Rose Garden", category: "Flowers", builtIn: true, src: "/art/rose-garden.png" },
  { id: "daisy-bloom", name: "Sunny Daisy", category: "Flowers", builtIn: true, src: richFlowerSvg("#ffffff", "#e2e8f0", "#f59e0b") },
  { id: "lavender-petal", name: "Lavender Blossom", category: "Flowers", builtIn: true, src: richFlowerSvg("#d8b4fe", "#a855f7", "#fde047") },
  { id: "lotus-pink", name: "Lotus Flower", category: "Flowers", builtIn: true, src: richFlowerSvg("#fbcfe8", "#f472b6", "#fde047") },
  { id: "sunflower-bright", name: "Bright Sunflower", category: "Flowers", builtIn: true, src: richFlowerSvg("#fef08a", "#facc15", "#78350f") },
  { id: "mint-flora", name: "Mint Blossom", category: "Flowers", builtIn: true, src: richFlowerSvg("#a7f3d0", "#34d399", "#fef08a") },

  // Nature
  { id: "rainbow-arch", name: "Rainbow Cloud", category: "Nature", builtIn: true, src: richCritterSvg("rainbow") },
  { id: "ocean-wave", name: "World Ocean", category: "Nature", builtIn: true, src: richSubjectArt("globe") },
  { id: "forest-pine", name: "Forest Hedgehog", category: "Nature", builtIn: true, src: "/art/woodland-hedgehog.png" },
  { id: "maple-leaf", name: "Autumn Bear", category: "Nature", builtIn: true, src: "/art/maple-mage.png" },

  // School
  { id: "open-book", name: "Open Book", category: "School", builtIn: true, src: richSubjectArt("book") },
  { id: "paint-palette", name: "Art Palette", category: "School", builtIn: true, src: richSubjectArt("art") },
  { id: "globe-earth", name: "World Globe", category: "School", builtIn: true, src: richSubjectArt("globe") },
  { id: "microscope-lab", name: "Science Lab", category: "School", builtIn: true, src: richSubjectArt("science") },
  { id: "laptop-ict", name: "ICT Computer", category: "School", builtIn: true, src: richSubjectArt("ict") },
  { id: "music-note", name: "Music Notes", category: "School", builtIn: true, src: richSubjectArt("music") },

  // Space
  { id: "rocket-ship", name: "Space Rocket", category: "Space", builtIn: true, src: richCritterSvg("rocket") },
  { id: "astronaut-pilot", name: "Space Kitty", category: "Space", builtIn: true, src: "/art/moon-cat.png" },

  // Vehicles (Real AI PNGs + Rich Vector Art)
  { id: "flower-scooter", name: "Flower Scooter", category: "Vehicles", builtIn: true, src: "/art/flower-scooter.png" },
  { id: "cement-mixer", name: "Cement Mixer", category: "Vehicles", builtIn: true, src: "/art/cement-mixer.png" },
  { id: "map-van", name: "Map Delivery Van", category: "Vehicles", builtIn: true, src: "/art/map-van.png" },
  { id: "harvest-tractor", name: "Harvest Tractor", category: "Vehicles", builtIn: true, src: richVehicleSvg("tractor", "#16a34a", "#facc15") },
  { id: "city-taxi", name: "City Taxi", category: "Vehicles", builtIn: true, src: richVehicleSvg("taxi", "#facc15", "#1e293b") },
  { id: "lighthouse-boat", name: "Lighthouse Sailboat", category: "Vehicles", builtIn: true, src: richVehicleSvg("sailboat", "#ef4444", "#38bdf8") },

  // Subject badges (Real Studio Die-Cut Vinyl Illustrations)
  { id: "subj-buddhism", name: "Buddhism Badge", category: "Subjects", builtIn: true, src: "/art/subj-buddhism.png" },
  { id: "subj-sinhala", name: "Sinhala Badge", category: "Subjects", builtIn: true, src: "/art/subj-sinhala.png" },
  { id: "subj-maths", name: "Mathematics Badge", category: "Subjects", builtIn: true, src: "/art/subj-maths.png" },
  { id: "subj-science", name: "Science Badge", category: "Subjects", builtIn: true, src: "/art/subj-science.png" },
  { id: "subj-history", name: "History Badge", category: "Subjects", builtIn: true, src: "/art/subj-history.png" },
  { id: "subj-english", name: "English Badge", category: "Subjects", builtIn: true, src: "/art/subj-english.png" },
  { id: "subj-ict", name: "ICT Badge", category: "Subjects", builtIn: true, src: "/art/subj-ict.png" },
  { id: "subj-art", name: "Art Badge", category: "Subjects", builtIn: true, src: "/art/subj-art.png" },
  { id: "subj-music", name: "Music Badge", category: "Subjects", builtIn: true, src: "/art/subj-music.png" },
  { id: "subj-health", name: "Health & P.E. Badge", category: "Subjects", builtIn: true, src: "/art/subj-health.png" },
  { id: "subj-civic", name: "Civic Education Badge", category: "Subjects", builtIn: true, src: "/art/subj-civic.png" },
  { id: "subj-geography", name: "Geography Badge", category: "Subjects", builtIn: true, src: "/art/subj-geography.png" },
  { id: "subj-environment", name: "Environment Badge", category: "Subjects", builtIn: true, src: "/art/subj-environment.png" },
  { id: "subj-dance", name: "Dance Badge", category: "Subjects", builtIn: true, src: "/art/subj-dance.png" },
  { id: "subj-tamil", name: "Tamil Badge", category: "Subjects", builtIn: true, src: "/art/subj-tamil.png" },
  { id: "subj-sports", name: "Sports Badge", category: "Subjects", builtIn: true, src: "/art/football-hero.png" },
  { id: "subj-agriculture", name: "Agriculture Badge", category: "Subjects", builtIn: true, src: "/art/subj-agriculture.png" },
  { id: "subj-drama", name: "Drama Badge", category: "Subjects", builtIn: true, src: "/art/subj-drama.png" },
  { id: "subj-commerce", name: "Commerce Badge", category: "Subjects", builtIn: true, src: "/art/subj-commerce.png" },
];
