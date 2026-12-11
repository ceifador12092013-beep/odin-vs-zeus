// Custom detail injections on top of the cartoonCharacter() bases.
// All coordinates are the characters' local space (head centre ~ (12,-465),
// eye anchor (27,-460), mouth (23,-430), torso -398..-240, feet y=0).
import { readFileSync, writeFileSync } from "node:fs";

const INK = "#2b2238";
const GOLD = "#c9a227";
const GOLD_DARK = "#8a6d1a";
const WHITE = "#f5f2ea";

// ---- ODIN ----
// Eyepatch over his RIGHT eye = far eye in the 3/4 view (pupil cx ~36.5, cy -459.6),
// plus a strap across the face to the left edge of the head.
const PATCH = `
<ellipse cx="35" cy="-418" rx="11.5" ry="13.5" fill="#111118" stroke="${INK}" stroke-width="2.5"/>
<path d="M24 -420 L-48 -428" stroke="#111118" stroke-width="5" stroke-linecap="round" fill="none"/>`;
// Long white beard in strands, hanging from the chin over the chest.
const BEARD = `
<path d="M-18 -432 C-23 -400 -21 -368 -12 -344 C-5 -328 5 -320 15 -320 C27 -320 35 -334 37 -352 C39 -373 36 -403 33 -430 C27 -423 19 -419 11 -419 C1 -419 -11 -424 -18 -432 Z"
  fill="${WHITE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-8 -420 C-10 -395 -9 -365 -4 -340" stroke="#cfc8b8" stroke-width="2.5" fill="none"/>
<path d="M8 -420 C7 -392 8 -362 12 -336" stroke="#cfc8b8" stroke-width="2.5" fill="none"/>
<path d="M22 -421 C23 -396 24 -368 24 -344" stroke="#cfc8b8" stroke-width="2.5" fill="none"/>`;
// Gold belt + 3 geometric gold runes down the robe front.
const ROBE_TRIM = `
<rect x="-33" y="-260" width="68" height="15" rx="3" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>
<rect x="-4" y="-260" width="10" height="15" fill="${GOLD_DARK}" stroke="${INK}" stroke-width="2"/>
<g stroke="${GOLD}" stroke-width="4" stroke-linecap="round" fill="none">
  <path d="M-14 -300 L-14 -330 M-14 -322 L-6 -330 M-14 -322 L-22 -330"/>
  <path d="M2 -296 L2 -326 M2 -318 L10 -326 M2 -310 L10 -318"/>
  <path d="M18 -300 L18 -330 M18 -315 L26 -322 M18 -315 L10 -322"/>
</g>`;

const odin = JSON.parse(readFileSync("odin.toon.json", "utf8"));
for (const k of ["eye_open", "eye_wide", "eye_half", "eye_teary", "eye_shine", "eye_sparkle", "eye_closed", "eye_dead"]) {
  if (odin.art[k]) odin.art[k] += PATCH;
}
// v4: mais mechas na barba (5 fios + ponta afiada), brilho no olho esquerdo,
// aba larga do chapéu com faixa dourada e fivela, barra do manto e mais runas.
const BEARD_EXTRA = `
<path d="M-16 -430 C-20 -398 -18 -360 -10 -332" stroke="#cfc8b8" stroke-width="2.5" fill="none"/>
<path d="M16 -422 C18 -394 20 -362 18 -336" stroke="#cfc8b8" stroke-width="2.5" fill="none"/>
<path d="M0 -418 C0 -392 1 -360 3 -330" stroke="#e8e2d2" stroke-width="2" fill="none"/>
<path d="M-12 -344 L0 -312 L12 -344" fill="${WHITE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<circle cx="12" cy="-460" r="7" fill="#7ec8ff" opacity="0.9"/>
<circle cx="14" cy="-462" r="2.5" fill="#ffffff"/>`;
const HAT_BRIM = `
<ellipse cx="0" cy="-512" rx="72" ry="14" fill="#1d2f5e" stroke="${INK}" stroke-width="3"/>
<ellipse cx="0" cy="-514" rx="72" ry="10" fill="#24386e"/>
<rect x="-34" y="-540" width="68" height="14" rx="4" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>
<rect x="-7" y="-540" width="14" height="14" fill="${GOLD_DARK}" stroke="${INK}" stroke-width="2"/>`;
const ROBE_EXTRA = `
<g stroke="${GOLD}" stroke-width="4" stroke-linecap="round" fill="none">
  <path d="M-26 -300 L-26 -330 M-26 -315 L-18 -322 M-26 -315 L-34 -322"/>
  <path d="M26 -296 L26 -326 M26 -311 L34 -318 M26 -311 L18 -318"/>
</g>
<path d="M-36 -180 L36 -180" stroke="${GOLD}" stroke-width="5" fill="none"/>
<path d="M-30 -120 L-28 -60 M0 -120 L0 -55 M30 -120 L28 -60" stroke="#101a33" stroke-width="3" fill="none" opacity="0.7"/>`;
odin.art.over = (odin.art.over || "") + BEARD + ROBE_TRIM + BEARD_EXTRA + HAT_BRIM + ROBE_EXTRA;
writeFileSync("odin.toon.json", JSON.stringify(odin, null, 2));

// ---- ZEUS ----
// Laurel crown: gold band + leaves along the hairline, drawn over the hair front.
const leaves = [];
for (let i = 0; i <= 8; i++) {
  const t = i / 8;
  const x = -48 + t * 98;
  const y = -540 - Math.sin(t * Math.PI) * 13;
  const rot = -35 + t * 70;
  leaves.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="4.5" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.5" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
}
const CROWN = `
<path d="M-48 -538 Q0 -556 50 -540" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round"/>
${leaves.join("\n")}
<ellipse cx="-52" cy="-530" rx="8" ry="4" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.5" transform="rotate(-60 -52 -530)"/>
<ellipse cx="54" cy="-532" rx="8" ry="4" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.5" transform="rotate(60 54 -532)"/>`;
// Gold sash diagonal across the chest + waist band (toga trim).
const SASH = `
<path d="M-28 -388 L34 -252" stroke="${GOLD}" stroke-width="15" fill="none"/>
<path d="M-28 -388 L34 -252" stroke="${GOLD_DARK}" stroke-width="15" fill="none" opacity="0.25"/>
<rect x="-34" y="-262" width="70" height="13" rx="3" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>`;

const zeus = JSON.parse(readFileSync("zeus.toon.json", "utf8"));
zeus.art.hairFront = (zeus.art.hairFront || "") + CROWN;
// v4: bagas douradas no louro, cachos no cabelo, dobras da toga e barra dourada.
const LAUREL_EXTRA = `
<circle cx="-30" cy="-548" r="5" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.5"/>
<circle cx="0" cy="-556" r="5" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.5"/>
<circle cx="30" cy="-548" r="5" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.5"/>
<ellipse cx="-58" cy="-520" rx="8" ry="4" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.5" transform="rotate(-75 -58 -520)"/>
<ellipse cx="60" cy="-522" rx="8" ry="4" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.5" transform="rotate(75 60 -522)"/>`;
const TOGA_FOLDS = `
<path d="M-24 -380 C-20 -330 -22 -290 -18 -250" stroke="#d9d2c2" stroke-width="3" fill="none"/>
<path d="M0 -385 C2 -335 0 -295 4 -255" stroke="#d9d2c2" stroke-width="3" fill="none"/>
<path d="M24 -380 C20 -330 22 -290 18 -250" stroke="#d9d2c2" stroke-width="3" fill="none"/>
<path d="M-34 -180 L34 -180" stroke="${GOLD}" stroke-width="5" fill="none"/>
<circle cx="-38" cy="-505" r="9" fill="none" stroke="${WHITE}" stroke-width="3"/>
<circle cx="40" cy="-500" r="9" fill="none" stroke="${WHITE}" stroke-width="3"/>`;
zeus.art.hairFront += LAUREL_EXTRA;
const sashTarget = zeus.art.over && zeus.art.over.length > 50 ? "over" : "torso";
zeus.art[sashTarget] = (zeus.art[sashTarget] || "") + SASH + TOGA_FOLDS;
writeFileSync("zeus.toon.json", JSON.stringify(zeus, null, 2));
console.log("customized odin + zeus (zeus sash ->", sashTarget + ")");
