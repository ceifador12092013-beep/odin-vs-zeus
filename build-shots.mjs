// Builds all shot scenes for Odin vs Zeus v3 (animeStudio, 1080x1920, 30fps).
// Narration is muxed later with ffmpeg; scenes render silent.
import { writeFileSync } from "node:fs";
import { arenaSVG, GUNGNIR, BOLT, SHIELD, SPHERE, DUST, FLAME, BOLT_WHITE, EAGLE, STORM_CLOUD, VS_PROP, BANNER_PROP, bigText, meter, vsCardBG, vsCardFG, zeusCard, locationCard } from "./art.mjs";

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
// Arena bem atras (z -10): prop segurado atras do corpo (z -0.001 no motor)
// precisa ficar ACIMA do fundo e abaixo do ator, senao a arma some atras da arena.
const arena = (cracked = false) => ({ id: "arena", art: arenaSVG(cracked), z: -10 });
const txt = (id, svg) => ({ id, art: svg, z: 8 });
const play = (at, actor, clip, extra = {}) => ({ at, actor, action: "play", clip, ...extra });
const fx = (at, type, extra = {}) => ({ at, action: "fx", type, ...extra });
const cam = (at, extra) => ({ at, action: "camera", ...extra });
const set = (at, actor, channel, value) => ({ at, actor, action: "set", channel, value });
// FIGHT FOOTWORK RULE (v4 fix): walkTo auto-flips the actor toward its travel
// direction, so anyone retreating/returning with walkTo turns their BACK to
// the opponent. In fight shots (01-12) there is NO walkTo at all: every
// advance/retreat/dodge is an actors.<id>.x/.y placement track (no flip),
// combined with stance/power/punch/knocked/jump clips, and face() pins the
// facing (Odin faces right, Zeus faces left) so they always face each other.
// walkTo remains only in the VS card (00a), where they enter the scene.
// Ability sync: charge (power + short backward shoulder track, still facing)
// -> release clip (punch/point) at the exact frame the effect/prop leaves ->
// impact fx + opponent knocked at the exact frame it arrives. Impact times
// are unchanged from the previous version, so mux-shot.sh SFX stay in sync.
const face = (at, actor, direction) => ({ at, actor, action: "face", direction });
const faceOff = (at = 0) => [face(at, "odin", "right"), face(at, "zeus", "left")];
const after = (at, actor, duration, color = "#ffd23f") =>
  ({ at, actor, action: "afterimage", duration, count: 5, color, tint: 0.6, opacity: 0.5 });
// ---- WEAPONS IN HANDS (correcao Daniel 2026-12-12) ----
// Nada de arma flutuando ao lado do personagem. Cada arma e um prop preso a
// mao com a acao `grab` + `fit` do animeStudio: o ponto de pegada da arte
// (origem = cabo da Gungnir / nucleo do raio) fica EXATAMENTE no anchor
// "hand" em todo frame, o motor fecha a mao em variante "grip" e desenha a
// mao POR CIMA do cabo. A posicao acompanha golpe, pose, esquiva e queda
// porque e o anchor da mao animada, nao uma track manual.
// O angulo da ponta e fixo no frame do ator (0 = frente, -90 = cima) para a
// arma nao apontar para tras quando o pulso dobra na guarda; a mira muda por
// pose com `swing` (re-grabs em passos = a arma gira na mao durante o golpe).
// So sai da mao quando e ARREMESSADA (release no frame do golpe, voo com
// rastro, e volta/formacao na mao depois) — ver shot02 (raio) e shot04
// (Gungnir voa, acerta e retorna para a mao do Odin com rastro dourado).
const weapons = (so = 0.9, sz = 1.35) => [
  { id: "gungnir", art: GUNGNIR, x: 0, y: 0, scale: so, z: 5 },
  { id: "bolt", art: BOLT, x: 0, y: 0, scale: sz, z: 5 },
];
const grabW = (at, actor, prop, angle, anchor = "hand") =>
  ({ at, actor, action: "grab", prop, anchor, fit: [{ point: [0, 0], anchor }, { point: prop === "gungnir" ? [0, -330] : [0, -95], angle, fixed: true }] });
const holdO = (at, angle = -68, anchor = "hand") => grabW(at, "odin", "gungnir", angle, anchor);
const holdZ = (at, angle = -62, anchor = "handB") => grabW(at, "zeus", "bolt", angle, anchor);
const rel = (at, actor, prop) => ({ at, actor, action: "release", prop });
const swing = (actor, prop, anchor, at, from, to, dur = 0.24) => {
  const n = 4, out = [];
  for (let i = 1; i <= n; i++) {
    const t = +(at + (dur * i) / n).toFixed(3);
    out.push(rel(t, actor, prop), grabW(t, actor, prop, from + ((to - from) * i) / n, anchor));
  }
  return out;
};
const swingO = (at, from, to, dur, anchor = "hand") => swing("odin", "gungnir", anchor, at, from, to, dur);
const swingZ = (at, from, to, dur, anchor = "handB") => swing("zeus", "bolt", anchor, at, from, to, dur);

// ---- EFEITO PROPRIO POR HABILIDADE (correcao Daniel 2026-12-12) ----
// Nada do mesmo efeito so recolorido: forma, movimento E cor sao do personagem.
// ODIN (dourado + azul profundo): circulo de runas girando (magicCircle com
// banda de runas), corvos bicando, rastro dourado da Gungnir, olho da
// sabedoria brilhando azul, escudo runico com anel de runas.
// ZEUS (amarelo + branco eletrico): raio ramificado caindo do ceu (lightning
// com garfos), nuvem de tempestade girando (STORM_CLOUD), esfera eletrica
// estalando na mao, trovao com onda de choque branca (shockwave).
const GOLD_FX = "#f6c543", ODIN_BLUE = "#3b82f6", ODIN_DEEP = "#1d4ed8";
const ZEUS_YEL = "#ffd23f", ZEUS_WHITE = "#ffffff";
const runeCircle = (at, actor, dur, scale = 1, fill = GOLD_FX, anchor = undefined, tilt = 0.32) =>
  fx(at, "magicCircle", { actor, ...(anchor ? { anchor } : {}), duration: dur, scale, tilt, fill, color: ODIN_DEEP });
const runeRingHand = (at, actor, dur, scale = 0.6, fill = ODIN_BLUE, anchor = "hand") =>
  runeCircle(at, actor, dur, scale, fill, anchor, 1);
const eyeGlow = (at, dur = 1.4) =>
  fx(at, "sparkle", { actor: "odin", anchor: "eye", offset: [0, 35], duration: dur, scale: 1.1, fill: "#7fd4ff", color: ODIN_DEEP });
const skyBolt = (at, x, y, dur = 0.6, scale = 1.4) =>
  fx(at, "lightning", { x, y, duration: dur, scale: scale * 0.45, fill: ZEUS_YEL, color: "#b8860b" });
const thunder = (at, x, y, dur = 0.7, scale = 1.3) =>
  fx(at, "shockwave", { x, y, duration: dur, scale: scale * 0.7, fill: ZEUS_WHITE, color: ZEUS_YEL });
const trail = (at, prop, dur, color) =>
  ({ at, action: "particles", preset: "sparks", prop, duration: dur, rate: 80, color, shape: "streak", lifetime: [0.25, 0.5], speed: [40, 150] });
const stormProp = (x, y, scale = 0.9) => ({ id: "storm", art: STORM_CLOUD, x, y, scale, z: 4 });
const stormTracks = (x, y, amp = 7) => ({
  "props.storm.rotation": [[0, -amp], [1.3, amp], [2.6, -amp], [3.9, amp], [5.2, -amp]],
  "props.storm.x": [[0, x], [1.3, x - 35, "sineInOut"], [2.6, x + 30, "sineInOut"], [3.9, x - 25, "sineInOut"], [5.2, x]],
  "props.storm.y": [[0, y], [1.3, y + 18, "sineInOut"], [2.6, y - 12, "sineInOut"], [3.9, y + 15, "sineInOut"], [5.2, y]],
});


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
    ...weapons(0.85, 1.2),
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
    fx(1.4, "lightning", { x: 540, y: 900, duration: 0.6, scale: 0.8 }),
    fx(1.5, "burst", { x: 540, y: 900, duration: 0.6, scale: 1.8 }),
    { at: 1.4, action: "shake", duration: 0.4, amount: 14 },
    fx(2.0, "fire", { x: 130, y: 700, duration: 3.0, scale: 0.6 }),
    fx(2.0, "fire", { x: 950, y: 700, duration: 3.0, scale: 0.6 }),
    play(2.6, "odin", "power"), play(2.6, "zeus", "power"),
    // Armas presas as maos desde a entrada; na pose de poder os dois erguem
    // a arma para tras (swing) e cada um acende o seu efeito: runas
    // douradas girando nos pes do Odin, raio ramificado do ceu no Zeus.
    holdO(0, -72), holdZ(0, -66),
    ...swingO(2.6, -72, -102, 0.3), ...swingZ(2.6, -66, -104, 0.3),
    runeCircle(2.6, "odin", 2.2, 0.85), eyeGlow(2.6, 1.6),
    skyBolt(2.6, 640, 1380, 0.8, 1.1),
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
  props: [{ id: "bolt", art: BOLT, x: 0, y: 0, scale: 1.0, z: 5 }, stormProp(250, 150, 0.65)],
  layers: [{ id: "card", art: zeusCard(), z: -10 }],
  tracks: { ...stormTracks(250, 150, 6) },
  script: [
    play(0, "zeus", "stance"),
    holdZ(0, -70),
    fx(0.3, "sparkle", { actor: "zeus", anchor: "handB", duration: 1.6, scale: 1.2, fill: ZEUS_YEL, color: "#b8860b" }),
    skyBolt(1.2, 210, 330, 0.6, 0.9),
  ],
});
scene({
  id: "shot00b", dur: 2.5, actors: [],
  props: [stormProp(540, 430, 1.25)],
  layers: [arena(), { id: "card", art: locationCard(), z: -5 }],
  tracks: { ...stormTracks(540, 430, 8) },
  script: [skyBolt(0.4, 380, 760, 0.7, 1.5), skyBolt(1.4, 700, 780, 0.7, 1.3), thunder(1.4, 700, 780, 0.6, 1.0)],
});

// ---- S01 entrada (narration 4.68s) — flames flank the title, white bolt beside the VS ----
scene({
  id: "shot01", dur: 5, actors: [ODIN, ZEUS],
  props: [
    { id: "flameL", art: FLAME, x: 130, y: 700, scale: 1.0, z: 5 },
    { id: "flameR", art: FLAME, x: 950, y: 700, scale: 1.0, z: 5 },
    { id: "boltW", art: BOLT_WHITE, x: 880, y: 620, scale: 0.9, z: 5 },
    { id: "eagle", art: EAGLE, x: 880, y: 480, scale: 0.8, z: 5 },
    stormProp(770, 800, 0.85),
    ...weapons(),
  ],
  layers: [arena(), txt("names", bigText(["ODIN", "VS", "ZEUS"], { y: 620, size: 120, gap: 150 })), txt("meter", meter(20))],
  // Guard facing each other; at 3.0 both power up and step IN facing the
  // opponent (placement tracks, no flip) as the zap SFX hits at 3.5.
  tracks: {
    "actors.odin.x": [[0, 310], [3.0, 310], [3.5, 340, "easeOut"], [5, 340]],
    "actors.zeus.x": [[0, 770], [3.0, 770], [3.5, 740, "easeOut"], [5, 740]],
    // Aguia voando em arco sobre o Zeus (nao flutua parada) e nuvem de
    // tempestade girando acima dele.
    "props.eagle.x": [[0, 880], [2.5, 745, "sineInOut"], [5, 880, "sineInOut"]],
    "props.eagle.y": [[0, 480], [2.5, 565, "sineInOut"], [5, 480, "sineInOut"]],
    ...stormTracks(770, 800),
  },
  script: [
    ...faceOff(0),
    play(0, "odin", "stance"), play(0, "zeus", "stance"),
    fx(0, "fire", { x: 130, y: 700, duration: 5, scale: 0.6 }),
    fx(0, "fire", { x: 950, y: 700, duration: 5, scale: 0.6 }),
    play(3.0, "odin", "power"), play(3.0, "zeus", "power"),
    // Guarda com arma na mao; no power-up cada um ergue a sua e acende o
    // efeito proprio: runas douradas + olho azul (Odin) x raio do ceu na
    // mao + faiscas amarelas (Zeus).
    holdO(0, -68), holdZ(0, -62),
    ...swingO(3.0, -68, -105, 0.35), ...swingZ(3.0, -62, -72, 0.35),
    runeCircle(3.0, "odin", 1.9, 1.0), eyeGlow(3.0, 1.6),
    skyBolt(3.2, 745, 1130, 0.7, 1.2),
    { at: 3.0, action: "particles", preset: "sparks", actor: "zeus", anchor: "handB", duration: 1.8, rate: 45, color: ZEUS_YEL, shape: "spark" },
    cam(0, { zoom: 1.0, duration: 5 }), cam(3.0, { zoom: 1.05, duration: 2 }),
  ],
});

// ---- S02 Zeus lança o raio ----
// Ability sync: Zeus charges (power + shoulder pulled back, still facing
// Odin) 0.7-1.45, throws with punch AT 1.5 = the frame the BOLT leaves his
// hand (zap SFX 1.5); bolt arrives 2.2 = impact fx + Odin knocked + recoil
// track on the same frame (impact SFX 2.2). Odin guards in stance, tries a
// facing back-step dodge 1.9-2.15, gets hit anyway, recovers to guard.
scene({
  id: "shot02", dur: 5, actors: [ODIN, ZEUS],
  props: [...weapons(0.9, 1.45), stormProp(770, 790, 0.85)],
  layers: [arena(), txt("crash", bigText(["CRASH!"], { y: 1000, size: 170 })), txt("meter", meter(20))],
  tracks: {
    // O raio esta NA MAO do Zeus (grab) ate o release em 1.5; as tracks
    // abaixo so valem no voo (1.5 -> impacto 2.2, ponta virada para o Odin)
    // e ele se reforma na mao em 2.7 (opacity volta com faiscas).
    "props.bolt.x": [[1.5, 708], [2.2, 380]],
    "props.bolt.y": [[1.5, 1378], [2.2, 1300]],
    "props.bolt.rotation": [[1.5, -102], [2.2, -96]],
    "props.bolt.opacity": [[0, 1], [2.2, 1], [2.35, 0], [2.55, 0], [2.75, 1], [5, 1]],
    ...stormTracks(770, 790),
    // Zeus: charge back (facing left), thrust forward on release, back to guard.
    "actors.zeus.x": [[0, 770], [0.7, 770], [1.45, 805, "easeOut"], [1.65, 740, "easeOut"], [2.2, 770, "easeInOut"], [5, 770]],
    // Odin: guard, facing back-step dodge, knocked recoil, recover facing Zeus.
    "actors.odin.x": [[0, 310], [1.9, 310], [2.15, 282, "easeOut"], [2.2, 282], [2.45, 245, "easeOut"], [3.1, 245], [3.7, 285, "easeInOut"], [5, 285]],
    "actors.odin.y": [[0, GROUND], [1.9, GROUND], [2.02, GROUND - 22], [2.15, GROUND], [5, GROUND]],
  },
  script: [
    ...faceOff(0),
    play(0, "zeus", "stance"), play(0, "odin", "stance"),
    // Armas nas maos: Odin guarda com a Gungnir, Zeus carrega o raio para
    // tras da cabeca, raio ramificado cai do ceu na mao dele, ele arremessa
    // (release = o prop sai da mao com rastro amarelo) e o trovao estoura
    // em onda de choque branca no impacto. Depois um raio novo se forma
    // na mao dele. Odin tenta o anel de runas azuis na mao e e atingido.
    holdO(0, -68), holdZ(0, -62),
    play(0.7, "zeus", "power"),
    ...swingZ(0.7, -62, -72, 0.4),
    fx(0.9, "lightning", { actor: "zeus", anchor: "handB", duration: 0.6, scale: 0.6, fill: ZEUS_YEL, color: "#b8860b" }),
    runeRingHand(1.5, "odin", 0.8, 0.55),
    ...swingZ(1.15, -72, -15, 0.3),
    play(1.5, "zeus", "punch"),
    rel(1.5, "zeus", "bolt"),
    trail(1.5, "bolt", 0.7, ZEUS_YEL),
    play(2.2, "odin", "knocked"),
    ...swingO(2.2, -68, -125, 0.25),
    thunder(2.2, 380, 1300, 0.7, 1.3),
    fx(2.2, "impact", { x: 380, y: 1300, duration: 0.6, scale: 1.4, color: ZEUS_YEL }),
    fx(2.2, "burst", { x: 380, y: 1300, duration: 0.6, scale: 1.5 }),
    fx(2.55, "sparkle", { actor: "zeus", anchor: "handB", duration: 0.5, scale: 1.2, fill: ZEUS_YEL, color: "#b8860b" }),
    holdZ(2.7, -62),
    ...swingO(3.1, -125, -68, 0.35),
    play(2.4, "zeus", "stance"),
    play(3.1, "odin", "stance"),
    cam(1.2, { x: 700, y: 1250, zoom: 1.15, duration: 0.6 }),
    cam(2.6, { x: 540, y: 960, zoom: 1.0, duration: 0.8 }),
  ],
});

// ---- S03 Odin atingido, cai de joelho ----
scene({
  id: "shot03", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "dust", art: DUST, x: 310, y: 1600, scale: 1.2, z: 4 }, ...weapons()],
  layers: [arena(), txt("txt", bigText(["CADA RAIO", "= + CHOQUE"], { y: 560, size: 100, gap: 125 })), txt("meter", meter(20))],
  tracks: {
    "props.dust.opacity": [[0, 0], [0.9, 0], [1.0, 1], [3.5, 0.6], [4.8, 0]],
    // Zeus presses in facing Odin while he gets up (no back-turn, no walkTo).
    "actors.zeus.x": [[0, 770], [2.8, 770], [3.4, 740, "easeInOut"], [5, 740]],
  },
  script: [
    ...faceOff(0),
    // A Gungnir continua presa a mao durante a queda e no chao (ponta
    // abaixa com o corpo); Zeus comemora com o raio erguido, raio do ceu
    // e onda de choque branca do trovao.
    holdO(0, -68), holdZ(0, -62),
    { at: 0.2, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    ...swingO(0.2, -68, -12, 0.7),
    play(0.2, "odin", "down", { duration: 3.4 }),
    fx(1.0, "dust", { x: 310, y: 1600, duration: 1.2, scale: 1.5 }),
    play(0, "zeus", "stance"),
    play(1.2, "zeus", "cheer"),
    ...swingZ(1.2, -62, -92, 0.3),
    skyBolt(1.2, 770, 1120, 0.5, 1.0),
    thunder(1.2, 770, 1400, 0.8, 1.2),
    play(2.8, "zeus", "stance"),
    ...swingZ(2.8, -92, -62, 0.35),
    // Levanta com getUp (nunca face em personagem caido sem getUp antes),
    // runas reacendendo nos pes e olho azul brilhando; so depois de pe
    // ele encara o Zeus de novo, ja em guarda com a lanca erguida.
    { at: 3.6, actor: "odin", action: "getUp", duration: 1.1 },
    ...swingO(3.6, -12, -68, 0.8),
    runeCircle(3.6, "odin", 1.3, 0.9), eyeGlow(3.9, 1.0),
    face(4.7, "odin", "right"),
    play(4.7, "odin", "stance"),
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
  props: [...weapons()],
  layers: [arena(), txt("txt", bigText(["O TRUQUE", "DE ODIN"], { y: 560, size: 100, gap: 125 })), txt("meter", meter(50))],
  tracks: {
    // Gungnir na mao (grab) ate o arremesso em 2.6; tracks so no voo
    // (ponta para a frente, rastro dourado), cravada no impacto 3.3 e
    // voando de volta para a mao do Odin em 4.2 (ponta virada no retorno).
    "props.gungnir.x": [[2.6, 250], [3.3, 700], [3.6, 700], [4.2, 380]],
    "props.gungnir.y": [[2.6, 1380], [3.3, 1250], [3.6, 1250], [4.2, 1234]],
    "props.gungnir.rotation": [[2.6, 76], [3.3, 80], [3.6, 80], [4.2, -158]],
    // Crows dive on placement tracks (face right, toward Zeus); to return
    // they explicitly face left at 5.0 and fly back head-first, then face
    // Zeus again. No walkTo anywhere in the shot.
    // Corvos bicando: depois do mergulho eles avancam e recuam em bicadas
    // curtas na cabeca/ombro do Zeus (2.3-5.0), com penas voando.
    "actors.huginn.x": [[0, 200], [0.3, 200], [2.3, 745, "easeIn"], [2.6, 795, "easeOut"], [2.9, 750], [3.2, 798, "easeOut"], [3.6, 752], [4.0, 795, "easeOut"], [4.4, 755], [5.0, 760], [6.5, 300, "easeInOut"], [8, 300]],
    "actors.huginn.y": [[0, 700], [0.3, 700], [2.3, 1040, "easeIn"], [2.6, 1015, "easeOut"], [2.9, 1045], [3.2, 1012, "easeOut"], [3.6, 1048], [4.0, 1018, "easeOut"], [4.4, 1045], [5.0, 1050], [6.5, 750, "easeInOut"], [8, 750]],
    "actors.muninn.x": [[0, 150], [0.6, 150], [2.6, 815, "easeIn"], [2.95, 765, "easeOut"], [3.3, 812], [3.65, 768, "easeOut"], [4.0, 810], [4.35, 772, "easeOut"], [5.0, 800], [6.5, 250, "easeInOut"], [8, 250]],
    "actors.muninn.y": [[0, 850], [0.6, 850], [2.6, 1140, "easeIn"], [2.95, 1112, "easeOut"], [3.3, 1142], [3.65, 1115, "easeOut"], [4.0, 1140], [4.35, 1118, "easeOut"], [5.0, 1150], [6.5, 900, "easeInOut"], [8, 900]],
    // Odin: point, charge back facing Zeus, thrust on the throw, back to guard.
    "actors.odin.x": [[0, 310], [2.2, 310], [2.55, 282, "easeOut"], [2.75, 345, "easeOut"], [3.6, 310, "easeInOut"], [8, 310]],
    // Zeus: guard, knocked recoil facing Odin, steps back in facing him.
    "actors.zeus.x": [[0, 770], [3.3, 770], [3.55, 812, "easeOut"], [4.4, 812], [5.0, 770, "easeInOut"], [8, 770]],
  },
  script: [
    ...faceOff(0),
    face(0, "huginn", "right"), face(0, "muninn", "right"),
    // Odin points and the crows dive on his command; Zeus guards, then
    // swats at the crows (punch, facing them) as they arrive at 2.3.
    play(0, "odin", "point"), play(0, "zeus", "stance"),
    // Odin aponta com a Gungnir na mao da frente (ponta na direcao dos
    // corvos/Zeus); runas douradas nos pes e olho azul no comando.
    holdO(0, -38), holdZ(0, -62),
    runeCircle(0, "odin", 2.2, 0.9), eyeGlow(0.2, 1.6),
    play(0, "huginn", "fly"), play(0, "muninn", "fly"),
    play(2.0, "zeus", "scared"),
    play(2.3, "zeus", "punch"),
    ...swingZ(2.3, -62, -20, 0.2), ...swingZ(2.7, -20, -62, 0.3),
    { at: 2.3, action: "particles", preset: "leaves", x: 800, y: 1080, duration: 2.4, rate: 10, color: "#2a2a35", shape: "leaf", lifetime: [0.4, 0.8] },
    // Gungnir: charge 2.2-2.55, punch throw AT 2.6 = spear leaves the hand
    // (spear SFX 2.6), impact fx + Zeus knocked AT 3.3 = spear arrival.
    play(2.2, "odin", "power"),
    // Carrega a lanca para tras da cabeca e arremessa:
    // release no frame do punch, rastro dourado no voo, impacto dourado,
    // e a Gungnir retorna voando para a mao dele (runas reacendem).
    rel(2.2, "odin", "gungnir"), holdO(2.2, -100),
    ...swingO(2.35, -100, -14, 0.25),
    play(2.6, "odin", "punch"),
    rel(2.6, "odin", "gungnir"),
    trail(2.6, "gungnir", 0.7, GOLD_FX),
    fx(3.3, "impact", { x: 700, y: 1250, duration: 0.7, scale: 1.6, color: GOLD_FX }),
    fx(3.3, "sparkle", { x: 700, y: 1250, duration: 0.8, scale: 1.4, fill: GOLD_FX, color: ODIN_DEEP }),
    play(3.3, "zeus", "knocked"),
    ...swingZ(3.3, -62, -125, 0.25),
    play(3.6, "odin", "stance"),
    trail(3.6, "gungnir", 0.6, GOLD_FX),
    holdO(4.2, -68),
    runeCircle(4.2, "odin", 1.2, 0.8),
    play(4.4, "zeus", "stance"),
    ...swingZ(4.4, -125, -62, 0.35),
    face(5.0, "huginn", "left"), face(5.0, "muninn", "left"),
    face(6.5, "huginn", "right"), face(6.5, "muninn", "right"),
  ],
});

// ---- S05 esfera gigante de raios ----
scene({
  id: "shot05", dur: 5.5, actors: [ODIN, ZEUS],
  props: [{ id: "sphere", art: SPHERE, x: 0, y: 0, scale: 0.25, z: 5 }, stormProp(770, 770, 0.95), ...weapons()],
  layers: [arena(), txt("txt", bigText(["O TRUQUE DE ZEUS", "ELE VIRA CINZA"], { y: 560, size: 90, gap: 112 })), txt("meter", meter(50))],
  tracks: {
    // A esfera cresce NA MAO da frente do Zeus (raio na outra mao),
    // subindo com o corpo dele; nuvem de tempestade girando acima.
    "props.sphere.scale": [[0, 0.3], [0.8, 0.38], [2.5, 1.15, "easeInOut"], [4.5, 1.3]],
    ...stormTracks(770, 770, 9),
    "actors.zeus.y": [[0, GROUND], [0.8, GROUND], [2.5, GROUND - 45, "easeInOut"], [4.5, GROUND - 55], [5.5, GROUND - 55]],
    // Odin is NOT idle: guard stance, back-stepping facing Zeus in two
    // footwork hops as the sphere grows, scared at its peak, back to guard.
    "actors.odin.x": [[0, 310], [0.8, 310], [1.15, 282, "easeOut"], [1.6, 282], [1.95, 254, "easeOut"], [5.5, 254]],
    "actors.odin.y": [[0, GROUND], [0.8, GROUND], [0.97, GROUND - 20], [1.15, GROUND], [1.6, GROUND], [1.77, GROUND - 20], [1.95, GROUND], [5.5, GROUND]],
  },
  script: [
    ...faceOff(0),
    play(0, "zeus", "power"), play(0, "odin", "stance"),
    holdO(0, -68), holdZ(0, -72),
    { at: 0, actor: "zeus", action: "grab", prop: "sphere", anchor: "hand", fit: [{ point: [0, 110], anchor: "hand" }, { point: [0, 0], angle: -90, fixed: true }] },
    // Esfera estalando: faiscas amarelas presas nela e raios ramificados
    // caindo da nuvem nela; Odin recua com a lanca na mao atras do circulo
    // de runas azuis, olho brilhando.
    { at: 0, action: "particles", preset: "sparks", prop: "sphere", duration: 5.0, rate: 60, color: ZEUS_YEL, shape: "spark" },
    fx(2.5, "lightning", { prop: "sphere", duration: 0.8, scale: 0.65, fill: ZEUS_YEL, color: "#b8860b" }),
    fx(3.5, "lightning", { prop: "sphere", duration: 0.6, scale: 0.55, fill: ZEUS_YEL, color: "#b8860b" }),
    fx(4.5, "burst", { prop: "sphere", duration: 0.6, scale: 1.2 }),
    runeCircle(1.0, "odin", 3.2, 0.95, ODIN_BLUE), eyeGlow(2.5, 1.4),
    play(4.0, "odin", "scared"),
    ...swingO(4.0, -68, -120, 0.3),
    play(4.8, "odin", "stance"),
    ...swingO(4.8, -120, -68, 0.35),
  ],
});

// ---- S06 Odin bloqueia e avança ----
// Rune shield: Odin raises it (shield track up/forward) 0.1-0.6, BEFORE the
// bolt hits at 0.8 (shield+impact SFX 0.8); impact recoils him backward
// FACING Zeus with feet planted 0.8-1.05, shield following. Then Odin
// advances facing Zeus in guard footwork hops (stance + x/y tracks, shield
// following) and Zeus retreats FACING Odin in guard back-step hops —
// nobody turns their back, nobody glides.
scene({
  id: "shot06", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "shield", art: SHIELD, x: 0, y: 0, scale: 1.05, z: 5 }, ...weapons()],
  layers: [arena(), txt("txt", bigText(["VOCÊ SOBREVIVEU"], { y: 560, size: 100 })), txt("meter", meter(50))],
  tracks: {
    // Escudo preso a mao de tras do Odin (grab em handB) o shot inteiro:
    // acompanha recuo do impacto e avanco sem track manual; Gungnir na
    // outra mao, raio na mao do Zeus.
    // Odin: brace, impact recoil facing Zeus, footwork-hop advance facing Zeus.
    "actors.odin.x": [[0, 310], [0.5, 310], [0.8, 298, "easeOut"], [1.05, 255, "easeOut"], [1.4, 255], [1.75, 327, "easeOut"], [2.1, 327], [2.45, 399, "easeOut"], [2.8, 399], [3.15, 470, "easeOut"], [5, 470]],
    "actors.odin.y": [[0, GROUND], [1.4, GROUND], [1.57, GROUND - 18], [1.75, GROUND], [2.1, GROUND], [2.27, GROUND - 18], [2.45, GROUND], [2.8, GROUND], [2.97, GROUND - 18], [3.15, GROUND], [5, GROUND]],
    // Zeus: guard back-steps facing Odin the whole retreat (the old
    // back-turning walkTo to 860; now 770->860 facing left, in hops).
    "actors.zeus.x": [[0, 770], [1.4, 770], [1.75, 800, "easeOut"], [2.1, 800], [2.45, 830, "easeOut"], [2.8, 830], [3.15, 860, "easeOut"], [5, 860]],
    "actors.zeus.y": [[0, GROUND], [1.4, GROUND], [1.57, GROUND - 18], [1.75, GROUND], [2.1, GROUND], [2.27, GROUND - 18], [2.45, GROUND], [2.8, GROUND], [2.97, GROUND - 18], [3.15, GROUND], [5, GROUND]],
  },
  script: [
    ...faceOff(0),
    play(0, "odin", "stance"), play(0, "zeus", "power"),
    holdO(0, -68), holdZ(0, -72),
    { at: 0, actor: "odin", action: "grab", prop: "shield", anchor: "handB", fit: [{ point: [-70, 0], anchor: "handB" }, { point: [0, 0], angle: 0, fixed: true }] },
    // Anel de runas azuis girando em volta do escudo; o raio ramificado do
    // Zeus estoura nele com impacto dourado das runas.
    runeRingHand(0.1, "odin", 1.6, 0.62, ODIN_BLUE, "handB"),
    fx(0.8, "lightning", { actor: "odin", anchor: "handB", duration: 0.7, scale: 0.6, fill: ZEUS_YEL, color: "#b8860b" }),
    fx(0.8, "impact", { actor: "odin", anchor: "handB", duration: 0.5, scale: 1.2, color: GOLD_FX }),
    fx(0.8, "stars", { actor: "odin", anchor: "handB", duration: 0.7, scale: 1.3, fill: GOLD_FX }),
    runeRingHand(1.5, "odin", 1.9, 0.55, GOLD_FX, "handB"),
    play(1.4, "odin", "stance"), play(1.4, "zeus", "stance"),
    ...swingZ(1.4, -72, -62, 0.35),
    play(3.4, "odin", "stance"), play(3.4, "zeus", "scared"),
    ...swingZ(3.4, -62, -120, 0.3),
    play(3.8, "odin", "power"), play(4.2, "zeus", "stance"),
    ...swingO(3.8, -68, -105, 0.35), ...swingZ(4.2, -120, -62, 0.35),
    eyeGlow(3.8, 1.2),
  ],
});

// ---- S07 joelhada com raio ----
// Lightning knee, own animation: Zeus dashes IN facing Odin (x track +
// afterimage, run clip) 0.8-1.25, jumps into the knee (jump clip + y arc
// peaking AT contact) and the fx/impact/Odin knocked all land AT 1.6
// (impact+zap SFX 1.6). Odin recoils backward FACING Zeus. Zeus does NOT
// walk back with his back turned (old walkTo to 700): he lands in guard
// close, then back-steps facing Odin; Odin recovers to guard and steps in.
scene({
  id: "shot07", dur: 5, actors: [{ ...ODIN, x: 480 }, { ...ZEUS, x: 700 }],
  props: [...weapons()],
  layers: [arena(), txt("txt", bigText(["CRASH!"], { y: 560, size: 150 })), txt("meter", meter(80))],
  tracks: {
    // Zeus: dash in, knee thrust at contact, land, facing back-steps to guard range.
    "actors.zeus.x": [[0, 700], [0.8, 700], [1.25, 612, "easeIn"], [1.6, 592, "easeOut"], [2.0, 592], [2.4, 592], [2.75, 632, "easeOut"], [3.1, 632], [3.45, 672, "easeOut"], [5, 672]],
    "actors.zeus.y": [[0, GROUND], [1.25, GROUND], [1.6, GROUND - 145, "easeOut"], [2.0, GROUND, "easeIn"], [2.4, GROUND], [2.57, GROUND - 18], [2.75, GROUND], [3.1, GROUND], [3.27, GROUND - 18], [3.45, GROUND], [5, GROUND]],
    // Odin: guard, knocked recoil facing Zeus (slight airborne hop), step back in.
    "actors.odin.x": [[0, 480], [1.6, 480], [1.9, 398, "easeOut"], [2.8, 398], [3.6, 448, "easeInOut"], [5, 448]],
    "actors.odin.y": [[0, GROUND], [1.6, GROUND], [1.75, GROUND - 55, "easeOut"], [1.95, GROUND, "easeIn"], [5, GROUND]],
  },
  script: [
    ...faceOff(0),
    play(0, "odin", "stance"), play(0, "zeus", "stance"),
    // Zeus avanca com o raio erguido na mao; Odin guarda com a Gungnir e
    // anel de runas azuis na mao (quebra na joelhada). Joelhada eletrica:
    // linhas de velocidade amarelas, arcos ramificados no contato, onda
    // de choque branca do trovao e faiscas residuais no Odin.
    holdO(0, -68), holdZ(0, -72),
    runeRingHand(0.9, "odin", 0.7, 0.5),
    play(0.8, "zeus", "run"),
    after(0.8, "zeus", 0.5),
    fx(0.8, "speedLines", { duration: 0.8, scale: 1.2, angle: 180, color: ZEUS_YEL, layer: "behind" }),
    play(1.25, "zeus", "jump"),
    ...swingZ(1.25, -72, -35, 0.3),
    play(1.6, "zeus", "punch"),
    fx(1.6, "lightning", { x: 520, y: 1400, duration: 0.6, scale: 0.75, fill: ZEUS_YEL, color: "#b8860b" }),
    thunder(1.6, 520, 1400, 0.7, 1.4),
    fx(1.6, "impact", { x: 520, y: 1400, duration: 0.6, scale: 1.4, color: ZEUS_YEL }),
    fx(1.6, "burst", { x: 520, y: 1400, duration: 0.6, scale: 1.5 }),
    fx(1.6, "stars", { x: 520, y: 1400, duration: 0.6, scale: 1.3, fill: ZEUS_YEL }),
    { at: 1.6, action: "particles", preset: "sparks", actor: "odin", anchor: "body", duration: 0.9, rate: 55, color: ZEUS_YEL, shape: "spark" },
    play(1.6, "odin", "knocked"),
    ...swingO(1.6, -68, -125, 0.25),
    { at: 1.6, action: "shake", duration: 0.4, amount: 14 },
    play(2.1, "zeus", "stance"),
    ...swingZ(2.1, -35, -62, 0.35),
    play(2.8, "odin", "stance"),
    ...swingO(2.8, -125, -68, 0.35),
  ],
});

// ---- S08 golpe final ----
scene({
  id: "shot08", dur: 5, actors: [ODIN, ZEUS],
  props: [...weapons()],
  layers: [arena(), txt("txt", bigText(["CARDÁPIO: VOCÊ"], { y: 560, size: 110 })), txt("meter", meter(80))],
  // Both charge (power + shoulder back, facing each other), then thrust in
  // with punch exactly as their hand lightning fires (zap SFX 1.0 / 1.2),
  // then reset to guard range with facing back-steps — no back-turning.
  tracks: {
    "actors.odin.x": [[0, 310], [1.0, 282, "easeOut"], [1.3, 362, "easeOut"], [2.2, 362], [3.0, 330, "easeInOut"], [5, 330]],
    "actors.zeus.x": [[0, 770], [1.2, 798, "easeOut"], [1.5, 718, "easeOut"], [2.2, 718], [3.0, 750, "easeInOut"], [5, 750]],
  },
  script: [
    ...faceOff(0),
    play(0, "odin", "power"), play(0, "zeus", "power"),
    // Cada um carrega e dispara a SUA habilidade, forma diferente:
    // ODIN: circulo de runas douradas nos pes, olho azul, estocada da
    // Gungnir com anel de runas azuis na mao e estilhacos dourados.
    // ZEUS: raio ramificado cai do ceu na mao e ele dispara arcos
    // amarelos ramificados da mao ate o Odin, com trovao branco.
    holdO(0, -100), holdZ(0, -72),
    runeCircle(0, "odin", 2.2, 1.0), eyeGlow(0.4, 1.4),
    fx(0.6, "lightning", { actor: "zeus", anchor: "handB", duration: 0.6, scale: 0.55, fill: ZEUS_YEL, color: "#b8860b" }),
    ...swingO(0.75, -100, -12, 0.25), ...swingZ(0.95, -72, -15, 0.25),
    play(1.0, "odin", "punch"), play(1.2, "zeus", "punch"),
    runeRingHand(1.0, "odin", 0.9, 0.7),
    { at: 1.0, action: "particles", preset: "sparks", actor: "odin", anchor: "hand", duration: 0.7, rate: 80, color: GOLD_FX, shape: "streak", lifetime: [0.3, 0.6], speed: [120, 320] },
    fx(1.2, "lightning", { actor: "zeus", anchor: "handB", to: "odin", duration: 0.8, scale: 0.65, fill: ZEUS_YEL, color: "#b8860b" }),
    thunder(1.35, 400, 1300, 0.6, 1.0),
    play(2.2, "odin", "stance"), play(2.2, "zeus", "stance"),
    ...swingO(2.2, -12, -68, 0.35), ...swingZ(2.2, -15, -62, 0.35),
    play(3.4, "odin", "power"), play(3.4, "zeus", "power"),
    ...swingO(3.4, -68, -100, 0.35), ...swingZ(3.4, -62, -72, 0.35),
    set(0, "zeus", "controls.emotion", "determined"),
    set(0, "odin", "controls.emotion", "determined"),
    cam(0, { x: 540, y: 1100, zoom: 0.92, duration: 5 }),
  ],
});

// ---- S09 choque, explosão, arena racha ----
scene({
  id: "shot09", dur: 5, actors: [{ ...ODIN, x: 420 }, { ...ZEUS, x: 660 }],
  props: [...weapons(0.8, 1.35)],
  layers: [arena(true), txt("txt", bigText(["PERDIDO PRA SEMPRE"], { y: 560, size: 90 })), txt("meter", meter(100))],
  // Weapon clash: both charge back facing each other 0.6-1.2, advance
  // converging (x tracks) 1.2-2.0 with punch, weapons meet at centre x=540
  // AT 2.0 = explosion/shockwave frame (explosion SFX 2.0) and both are
  // knocked AT 2.0, recoiling backward FACING each other, then guard again.
  tracks: {
    // Sem track de arma: Gungnir e raio ficam nas maos (grab) na carga,
    // no avanco, no choque e no recuo — quem se encontra no centro sao
    // as pontas das armas seguradas, nao props soltos voando.
    "actors.odin.x": [[0, 420], [0.6, 420], [1.2, 394, "easeOut"], [2.0, 470, "easeIn"], [2.35, 358, "easeOut"], [3.4, 358], [4.4, 390, "easeInOut"], [5, 390]],
    "actors.zeus.x": [[0, 660], [0.6, 660], [1.2, 686, "easeOut"], [2.0, 610, "easeIn"], [2.35, 722, "easeOut"], [3.4, 722], [4.4, 690, "easeInOut"], [5, 690]],
    "actors.odin.y": [[0, GROUND], [2.0, GROUND], [2.17, GROUND - 60, "easeOut"], [2.4, GROUND, "easeIn"], [5, GROUND]],
    "actors.zeus.y": [[0, GROUND], [2.0, GROUND], [2.17, GROUND - 60, "easeOut"], [2.4, GROUND, "easeIn"], [5, GROUND]],
  },
  script: [
    ...faceOff(0),
    play(0, "odin", "stance"), play(0, "zeus", "stance"),
    holdO(0, -68), holdZ(0, -62),
    play(0.6, "odin", "power"), play(0.6, "zeus", "power"),
    ...swingO(0.6, -68, -100, 0.4), ...swingZ(0.6, -62, -72, 0.4),
    // Carga de cada um na sua cor/forma: runas douradas girando (Odin) x
    // raio ramificado do ceu na mao (Zeus); avanco com rastro dourado da
    // lanca e faiscas amarelas do raio ate as pontas se chocarem.
    runeCircle(0.6, "odin", 1.5, 0.95), eyeGlow(0.8, 1.2),
    fx(0.7, "lightning", { actor: "zeus", anchor: "handB", duration: 0.6, scale: 0.55, fill: ZEUS_YEL, color: "#b8860b" }),
    ...swingO(1.55, -100, -10, 0.35), ...swingZ(1.55, -72, -12, 0.35),
    play(1.65, "odin", "punch"), play(1.65, "zeus", "punch"),
    trail(1.55, "gungnir", 0.45, GOLD_FX),
    trail(1.55, "bolt", 0.45, ZEUS_YEL),
    after(1.2, "odin", 0.8, "#7fd4ff"), after(1.2, "zeus", 0.8),
    fx(2.0, "explosion", { x: 540, y: 1300, duration: 1.2, scale: 3.0, fill: "#ffb21f" }),
    thunder(2.0, 540, 1300, 1.0, 2.2),
    fx(2.2, "burst", { x: 540, y: 1300, duration: 0.8, scale: 2.0 }),
    { at: 2.0, action: "shake", duration: 0.6, amount: 22 },
    { at: 2.0, action: "particles", preset: "debris", x: 540, y: 1300, duration: 1.5, burst: 40, color: "#8a7a5a" },
    { at: 2.0, action: "particles", preset: "sparks", x: 500, y: 1300, duration: 0.9, burst: 30, color: ODIN_BLUE, shape: "streak" },
    { at: 2.0, action: "particles", preset: "sparks", x: 580, y: 1300, duration: 0.9, burst: 30, color: ZEUS_YEL, shape: "spark" },
    play(2.0, "odin", "knocked"), play(2.0, "zeus", "knocked"),
    ...swingO(2.0, -10, -130, 0.25), ...swingZ(2.0, -12, -130, 0.25),
    play(3.4, "odin", "stance"), play(3.4, "zeus", "stance"),
    ...swingO(3.4, -130, -68, 0.35), ...swingZ(3.4, -130, -62, 0.35),
  ],
});

// ---- S10 poeira baixa ----
scene({
  id: "shot10", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "dust", art: DUST, x: 540, y: 1500, scale: 2.2, z: 4 }, stormProp(770, 790, 0.85), ...weapons()],
  layers: [arena(true), txt("txt", bigText(["OS DOIS", "DE PÉ!"], { y: 560, size: 110, gap: 130 })), txt("meter", meter(100))],
  tracks: {
    "props.dust.opacity": [[0, 1], [3.0, 0.7], [4.8, 0.15]],
    "props.storm.opacity": [[0, 0.25], [3.0, 0.35], [3.8, 1], [5, 1]],
    ...stormTracks(770, 790),
    // Dizzy stagger in place, still facing each other; at 3.5 both snap
    // back to guard and step in facing the opponent.
    "actors.odin.x": [[0, 310], [1.0, 326, "sineInOut"], [2.0, 306, "sineInOut"], [3.0, 322, "sineInOut"], [3.5, 322], [4.5, 352, "easeInOut"], [5, 352]],
    "actors.zeus.x": [[0, 770], [1.0, 754, "sineInOut"], [2.0, 774, "sineInOut"], [3.0, 758, "sineInOut"], [3.5, 758], [4.5, 728, "easeInOut"], [5, 728]],
  },
  script: [
    ...faceOff(0),
    play(0, "odin", "idle"), play(0, "zeus", "idle"),
    set(0, "odin", "controls.emotion", "dizzy"),
    set(0, "zeus", "controls.emotion", "dizzy"),
    fx(0.2, "smoke", { x: 540, y: 1500, duration: 2.5, scale: 2.5 }),
    // Armas ainda nas maos, caidas com o cansaço; aos 3.5 cada um volta
    // do seu jeito: runas douradas + olho azul (Odin) x nuvem girando,
    // raio do ceu e faiscas no raio da mao (Zeus).
    holdO(0, -82), holdZ(0, -78),
    set(3.5, "odin", "controls.emotion", "determined"),
    set(3.5, "zeus", "controls.emotion", "determined"),
    play(3.5, "odin", "stance"), play(3.5, "zeus", "stance"),
    ...swingO(3.5, -82, -68, 0.35), ...swingZ(3.5, -78, -62, 0.35),
    runeCircle(3.5, "odin", 1.4, 0.9), eyeGlow(3.5, 1.3),
    skyBolt(3.5, 735, 1130, 0.6, 1.1),
    fx(3.5, "sparkle", { actor: "zeus", anchor: "handB", duration: 1.2, scale: 1.1, fill: ZEUS_YEL, color: "#b8860b" }),
  ],
});

// ---- S11 golpe final de Zeus ----
scene({
  id: "shot11", dur: 5, actors: [ODIN, ZEUS],
  props: [...weapons(), stormProp(770, 770, 0.95)],
  layers: [arena(true), txt("txt", bigText(["NÃO SOBREVIVEU"], { y: 560, size: 110 })), txt("meter", meter(100))],
  // Final blow: Zeus charges (power + shoulder back, facing Odin) 0.3-1.15,
  // punch release AT 1.2 = beam/lightning leave his hand (zap SFX 1.2),
  // Odin knocked AT 1.4 = beam impact (impact SFX 1.4), falls back at 1.6
  // (falling is a fall, not a back-turn). Zeus resets to guard facing the
  // fallen Odin, then victory pointUp. Odin guards and back-steps facing
  // Zeus before the hit — never idle, never back-turned.
  tracks: {
    ...stormTracks(770, 770, 9),
    "actors.zeus.x": [[0, 770], [0.3, 770], [1.15, 802, "easeOut"], [1.35, 738, "easeOut"], [2.2, 738], [3.0, 770, "easeInOut"], [5, 770]],
    "actors.odin.x": [[0, 310], [0.8, 310], [1.15, 284, "easeOut"], [1.4, 284], [5, 284]],
  },
  script: [
    ...faceOff(0),
    play(0, "zeus", "stance"), play(0, "odin", "stance"),
    holdO(0, -68), holdZ(0, -62),
    play(0.3, "zeus", "power"),
    set(0, "zeus", "controls.emotion", "angry"),
    // Tempestade girando, raio ramificado do ceu carrega o raio da mao,
    // Zeus aponta a arma e dispara o feixe amarelo/branco dela ate o Odin;
    // trovao branco no impacto. Odin cai com a Gungnir presa a mao.
    ...swingZ(0.3, -62, -72, 0.45),
    fx(0.7, "lightning", { actor: "zeus", anchor: "handB", duration: 0.6, scale: 0.65, fill: ZEUS_YEL, color: "#b8860b" }),
    runeRingHand(0.8, "odin", 0.6, 0.5),
    ...swingZ(0.95, -72, -15, 0.25),
    play(1.2, "zeus", "punch"),
    fx(1.2, "beam", { actor: "zeus", anchor: "handB", to: "odin", duration: 0.9, scale: 1.15, fill: ZEUS_YEL }),
    fx(1.2, "lightning", { x: 380, y: 1300, duration: 0.8, scale: 0.9, fill: ZEUS_YEL, color: "#b8860b" }),
    thunder(1.4, 380, 1300, 0.7, 1.4),
    play(1.4, "odin", "knocked"),
    ...swingO(1.4, -68, -125, 0.2),
    { at: 1.6, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    ...swingO(1.6, -125, -10, 0.7),
    play(1.6, "odin", "down", { duration: 3.2 }),
    { at: 1.3, action: "shake", duration: 0.4, amount: 16 },
    play(2.2, "zeus", "stance"),
    ...swingZ(2.2, -15, -62, 0.35),
    play(3.0, "zeus", "pointUp"),
    ...swingZ(2.8, -62, -90, 0.35),
  ],
});

// ---- S12 Zeus vence + CTA ----
scene({
  id: "shot12", dur: 5.5, actors: [ODIN, ZEUS],
  props: [...weapons(0.9, 1.45), stormProp(770, 760, 0.9)],
  layers: [
    arena(true),
    txt("win", bigText(["ZEUS VENCE!"], { y: 420, size: 120 })),
    txt("cta", bigText(["COMENTA A PRÓXIMA BATALHA!"], { y: 640, size: 54, gap: 76, fill: "#ffffff", sw: 7 })),
    txt("meter", meter(100)),
  ],
  // Winner celebrates facing Odin/camera (face left pinned, never turns
  // his back), then steps in toward the fallen Odin on an x track, bolt
  // prop following, and cheers again. Odin falls back and stays down.
  tracks: {
    "actors.zeus.x": [[0, 770], [2.5, 770], [3.5, 700, "easeInOut"], [5.5, 700]],
    ...stormTracks(770, 760),
  },
  script: [
    ...faceOff(0),
    // Zeus comemora com o raio erguido NA MAO (nada de raio solto ao lado
    // dele), tempestade girando, raio do ceu e trovao branco; Odin caido
    // com a Gungnir ainda presa a mao e as runas azuis se apagando.
    holdO(0, -68), holdZ(0, -90),
    play(0, "zeus", "cheer"),
    skyBolt(0.6, 905, 990, 0.7, 1.2),
    thunder(0.8, 770, 1380, 0.8, 1.3),
    fx(0.5, "sparkle", { actor: "zeus", anchor: "handB", duration: 1.6, scale: 1.2, fill: ZEUS_YEL, color: "#b8860b" }),
    play(1.5, "zeus", "pointUp"),
    play(2.5, "zeus", "stance"),
    ...swingZ(2.5, -90, -62, 0.35),
    play(3.6, "zeus", "cheer"),
    ...swingZ(3.6, -62, -92, 0.3),
    { at: 0.2, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    ...swingO(0.2, -68, -8, 0.7),
    runeCircle(0.2, "odin", 1.8, 0.85, ODIN_BLUE),
    play(1.2, "odin", "down", { duration: 4.3 }),
    fx(0.5, "stars", { actor: "zeus", anchor: "head", duration: 1.5, scale: 1.2, fill: ZEUS_YEL }),
  ],
});

console.log("wrote 14 scenes");
