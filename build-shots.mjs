// Builds all shot scenes for Odin vs Zeus v3 (animeStudio, 1080x1920, 30fps).
// Narration is muxed later with ffmpeg; scenes render silent.
import { writeFileSync } from "node:fs";
import { arenaSVG, GUNGNIR, BOLT, SHIELD, SPHERE, DUST, FLAME, BOLT_WHITE, EAGLE, VS_PROP, BANNER_PROP, bigText, meter, vsCardBG, vsCardFG, zeusCard, locationCard } from "./art.mjs";

const W = 1080, H = 1920, FPS = 30;
const GROUND = 1640;
const ODIN = { id: "odin", character: "odin", x: 310, y: GROUND, scale: 1.35 };
const ZEUS = { id: "zeus", character: "zeus", x: 770, y: GROUND, scale: 1.2, flip: true };
const CHARS = { odin: "odin.toon.json", zeus: "zeus.toon.json", huginn: "huginn.toon.json", muninn: "muninn.toon.json" };

function scene({ id, dur, actors, props = [], layers = [], script = [], camera = null, tracks = null }) {
  const s = {
    format: "toon-scene", version: 1, width: W, height: H, fps: FPS, duration: dur,
    background: "#241640", characters: CHARS, actors, props, layers, script,
  };
  if (camera) s.camera = camera;
  if (tracks) s.tracks = tracks;
  writeFileSync(`${id}.scene.json`, JSON.stringify(s, null, 2));
  return s;
}
const arena = (cracked = false) => ({ id: "arena", art: arenaSVG(cracked) });
const txt = (id, svg) => ({ id, art: svg });
const play = (at, actor, clip, extra = {}) => ({ at, actor, action: "play", clip, ...extra });
const fx = (at, type, extra = {}) => ({ at, action: "fx", type, ...extra });
const cam = (at, extra) => ({ at, action: "camera", ...extra });
const set = (at, actor, channel, value) => ({ at, actor, action: "set", channel, value });

// ---- Beat cards ----
// shot00a (v4, 5.0s): VS card ANIMADO, copiado dos frames de referência
// (ref-frames/anubis-cartao-vs-01.jpg e ciclope-cartao-vs-01.jpg, medidos em
// ref-frames/LAYOUT-CARTAO-VS.md). ODIN em cima, em VERDE (protetor); ZEUS
// embaixo, em VERMELHO (caçador). Diagonal rasgada subindo da esquerda para
// a direita (~25°), sunburst nas duas metades, nome dourado enorme em cima
// (ODIN, topo esquerdo) e embaixo (ZEUS, base direita), VS prateado gigante
// no centro cruzando a diagonal, faixa amarela com a dica, chamas 🔥 nas
// laterais e ⚡ branco ao lado do VS. Sem rótulos de atacante/defensor:
// pílula de cima "BATALHA", pílula de baixo "ZEUS VS ODIN" — é BATALHA.
// Animação em 4 batidas: 0.0-0.7 Odin desliza da esquerda; 0.7-1.4 Zeus
// desliza da direita; 1.4-2.0 VS entra com slam (escala 0.2→1.15→1.0,
// tremor + explosão); 2.0-2.5 faixa desliza + chamas acendem; 2.5-5.0
// VS pulsa e a câmera dá zoom, os dois em pose de poder.
scene({
  id: "shot00a", dur: 5.0,
  actors: [
    { id: "odin", character: "odin", x: 80, y: 1040, scale: 1.6 },
    { id: "zeus", character: "zeus", x: 980, y: 1980, scale: 1.4, flip: true },
  ],
  props: [
    { id: "vs", art: VS_PROP, x: 540, y: 900, scale: 0.2, z: 11 },
    { id: "banner", art: BANNER_PROP, x: 1200, y: 1185, scale: 1.0, z: 12 },
    { id: "flameL", art: FLAME, x: 130, y: 700, scale: 1.0, z: 13 },
    { id: "flameR", art: FLAME, x: 950, y: 700, scale: 1.0, z: 13 },
    { id: "boltW", art: BOLT_WHITE, x: 880, y: 620, scale: 0.9, z: 13 },
  ],
  layers: [
    { id: "card-bg", art: vsCardBG(), z: -10 },
    { id: "card-fg", art: vsCardFG(), z: 10 },
  ],
  tracks: {
    "props.vs.scale": [[0, 0.2], [1.4, 0.2], [1.7, 1.15], [2.0, 1.0], [3.0, 1.0], [3.5, 1.08], [4.0, 1.0], [4.5, 1.08], [5.0, 1.0]],
    "props.vs.opacity": [[0, 0], [1.4, 0], [1.5, 1], [5.0, 1]],
    "props.banner.x": [[0, 1200], [2.0, 1200], [2.5, 540], [5.0, 540]],
    "props.banner.opacity": [[0, 0], [2.0, 0], [2.1, 1], [5.0, 1]],
    "props.flameL.opacity": [[0, 0], [2.0, 0], [2.2, 1], [5.0, 1]],
    "props.flameR.opacity": [[0, 0], [2.0, 0], [2.2, 1], [5.0, 1]],
    "props.boltW.opacity": [[0, 0], [1.4, 0], [1.6, 1], [5.0, 1]],
  },
  script: [
    { at: 0, actor: "odin", action: "walkTo", x: 330, y: 1040, duration: 0.7, clip: "walk" },
    { at: 0.7, actor: "zeus", action: "walkTo", x: 700, y: 1980, duration: 0.7, clip: "walk" },
    play(0, "odin", "stance"), play(0, "zeus", "stance"),
    fx(1.4, "lightning", { x: 540, y: 900, duration: 0.6, scale: 1.6 }),
    fx(1.5, "burst", { x: 540, y: 900, duration: 0.6, scale: 1.8 }),
    { at: 1.4, action: "shake", duration: 0.4, amount: 14 },
    fx(2.0, "fire", { x: 130, y: 700, duration: 3.0, scale: 0.6 }),
    fx(2.0, "fire", { x: 950, y: 700, duration: 3.0, scale: 0.6 }),
    play(2.6, "odin", "power"), play(2.6, "zeus", "power"),
    cam(0, { zoom: 1.0, duration: 1.4 }),
    cam(1.4, { zoom: 1.12, duration: 0.5 }),
    cam(2.0, { zoom: 1.0, duration: 0.8 }),
    cam(2.8, { zoom: 1.06, duration: 2.2 }),
  ],
});
// shot00c: individual card for Zeus (like Medusa's), before the VS card.
scene({
  id: "shot00c", dur: 2.5,
  actors: [{ id: "zeus", character: "zeus", x: 260, y: 700, scale: 0.95 }],
  layers: [txt("card", zeusCard())],
  script: [play(0, "zeus", "stance")],
});
scene({ id: "shot00b", dur: 2.5, actors: [], layers: [arena(), txt("card", locationCard())] });

// ---- S01 entrada (narration 4.68s) — flames flank the title, white bolt beside the VS ----
scene({
  id: "shot01", dur: 5, actors: [ODIN, ZEUS],
  props: [
    { id: "flameL", art: FLAME, x: 130, y: 700, scale: 1.0, z: 5 },
    { id: "flameR", art: FLAME, x: 950, y: 700, scale: 1.0, z: 5 },
    { id: "boltW", art: BOLT_WHITE, x: 880, y: 620, scale: 0.9, z: 5 },
    { id: "eagle", art: EAGLE, x: 880, y: 480, scale: 0.8, z: 5 },
  ],
  layers: [arena(), txt("names", bigText(["ODIN", "VS", "ZEUS"], { y: 620, size: 120, gap: 150 })), txt("meter", meter(20))],
  script: [
    play(0, "odin", "stance"), play(0, "zeus", "stance"),
    fx(0, "fire", { x: 130, y: 700, duration: 5, scale: 0.6 }),
    fx(0, "fire", { x: 950, y: 700, duration: 5, scale: 0.6 }),
    play(3.0, "odin", "power"), play(3.0, "zeus", "power"),
    cam(0, { zoom: 1.0, duration: 5 }), cam(3.0, { zoom: 1.05, duration: 2 }),
  ],
});

// ---- S02 Zeus lança o raio ----
scene({
  id: "shot02", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "bolt", art: BOLT, x: 662, y: 1386, scale: 1.4, z: 5 }],
  layers: [arena(), txt("crash", bigText(["CRASH!"], { y: 1000, size: 170 })), txt("meter", meter(20))],
  tracks: {
    "props.bolt.x": [[1.5, 662], [2.2, 380]],
    "props.bolt.y": [[1.5, 1386], [2.2, 1300]],
    "props.bolt.opacity": [[0, 0], [1.4, 0], [1.5, 1], [2.2, 1], [2.4, 0]],
  },
  script: [
    play(0, "zeus", "power"), play(0, "odin", "idle"),
    fx(1.5, "lightning", { actor: "zeus", anchor: "hand", duration: 0.7, scale: 1.6 }),
    play(2.0, "odin", "scared"),
    fx(2.2, "impact", { x: 380, y: 1300, duration: 0.6, scale: 1.4 }),
    fx(2.2, "burst", { x: 380, y: 1300, duration: 0.6, scale: 1.5 }),
    cam(1.2, { x: 700, y: 1250, zoom: 1.15, duration: 0.6 }),
    cam(2.6, { x: 540, y: 960, zoom: 1.0, duration: 0.8 }),
  ],
});

// ---- S03 Odin atingido, cai de joelho ----
scene({
  id: "shot03", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "dust", art: DUST, x: 310, y: 1600, scale: 1.2, z: 4 }],
  layers: [arena(), txt("txt", bigText(["CADA RAIO", "= + CHOQUE"], { y: 560, size: 100, gap: 125 })), txt("meter", meter(20))],
  tracks: { "props.dust.opacity": [[0, 0], [0.9, 0], [1.0, 1], [3.5, 0.6], [4.8, 0]] },
  script: [
    { at: 0.2, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    play(0.2, "odin", "down", { duration: 3.4 }),
    fx(1.0, "dust", { x: 310, y: 1600, duration: 1.2, scale: 1.5 }),
    play(1.2, "zeus", "cheer"),
    play(3.6, "odin", "rise", { duration: 1.2 }),
  ],
});

// ---- S04 corvos + Gungnir (narration 7.40s) ----
scene({
  id: "shot04", dur: 8,
  actors: [
    ODIN, ZEUS,
    { id: "huginn", character: "huginn", x: 200, y: 700, scale: 0.9 },
    { id: "muninn", character: "muninn", x: 150, y: 850, scale: 0.9 },
  ],
  props: [{ id: "gungnir", art: GUNGNIR, x: 380, y: 1396, scale: 1.0, rotation: -50, z: 5 }],
  layers: [arena(), txt("txt", bigText(["O TRUQUE", "DE ODIN"], { y: 560, size: 100, gap: 125 })), txt("meter", meter(50))],
  tracks: {
    "props.gungnir.x": [[0, 380], [2.6, 380], [3.3, 700]],
    "props.gungnir.y": [[0, 1396], [2.6, 1396], [3.3, 1250]],
    "props.gungnir.rotation": [[0, -50], [2.6, -50], [3.3, -75]],
  },
  script: [
    play(0, "odin", "point"), play(0, "zeus", "idle"),
    play(0, "huginn", "fly"), play(0, "muninn", "fly"),
    { at: 0.3, actor: "huginn", action: "walkTo", x: 760, y: 1050, duration: 2.0, clip: "fly" },
    { at: 0.6, actor: "muninn", action: "walkTo", x: 800, y: 1150, duration: 2.0, clip: "fly" },
    play(1.0, "zeus", "scared"),
    play(2.6, "odin", "power"),
    fx(3.3, "impact", { x: 700, y: 1250, duration: 0.7, scale: 1.6 }),
    play(3.3, "zeus", "knocked"),
    play(4.4, "zeus", "idle"),
    { at: 5.0, actor: "huginn", action: "walkTo", x: 300, y: 750, duration: 1.5, clip: "fly" },
    { at: 5.0, actor: "muninn", action: "walkTo", x: 250, y: 900, duration: 1.5, clip: "fly" },
  ],
});

// ---- S05 esfera gigante de raios ----
scene({
  id: "shot05", dur: 5.5, actors: [ODIN, ZEUS],
  props: [{ id: "sphere", art: SPHERE, x: 662, y: 1180, scale: 0.2, z: 5 }],
  layers: [arena(), txt("txt", bigText(["O TRUQUE DE ZEUS", "ELE VIRA CINZA"], { y: 560, size: 90, gap: 112 })), txt("meter", meter(50))],
  tracks: {
    "props.sphere.scale": [[0, 0.2], [2.5, 1.1], [4.5, 1.3]],
    "props.sphere.y": [[0, 1250], [2.5, 1180], [4.5, 1160]],
  },
  script: [
    play(0, "zeus", "power"), play(0, "odin", "idle"),
    { at: 0, action: "particles", preset: "sparks", x: 662, y: 1180, duration: 5.0, rate: 40, color: "#ffd23f" },
    fx(2.5, "lightning", { x: 662, y: 1180, duration: 0.8, scale: 1.5 }),
    fx(3.5, "lightning", { x: 662, y: 1180, duration: 0.6, scale: 1.2 }),
    fx(4.5, "burst", { x: 662, y: 1160, duration: 0.6, scale: 1.2 }),
    play(4.0, "odin", "scared"),
  ],
});

// ---- S06 Odin bloqueia e avança ----
scene({
  id: "shot06", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "shield", art: SHIELD, x: 430, y: 1350, scale: 1.0, z: 5 }],
  layers: [arena(), txt("txt", bigText(["VOCÊ SOBREVIVEU"], { y: 560, size: 100 })), txt("meter", meter(50))],
  script: [
    play(0, "odin", "stance"), play(0, "zeus", "power"),
    fx(0.8, "lightning", { x: 430, y: 1350, duration: 0.7, scale: 1.4 }),
    fx(0.8, "impact", { x: 430, y: 1350, duration: 0.5, scale: 1.2 }),
    fx(0.8, "stars", { x: 430, y: 1350, duration: 0.7, scale: 1.3 }),
    fx(0.8, "burst", { x: 430, y: 1350, duration: 0.5, scale: 1.0 }),
    { at: 1.2, actor: "odin", action: "walkTo", x: 520, y: GROUND, duration: 2.5, clip: "walk" },
    { at: 1.2, actor: "zeus", action: "walkTo", x: 860, y: GROUND, duration: 2.5, clip: "walk" },
    play(3.8, "odin", "power"),
  ],
});

// ---- S07 joelhada com raio ----
scene({
  id: "shot07", dur: 5, actors: [{ ...ODIN, x: 480 }, { ...ZEUS, x: 700 }],
  layers: [arena(), txt("txt", bigText(["CRASH!"], { y: 560, size: 150 })), txt("meter", meter(80))],
  script: [
    play(0, "odin", "idle"), play(0, "zeus", "idle"),
    { at: 0.8, actor: "zeus", action: "walkTo", x: 600, y: GROUND, duration: 0.7, clip: "run" },
    play(1.5, "zeus", "punch"),
    fx(1.6, "lightning", { x: 520, y: 1400, duration: 0.6, scale: 1.5 }),
    fx(1.6, "impact", { x: 520, y: 1400, duration: 0.6, scale: 1.4 }),
    fx(1.6, "burst", { x: 520, y: 1400, duration: 0.6, scale: 1.5 }),
    fx(1.6, "stars", { x: 520, y: 1400, duration: 0.6, scale: 1.3 }),
    fx(2.0, "lightning", { x: 520, y: 1400, duration: 0.5, scale: 1.2 }),
    play(1.7, "odin", "knocked"),
    { at: 1.6, action: "shake", duration: 0.4, amount: 14 },
    play(2.8, "odin", "idle"),
    { at: 3.2, actor: "zeus", action: "walkTo", x: 700, y: GROUND, duration: 1.0, clip: "walk" },
  ],
});

// ---- S08 golpe final ----
scene({
  id: "shot08", dur: 5, actors: [ODIN, ZEUS],
  layers: [arena(), txt("txt", bigText(["CARDÁPIO: VOCÊ"], { y: 560, size: 110 })), txt("meter", meter(80))],
  script: [
    play(0, "odin", "power"), play(0, "zeus", "power"),
    fx(1.0, "lightning", { actor: "odin", anchor: "hand", duration: 0.8, scale: 1.3 }),
    fx(1.2, "lightning", { actor: "zeus", anchor: "hand", duration: 0.8, scale: 1.3 }),
    set(0, "zeus", "controls.emotion", "determined"),
    set(0, "odin", "controls.emotion", "determined"),
    cam(0, { x: 540, y: 1100, zoom: 0.92, duration: 5 }),
  ],
});

// ---- S09 choque, explosão, arena racha ----
scene({
  id: "shot09", dur: 5, actors: [{ ...ODIN, x: 420 }, { ...ZEUS, x: 660 }],
  props: [
    { id: "gungnir", art: GUNGNIR, x: 480, y: 1300, scale: 1.0, rotation: -70, z: 5 },
    { id: "bolt", art: BOLT, x: 600, y: 1300, scale: 1.6, rotation: 60, z: 5 },
  ],
  layers: [arena(true), txt("txt", bigText(["PERDIDO PRA SEMPRE"], { y: 560, size: 90 })), txt("meter", meter(100))],
  tracks: {
    "props.gungnir.x": [[0, 480], [1.8, 540]],
    "props.bolt.x": [[0, 600], [1.8, 540]],
    "props.gungnir.opacity": [[0, 1], [1.9, 1], [2.0, 0]],
    "props.bolt.opacity": [[0, 1], [1.9, 1], [2.0, 0]],
  },
  script: [
    play(0, "odin", "power"), play(0, "zeus", "power"),
    fx(2.0, "explosion", { x: 540, y: 1300, duration: 1.2, scale: 3.0 }),
    fx(2.0, "shockwave", { x: 540, y: 1300, duration: 1.0, scale: 2.5 }),
    fx(2.2, "burst", { x: 540, y: 1300, duration: 0.8, scale: 2.0 }),
    { at: 2.0, action: "shake", duration: 0.6, amount: 22 },
    { at: 2.0, action: "particles", preset: "debris", x: 540, y: 1300, duration: 1.5, burst: 40, color: "#8a7a5a" },
    play(3.2, "odin", "knocked"), play(3.2, "zeus", "knocked"),
  ],
});

// ---- S10 poeira baixa ----
scene({
  id: "shot10", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "dust", art: DUST, x: 540, y: 1500, scale: 2.2, z: 4 }],
  layers: [arena(true), txt("txt", bigText(["OS DOIS", "DE PÉ!"], { y: 560, size: 110, gap: 130 })), txt("meter", meter(100))],
  tracks: { "props.dust.opacity": [[0, 1], [3.0, 0.7], [4.8, 0.15]] },
  script: [
    play(0, "odin", "idle"), play(0, "zeus", "idle"),
    set(0, "odin", "controls.emotion", "dizzy"),
    set(0, "zeus", "controls.emotion", "dizzy"),
    fx(0.2, "smoke", { x: 540, y: 1500, duration: 2.5, scale: 2.5 }),
    set(3.5, "odin", "controls.emotion", "determined"),
    set(3.5, "zeus", "controls.emotion", "determined"),
    play(3.5, "odin", "stance"), play(3.5, "zeus", "stance"),
  ],
});

// ---- S11 golpe final de Zeus ----
scene({
  id: "shot11", dur: 5, actors: [ODIN, ZEUS],
  layers: [arena(true), txt("txt", bigText(["NÃO SOBREVIVEU"], { y: 560, size: 110 })), txt("meter", meter(100))],
  script: [
    play(0, "zeus", "power"), play(0, "odin", "idle"),
    set(0, "zeus", "controls.emotion", "angry"),
    fx(1.2, "beam", { actor: "zeus", anchor: "hand", x: 380, y: 1300, duration: 0.9, scale: 1.6 }),
    fx(1.2, "lightning", { x: 380, y: 1300, duration: 0.8, scale: 1.8 }),
    play(1.4, "odin", "knocked"),
    { at: 1.6, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    play(1.6, "odin", "down", { duration: 3.2 }),
    { at: 1.3, action: "shake", duration: 0.4, amount: 16 },
    play(3.0, "zeus", "pointUp"),
  ],
});

// ---- S12 Zeus vence + CTA ----
scene({
  id: "shot12", dur: 5.5, actors: [ODIN, ZEUS],
  props: [{ id: "bolt", art: BOLT, x: 620, y: 1000, scale: 1.6, rotation: -30, z: 5 }],
  layers: [
    arena(true),
    txt("win", bigText(["ZEUS VENCE!"], { y: 420, size: 120 })),
    txt("cta", bigText(["COMENTA A DUPLA!"], { y: 640, size: 58, gap: 76, fill: "#ffffff" })),
    txt("meter", meter(100)),
  ],
  script: [
    play(0, "zeus", "cheer"),
    play(1.5, "zeus", "pointUp"),
    { at: 0.2, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    play(1.2, "odin", "down", { duration: 4.3 }),
    fx(0.5, "stars", { actor: "zeus", anchor: "head", duration: 1.5, scale: 1.2 }),
  ],
});

console.log("wrote 14 scenes");
