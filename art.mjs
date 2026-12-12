// Detailed SVG art for the Odin vs Zeus arena, props and text overlays.
// Canvas: 1080x1920 (vertical 9:16). Flat 2D style, thick black outlines.
export const INK = "#241f2e";
export const GOLD = "#c9a227";
export const YELLOW = "#ffd23f";
export const ORANGE = "#ff9d00";

const rune = (x, y, s, color, rot = 0) =>
  `<g stroke="${color}" stroke-width="${3 * s}" stroke-linecap="round" fill="none" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
     <path d="M0 -16 L0 16 M0 -8 L8 -16 M0 -8 L-8 -16"/>
   </g>`;

export function arenaSVG(cracked = false) {
  const crack = cracked ? `
  <polyline points="540,1240 505,1380 555,1520 510,1680 545,1800 520,1920" fill="none" stroke="#221f28" stroke-width="14" stroke-linejoin="round"/>
  <polyline points="540,1240 505,1380 555,1520 510,1680 545,1800 520,1920" fill="none" stroke="#7d6a4a" stroke-width="3" stroke-linejoin="round" opacity="0.7"/>
  <polyline points="505,1380 430,1420 380,1500" fill="none" stroke="#221f28" stroke-width="8"/>
  <polyline points="555,1520 640,1560 700,1640" fill="none" stroke="#221f28" stroke-width="8"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#160b2e"/><stop offset="0.45" stop-color="#3b2364"/>
    <stop offset="0.75" stop-color="#5a2f7a"/><stop offset="1" stop-color="#2c1848"/>
  </linearGradient>
  <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6a6774"/><stop offset="1" stop-color="#4a4753"/>
  </linearGradient>
  <radialGradient id="vig" cx="0.5" cy="0.45" r="0.85">
    <stop offset="0.55" stop-color="#0a0614" stop-opacity="0"/>
    <stop offset="1" stop-color="#0a0614" stop-opacity="0.55"/>
  </radialGradient>
</defs>
<rect width="1080" height="1260" fill="url(#sky)"/>
<circle cx="830" cy="210" r="72" fill="#f5ead0" opacity="0.95"/>
<circle cx="805" cy="190" r="14" fill="#d9c9a3" opacity="0.8"/>
<circle cx="850" cy="235" r="10" fill="#d9c9a3" opacity="0.8"/>
<g fill="#241640">
  <ellipse cx="180" cy="180" rx="220" ry="55"/><ellipse cx="330" cy="150" rx="180" ry="48"/>
  <ellipse cx="700" cy="330" rx="260" ry="60"/><ellipse cx="880" cy="300" rx="190" ry="50"/>
  <ellipse cx="120" cy="420" rx="200" ry="50"/><ellipse cx="950" cy="520" rx="210" ry="55"/>
</g>
<g fill="#33215c">
  <ellipse cx="220" cy="205" rx="180" ry="38"/><ellipse cx="730" cy="355" rx="210" ry="40"/>
  <ellipse cx="950" cy="545" rx="170" ry="38"/>
</g>
<g fill="#4a2f6e">
  <ellipse cx="240" cy="225" rx="130" ry="22"/><ellipse cx="750" cy="375" rx="150" ry="24"/>
</g>
<polyline points="180,60 150,140 175,130 140,230 165,225 190,300" fill="none" stroke="#ffe97a" stroke-width="6" stroke-linejoin="round" opacity="0.9"/>
<polyline points="180,60 150,140 175,130 140,230 165,225 190,300" fill="none" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
<polyline points="900,120 880,190 905,180 875,270" fill="none" stroke="#ffe97a" stroke-width="5" stroke-linejoin="round" opacity="0.7"/>
<g>
  <polygon points="60,1250 150,980 240,1250" fill="#120d24"/>
  <polygon points="120,1250 200,1020 280,1250" fill="#171029"/>
  <polygon points="0,1250 60,1080 130,1250" fill="#120d24"/>
</g>
<g stroke="#3a3a44" stroke-width="3" fill="#6f6f78">
  <path d="M60 1250 L62 1010 Q62 970 95 968 L128 970 Q158 972 158 1010 L160 1250 Z"/>
  <path d="M210 1250 L212 960 Q212 920 245 918 L278 920 Q308 922 308 960 L310 1250 Z"/>
  <path d="M330 1250 L332 1040 Q332 1005 360 1003 L388 1005 Q414 1007 414 1040 L416 1250 Z"/>
</g>
<g stroke="#454550" stroke-width="2" fill="none">
  <path d="M95 1000 L95 1200 M128 1000 L128 1200"/>
  <path d="M245 950 L245 1200 M278 950 L278 1200"/>
  <path d="M360 1035 L360 1200 M388 1035 L388 1200"/>
</g>
${rune(110, 1080, 1.1, "#2e2e38")}${rune(262, 1060, 1.2, "#8a6d1a")}${rune(262, 1150, 1, "#2e2e38")}${rune(375, 1120, 1.1, "#8a6d1a")}
<g>
  <rect x="880" y="820" width="120" height="430" fill="#cfc8bd" stroke="${INK}" stroke-width="4"/>
  <g stroke="#a89f90" stroke-width="3"><path d="M905 830 L905 1240 M930 830 L930 1240 M955 830 L955 1240 M980 830 L980 1240"/></g>
  <rect x="860" y="780" width="160" height="42" fill="#ddd5c6" stroke="${INK}" stroke-width="4"/>
  <circle cx="880" cy="800" r="14" fill="#ddd5c6" stroke="${INK}" stroke-width="3"/>
  <circle cx="1000" cy="800" r="14" fill="#ddd5c6" stroke="${INK}" stroke-width="3"/>
  <rect x="855" y="1240" width="170" height="26" fill="#bfb6a6" stroke="${INK}" stroke-width="4"/>
  <rect x="848" y="1266" width="184" height="24" fill="#a89f90" stroke="${INK}" stroke-width="4"/>
  <path d="M700 1250 L704 1080 L760 1060 L764 1250 Z" fill="#cfc8bd" stroke="${INK}" stroke-width="4"/>
  <path d="M690 1250 L770 1250 L780 1290 L680 1290 Z" fill="#bfb6a6" stroke="${INK}" stroke-width="4"/>
  <polygon points="700,1080 760,1060 745,1030 715,1035" fill="#ddd5c6" stroke="${INK}" stroke-width="3"/>
  <polygon points="620,1290 700,1290 690,1330 610,1330" fill="#bfb6a6" stroke="${INK}" stroke-width="3"/>
  <polygon points="820,1330 900,1330 890,1365 810,1365" fill="#a89f90" stroke="${INK}" stroke-width="3"/>
</g>
<rect y="1250" width="1080" height="670" fill="url(#ground)"/>
<g stroke="#43414b" stroke-width="4">
  <path d="M0 1420 L1080 1400 M0 1590 L1080 1610 M0 1760 L1080 1740"/>
  <path d="M270 1250 L260 1920 M540 1250 L550 1920 M810 1250 L800 1920"/>
</g>
<g fill="#5c5a66"><polygon points="0,1250 270,1250 260,1420 0,1420"/><polygon points="540,1250 810,1250 800,1420 550,1420"/></g>
<g fill="#63616d"><polygon points="270,1420 540,1420 550,1590 260,1590"/><polygon points="810,1590 1080,1610 1080,1740 800,1740"/></g>
<ellipse cx="540" cy="1560" rx="390" ry="95" fill="none" stroke="${GOLD}" stroke-width="6" opacity="0.55"/>
<ellipse cx="540" cy="1560" rx="330" ry="75" fill="none" stroke="${GOLD}" stroke-width="3" opacity="0.35"/>
<g stroke="#2c2a31" stroke-width="5" fill="none" stroke-linejoin="round">
  <polyline points="120,1500 200,1560 180,1640 260,1700"/>
  <polyline points="900,1480 850,1560 880,1660 820,1720"/>
  <polyline points="420,1800 480,1840 460,1900"/>
</g>
${crack}
<g fill="#7a7683"><polygon points="640,1370 680,1360 690,1385 650,1392"/><polygon points="180,1330 215,1325 220,1345 185,1350"/><polygon points="880,1800 920,1790 930,1812 890,1818"/></g>
<rect width="1080" height="1920" fill="url(#vig)"/>
</svg>`;
}

// ---- Props (drawn in their own local space, origin = grip/centre) ----
// Grip at the origin: dark leather wrap + gold rings exactly where the hand
// anchor sits (grab fit point [0,0]), so the hand visibly closes on the shaft.
export const GUNGNIR = `<g>
<rect x="-6" y="-250" width="12" height="440" rx="4" fill="#c9a227" stroke="${INK}" stroke-width="3"/>
<rect x="-9" y="-24" width="18" height="48" rx="5" fill="#5a3a1a" stroke="${INK}" stroke-width="3"/>
<path d="M-9 -12 L9 -20 M-9 0 L9 -8 M-9 12 L9 4 M-9 24 L9 16" stroke="#c9a227" stroke-width="3" fill="none"/>
<rect x="-10" y="-30" width="20" height="7" rx="3" fill="#f6c543" stroke="${INK}" stroke-width="2"/>
<rect x="-10" y="23" width="20" height="7" rx="3" fill="#f6c543" stroke="${INK}" stroke-width="2"/>
<rect x="-6" y="-120" width="12" height="16" fill="#8a6d1a"/>
<rect x="-6" y="30" width="12" height="16" fill="#8a6d1a"/>
<rect x="-10" y="-238" width="20" height="10" rx="3" fill="#8a6d1a" stroke="${INK}" stroke-width="2"/>
<rect x="-10" y="176" width="20" height="10" rx="3" fill="#8a6d1a" stroke="${INK}" stroke-width="2"/>
<path d="M0 -330 C-26 -300 -24 -262 0 -238 C24 -262 26 -300 0 -330 Z" fill="#dfe3ea" stroke="${INK}" stroke-width="3"/>
<path d="M0 -322 L0 -246" stroke="#9aa2b0" stroke-width="3"/>
<path d="M-14 -310 C-10 -292 -8 -272 -4 -252" stroke="#9aa2b0" stroke-width="2" fill="none"/>
<path d="M14 -310 C10 -292 8 -272 4 -252" stroke="#9aa2b0" stroke-width="2" fill="none"/>
<path d="M0 190 L-10 230 L0 218 L10 230 Z" fill="#8a6d1a" stroke="${INK}" stroke-width="2.5"/>
</g>`;

// Grip at the origin: bright core where Zeus's hand anchor closes on it.
export const BOLT = `<g>
<circle r="105" fill="${YELLOW}" opacity="0.18"/>
<circle r="30" fill="#ffffff" opacity="0.55"/>
<polygon points="10,-95 34,-30 16,-28 40,55 -6,-18 10,-20 -14,-95" fill="${YELLOW}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<polygon points="10,-80 24,-35 12,-33 26,35 0,-12 10,-14 -2,-80" fill="#ffffff" opacity="0.85"/>
<polyline points="34,-30 62,-10 78,-34" fill="none" stroke="${YELLOW}" stroke-width="6" stroke-linecap="round"/>
<polyline points="-14,-95 -40,-70 -58,-88" fill="none" stroke="${YELLOW}" stroke-width="6" stroke-linecap="round"/>
<polyline points="40,55 66,72 84,56" fill="none" stroke="${YELLOW}" stroke-width="6" stroke-linecap="round"/>
<polyline points="-6,-18 -34,4 -52,-12" fill="none" stroke="${YELLOW}" stroke-width="6" stroke-linecap="round"/>
</g>`;

// Águia de Zeus (asa aberta, bico dourado, olho) — prop de S01/S05.
export const EAGLE = `<g>
<path d="M-70,-10 C-30,-70 30,-70 70,-10 C40,10 10,20 0,18 C-10,20 -40,10 -70,-10 Z" fill="#8a6d3a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M-70,-10 L-95,-35 L-60,-5 Z" fill="#6b532a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M70,-10 L95,-35 L60,-5 Z" fill="#6b532a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-25,-45 L-15,-25 M0,-52 L0,-30 M25,-45 L15,-25" stroke="#6b532a" stroke-width="3" fill="none"/>
<circle cx="0" cy="0" r="22" fill="#f5f2ea" stroke="${INK}" stroke-width="4"/>
<circle cx="7" cy="-4" r="4" fill="#111111"/>
<polygon points="20,-4 38,2 20,8" fill="#c9a227" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-14,14 Q0,26 14,14" stroke="#c9a227" stroke-width="4" fill="none"/>
</g>`;

// Flame (orange outer, yellow inner) and white lightning bolt, centred on origin —
// used as props in S01, flanking the title and beside the VS (reference style).
export const FLAME = `<g>
<path d="M0,-75 C28,-30 40,0 32,42 C27,62 13,75 0,75 C-13,75 -27,62 -32,42 C-40,0 -28,-30 0,-75 Z" fill="#ff9d00" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M0,-30 C16,-5 22,12 17,35 C14,48 6,55 0,55 C-6,55 -14,48 -17,35 C-22,12 -16,-5 0,-30 Z" fill="#ffd23f"/>
</g>`;
export const BOLT_WHITE = `<g>
<polygon points="10,-60 -25,10 -5,10 -15,60 25,-10 5,-10 15,-60" fill="#ffffff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
</g>`;

export const SHIELD = `<g>
<circle r="95" fill="#2e4a7f" stroke="${INK}" stroke-width="5"/>
<circle r="95" fill="none" stroke="#1d2f5e" stroke-width="10"/>
<g stroke="#4a6bb0" stroke-width="3"><path d="M-95 0 L95 0 M0 -95 L0 95 M-67 -67 L67 67 M67 -67 L-67 67"/></g>
<circle r="30" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>
<circle r="12" fill="#1d2f5e" stroke="${INK}" stroke-width="3"/>
<circle r="76" fill="none" stroke="#7fd4ff" stroke-width="4" opacity="0.85"/>
${rune(-54, -54, 1.1, "#f6c543", -45)}${rune(0, -76, 1.1, "#7fd4ff", 0)}${rune(54, -54, 1.1, "#f6c543", 45)}
${rune(-76, 0, 1.1, "#7fd4ff", -90)}${rune(76, 0, 1.1, "#f6c543", 90)}
${rune(-54, 54, 1.1, "#f6c543", -135)}${rune(0, 76, 1.1, "#7fd4ff", 180)}${rune(54, 54, 1.1, "#f6c543", 135)}
</g>`;

export const SPHERE = `<g>
<circle r="130" fill="${YELLOW}" opacity="0.25"/>
<circle r="105" fill="${YELLOW}" opacity="0.45"/>
<circle r="80" fill="#fff3b0"/>
<circle r="55" fill="#ffffff"/>
<g stroke="${YELLOW}" stroke-width="7" stroke-linecap="round" fill="none">
  <polyline points="-95,-40 -60,-10 -80,30"/>
  <polyline points="90,-50 60,-5 85,25"/>
  <polyline points="-20,95 0,60 25,90"/>
  <polyline points="-40,-100 -15,-65 -38,-38"/>
  <polyline points="45,-95 28,-58 55,-30"/>
  <polyline points="-105,55 -70,42 -88,12"/>
  <polyline points="105,60 72,45 92,15"/>
</g>
<g stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" fill="none">
  <polyline points="-70,-70 -38,-38 -58,-8"/>
  <polyline points="70,-75 42,-40 66,-12"/>
  <polyline points="0,105 -8,68 18,42"/>
</g>
</g>`;

// Zeus storm cloud: dark swirling cluster with yellow cracks, centred on the
// origin so rotation tracks read as the cloud turning above him.
export const STORM_CLOUD = `<g>
<circle cx="-105" cy="8" r="62" fill="#2c1a4d" stroke="${INK}" stroke-width="5"/>
<circle cx="105" cy="4" r="66" fill="#2c1a4d" stroke="${INK}" stroke-width="5"/>
<circle cx="-45" cy="-28" r="72" fill="#33215c" stroke="${INK}" stroke-width="5"/>
<circle cx="48" cy="-34" r="76" fill="#3b2364" stroke="${INK}" stroke-width="5"/>
<circle cx="0" cy="-58" r="58" fill="#452a73" stroke="${INK}" stroke-width="5"/>
<ellipse cx="0" cy="34" rx="168" ry="40" fill="#241640"/>
<path d="M-140 22 C-80 -2 -25 34 40 14 C85 0 125 18 155 8" fill="none" stroke="#5a2f7a" stroke-width="7" stroke-linecap="round"/>
<path d="M-95 -48 C-45 -68 15 -44 65 -60" fill="none" stroke="#6a3f8f" stroke-width="6" stroke-linecap="round"/>
<polyline points="-70,44 -92,82 -70,76 -98,120" fill="none" stroke="${YELLOW}" stroke-width="7" stroke-linejoin="round"/>
<polyline points="-70,44 -92,82 -70,76 -98,120" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>
<polyline points="58,40 38,74 60,68 34,108" fill="none" stroke="${YELLOW}" stroke-width="6" stroke-linejoin="round"/>
<polyline points="128,26 112,56 130,52 110,84" fill="none" stroke="${YELLOW}" stroke-width="5" stroke-linejoin="round" opacity="0.85"/>
</g>`;

export const DUST = `<g fill="#9a97a3">
<ellipse cx="-90" cy="10" rx="70" ry="34" opacity="0.85"/>
<ellipse cx="0" cy="-16" rx="90" ry="44" opacity="0.9"/>
<ellipse cx="95" cy="8" rx="66" ry="30" opacity="0.85"/>
<ellipse cx="-40" cy="28" rx="60" ry="26" opacity="0.7"/>
<ellipse cx="50" cy="30" rx="58" ry="24" opacity="0.7"/>
</g>`;

// ---- Text overlays ----
export function bigText(lines, { y = 500, size = 110, gap = 130, fill = YELLOW, stroke = "#111111", sw = 12 } = {}) {
  const ts = lines.map((t, i) =>
    `<text x="540" y="${y + i * gap}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="${size}" font-weight="900" letter-spacing="2" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round">${t}</text>`).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${ts}</svg>`;
}

export function meter(pct) {
  const w = Math.round(480 * pct / 100);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<text x="540" y="64" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="34" font-weight="900" letter-spacing="6" fill="#ffffff" stroke="#111111" stroke-width="7" paint-order="stroke">RAIO</text>
<rect x="290" y="82" width="500" height="36" rx="18" fill="#000000" opacity="0.55" stroke="#ffffff" stroke-width="4"/>
<rect x="298" y="90" width="${w}" height="20" rx="10" fill="${YELLOW}"/>
<text x="810" y="112" font-family="DejaVu Sans, sans-serif" font-size="28" font-weight="900" fill="${YELLOW}" stroke="#111111" stroke-width="6" paint-order="stroke">${pct}%</text>
</svg>`;
}

function sunburst(cx, cy, r, n, color) {
  let s = "";
  for (let i = 0; i < n; i += 2) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 0.55) / n) * Math.PI * 2;
    s += `<polygon points="${cx},${cy} ${(cx + Math.cos(a0) * r).toFixed(0)},${(cy + Math.sin(a0) * r).toFixed(0)} ${(cx + Math.cos(a1) * r).toFixed(0)},${(cy + Math.sin(a1) * r).toFixed(0)}" fill="${color}"/>`;
  }
  return s;
}
const goldGradDef = `<linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="0.55" stop-color="#F6C543"/><stop offset="1" stop-color="#F0A81C"/></linearGradient>`;
const silverGradDef = `<linearGradient id="silverGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9D2DC"/></linearGradient>`;
const vigDef = `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.35"/></radialGradient>`;

// VS card copied from the @roletadofolcloreofc reference frames (see ref-frames/).
// Protector on TOP in GREEN, hunter BELOW in RED, torn DIAGONAL split,
// giant silver VS crossing the diagonal, yellow tip strip below it.
// Split in two layers so the VS/strip sit ABOVE the actors (they cover Odin
// and Zeus's forehead, like the original); names/tags of the hunter are on top too.
export function vsCardBG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>${goldGradDef}${vigDef}
<clipPath id="greenClip"><polygon points="0,0 1080,0 1080,720 0,1210"/></clipPath>
<clipPath id="redClip"><polygon points="0,1210 1080,720 1080,1920 0,1920"/></clipPath>
</defs>
<polygon points="0,0 1080,0 1080,720 0,1210" fill="#45B877"/>
<g clip-path="url(#greenClip)">${sunburst(540, 420, 1500, 16, "#5CC98A")}</g>
<polygon points="0,1210 1080,720 1080,1920 0,1920" fill="#A81E2C"/>
<g clip-path="url(#redClip)">${sunburst(540, 1500, 1500, 16, "#C04050")}</g>
<polygon points="0,1196 1080,706 1080,734 0,1224" fill="#0d0d0d"/>
<polyline points="0,1210 1080,720" fill="none" stroke="#F6C543" stroke-width="5"/>
<g stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="170,1135 198,1108 178,1092 212,1066"/>
  <polyline points="510,990 538,963 518,947 552,921"/>
  <polyline points="850,845 878,818 858,802 892,776"/>
</g>
<text x="10" y="165" font-family="DejaVu Sans, sans-serif" font-size="170" font-weight="900" fill="url(#goldGrad)" stroke="#111111" stroke-width="15" paint-order="stroke" stroke-linejoin="round">ODIN</text>
<rect x="12" y="185" width="330" height="58" rx="10" fill="#0d3d24" opacity="0.6" stroke="#3CBF76" stroke-width="4"/>
<text x="177" y="226" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="38" font-weight="900" letter-spacing="1" fill="#3CBF76">BATALHA</text>
<g font-family="DejaVu Sans, sans-serif" font-weight="900" text-anchor="end" stroke="#111111" stroke-width="6" paint-order="stroke">
<text x="1070" y="330" font-size="52" fill="#F6C543">NÓRDICO</text>
<text x="1070" y="400" font-size="44" fill="#ffffff">• UM OLHO SÓ</text>
<text x="1070" y="460" font-size="44" fill="#ffffff">• LANÇA GUNGNIR</text>
<text x="1070" y="520" font-size="44" fill="#ffffff">• CORVOS</text>
<text x="1070" y="580" font-size="44" fill="#ffffff">• RUNAS</text>
</g>
<rect width="1080" height="1920" fill="url(#vig)"/>
</svg>`;
}

export function vsCardFG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>${goldGradDef}${silverGradDef}</defs>
<text x="1070" y="1845" text-anchor="end" font-family="DejaVu Sans, sans-serif" font-size="175" font-weight="900" fill="url(#goldGrad)" stroke="#111111" stroke-width="15" paint-order="stroke" stroke-linejoin="round">ZEUS</text>
<g font-family="DejaVu Sans, sans-serif" font-weight="900" stroke="#111111" stroke-width="6" paint-order="stroke">
<text x="10" y="1560" font-size="52" fill="#F6C543">GRÉCIA</text>
<text x="10" y="1630" font-size="44" fill="#ffffff">• RAIO</text>
<text x="10" y="1690" font-size="44" fill="#ffffff">• ÁGUIA</text>
<text x="10" y="1750" font-size="44" fill="#ffffff">• MONTE OLIMPO</text>
<text x="10" y="1810" font-size="40" fill="#ffffff">• NINGUÉM ESCAPA DO RAIO</text>
</g>
<rect x="828" y="1862" width="242" height="56" rx="10" fill="#F43E4D" stroke="#7A0A18" stroke-width="3"/>
<text x="949" y="1902" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="36" font-weight="900" fill="#ffffff">ZEUS VS ODIN</text>
</svg>`;
}

// VS gigante e faixa amarela como PROPS animáveis (v4: o cartão é animado,
// não parado) — o VS entra com slam em 1.4s e pulsa; a faixa desliza em 2.0s.
// Posições em coordenadas de cena (o prop é centrado na origem local).
export const VS_PROP = `<g>
<text x="0" y="120" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="360" font-weight="900" font-style="italic" letter-spacing="10" fill="#ffffff" stroke="#111111" stroke-width="26" paint-order="stroke" stroke-linejoin="round" transform="skewX(-6)">VS</text>
</g>`;
export const BANNER_PROP = `<g transform="rotate(-2)">
<rect x="-410" y="-65" width="820" height="130" rx="16" fill="#F6C543" stroke="#111111" stroke-width="6"/>
<text x="0" y="23" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="64" font-weight="900" fill="#111111">NÃO OLHE!</text>
</g>`;

// Individual card for Zeus, copied from medusa-cartao-individual-01.jpg:
// red card on top (character left, name/tags/powers right, PODER box),
// dark area below with "ZEUS VS ODIN / BATALHA DE DEUSES!" — no roulette in our video.
export function zeusCard() {
  const bar = (x, y, filled) => {
    let s = "";
    for (let i = 0; i < 10; i++) {
      const bx = x + i * 49;
      s += i < filled
        ? `<rect x="${bx}" y="${y}" width="42" height="26" rx="4" fill="#F43E4D" stroke="#111111" stroke-width="2"/>`
        : `<rect x="${bx}" y="${y}" width="42" height="26" rx="4" fill="#7A0A18" opacity="0.55" stroke="#F43E4D" stroke-width="2"/>`;
    }
    return s;
  };
  const row = (label, y, filled) =>
    `<text x="540" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="40" font-weight="900" fill="#ffffff" stroke="#111111" stroke-width="6" paint-order="stroke">${label}</text>${bar(540, y + 18, filled)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>${goldGradDef}${vigDef}</defs>
<rect width="1080" height="1000" fill="#A81E2C"/>
${sunburst(540, 300, 1300, 16, "#C04050")}
<rect x="0" y="0" width="1080" height="8" fill="#F6C543"/>
<rect x="800" y="30" width="250" height="56" rx="8" fill="#F6C543" stroke="#111111" stroke-width="3"/>
<text x="925" y="68" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="28" font-weight="900" fill="#111111">★ ESCOLHIDO ★</text>
<text x="540" y="210" font-family="DejaVu Sans, sans-serif" font-size="150" font-weight="900" fill="url(#goldGrad)" stroke="#111111" stroke-width="13" paint-order="stroke" stroke-linejoin="round">ZEUS</text>
<rect x="540" y="235" width="210" height="56" rx="8" fill="#F43E4D" stroke="#111111" stroke-width="3"/>
<text x="645" y="274" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="38" font-weight="900" fill="#111111">BATALHA</text>
<rect x="770" y="235" width="210" height="56" rx="8" fill="#F6C543" stroke="#111111" stroke-width="3"/>
<text x="875" y="274" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="38" font-weight="900" fill="#111111">GRÉCIA</text>
${row("RAIO", 360, 10)}
${row("ÁGUIA", 480, 9)}
${row("MONTE OLIMPO", 600, 8)}
${row("PACIÊNCIA", 720, 0)}
<rect x="540" y="820" width="500" height="120" rx="10" fill="#000000" stroke="#F43E4D" stroke-width="3"/>
<text x="565" y="865" font-family="DejaVu Sans, sans-serif" font-size="32" font-weight="900" fill="#F43E4D">PODER</text>
<text x="565" y="915" font-family="DejaVu Sans, sans-serif" font-size="38" fill="#ffffff">ninguém escapa do raio</text>
<rect y="1000" width="1080" height="920" fill="#171029"/>
<polygon points="60,1560 95,1470 130,1560 110,1560 110,1620 80,1620 80,1560" fill="#ff9d00" stroke="#111111" stroke-width="4"/>
<polygon points="72,1550 95,1500 118,1550 106,1550 106,1600 84,1600 84,1550" fill="#ffd23f"/>
<polygon points="70,1620 120,1620 110,1660 80,1660" fill="#5a3a1a" stroke="#111111" stroke-width="3"/>
<polygon points="950,1560 985,1470 1020,1560 1000,1560 1000,1620 970,1620 970,1560" fill="#ff9d00" stroke="#111111" stroke-width="4"/>
<polygon points="962,1550 985,1500 1008,1550 996,1550 996,1600 974,1600 974,1550" fill="#ffd23f"/>
<polygon points="960,1620 1010,1620 1000,1660 970,1660" fill="#5a3a1a" stroke="#111111" stroke-width="3"/>
<text x="540" y="1330" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="100" font-weight="900" fill="#ffffff" stroke="#111111" stroke-width="10" paint-order="stroke">ZEUS VS ODIN</text>
<text x="540" y="1470" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="84" font-weight="900" fill="#F6C543" stroke="#111111" stroke-width="10" paint-order="stroke">BATALHA DE DEUSES!</text>
<rect width="1080" height="1920" fill="url(#vig)"/>
</svg>`;
}

export function locationCard() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<rect width="1080" height="1920" fill="#160b2e" opacity="0.82"/>
<text x="540" y="850" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="118" font-weight="900" fill="${YELLOW}" stroke="#111111" stroke-width="12" paint-order="stroke">MONTE</text>
<text x="540" y="980" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="118" font-weight="900" fill="${YELLOW}" stroke="#111111" stroke-width="12" paint-order="stroke">OLIMPO</text>
<rect x="240" y="1040" width="600" height="8" fill="${GOLD}"/>
<text x="540" y="1140" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="58" font-weight="900" fill="#ffffff" stroke="#111111" stroke-width="8" paint-order="stroke">NOITE DE TEMPESTADE</text>
</svg>`;
}
