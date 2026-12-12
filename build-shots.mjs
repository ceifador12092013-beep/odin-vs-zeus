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
  // Guard facing each other; at 3.0 both power up and step IN facing the
  // opponent (placement tracks, no flip) as the zap SFX hits at 3.5.
  tracks: {
    "actors.odin.x": [[0, 310], [3.0, 310], [3.5, 340, "easeOut"], [5, 340]],
    "actors.zeus.x": [[0, 770], [3.0, 770], [3.5, 740, "easeOut"], [5, 740]],
  },
  script: [
    ...faceOff(0),
    play(0, "odin", "stance"), play(0, "zeus", "stance"),
    fx(0, "fire", { x: 130, y: 700, duration: 5, scale: 0.6 }),
    fx(0, "fire", { x: 950, y: 700, duration: 5, scale: 0.6 }),
    play(3.0, "odin", "power"), play(3.0, "zeus", "power"),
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
  props: [{ id: "bolt", art: BOLT, x: 662, y: 1386, scale: 1.4, z: 5 }],
  layers: [arena(), txt("crash", bigText(["CRASH!"], { y: 1000, size: 170 })), txt("meter", meter(20))],
  tracks: {
    "props.bolt.x": [[1.5, 662], [2.2, 380]],
    "props.bolt.y": [[1.5, 1386], [2.2, 1300]],
    "props.bolt.opacity": [[0, 0], [1.4, 0], [1.5, 1], [2.2, 1], [2.4, 0]],
    // Zeus: charge back (facing left), thrust forward on release, back to guard.
    "actors.zeus.x": [[0, 770], [0.7, 770], [1.45, 805, "easeOut"], [1.65, 740, "easeOut"], [2.2, 770, "easeInOut"], [5, 770]],
    // Odin: guard, facing back-step dodge, knocked recoil, recover facing Zeus.
    "actors.odin.x": [[0, 310], [1.9, 310], [2.15, 282, "easeOut"], [2.2, 282], [2.45, 245, "easeOut"], [3.1, 245], [3.7, 285, "easeInOut"], [5, 285]],
    "actors.odin.y": [[0, GROUND], [1.9, GROUND], [2.02, GROUND - 22], [2.15, GROUND], [5, GROUND]],
  },
  script: [
    ...faceOff(0),
    play(0, "zeus", "stance"), play(0, "odin", "stance"),
    play(0.7, "zeus", "power"),
    play(1.5, "zeus", "punch"),
    fx(1.5, "lightning", { actor: "zeus", anchor: "hand", duration: 0.7, scale: 1.6 }),
    play(2.2, "odin", "knocked"),
    fx(2.2, "impact", { x: 380, y: 1300, duration: 0.6, scale: 1.4 }),
    fx(2.2, "burst", { x: 380, y: 1300, duration: 0.6, scale: 1.5 }),
    play(2.4, "zeus", "stance"),
    play(3.1, "odin", "stance"),
    cam(1.2, { x: 700, y: 1250, zoom: 1.15, duration: 0.6 }),
    cam(2.6, { x: 540, y: 960, zoom: 1.0, duration: 0.8 }),
  ],
});

// ---- S03 Odin atingido, cai de joelho ----
scene({
  id: "shot03", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "dust", art: DUST, x: 310, y: 1600, scale: 1.2, z: 4 }],
  layers: [arena(), txt("txt", bigText(["CADA RAIO", "= + CHOQUE"], { y: 560, size: 100, gap: 125 })), txt("meter", meter(20))],
  tracks: {
    "props.dust.opacity": [[0, 0], [0.9, 0], [1.0, 1], [3.5, 0.6], [4.8, 0]],
    // Zeus presses in facing Odin while he gets up (no back-turn, no walkTo).
    "actors.zeus.x": [[0, 770], [2.8, 770], [3.4, 740, "easeInOut"], [5, 740]],
  },
  script: [
    ...faceOff(0),
    { at: 0.2, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    play(0.2, "odin", "down", { duration: 3.4 }),
    fx(1.0, "dust", { x: 310, y: 1600, duration: 1.2, scale: 1.5 }),
    play(0, "zeus", "stance"),
    play(1.2, "zeus", "cheer"),
    play(2.8, "zeus", "stance"),
    // Rises already facing Zeus and ends in guard, never with his back turned.
    { at: 3.6, actor: "odin", action: "getUp", duration: 1.2 },
    face(4.8, "odin", "right"),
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
  props: [{ id: "gungnir", art: GUNGNIR, x: 380, y: 1396, scale: 1.0, rotation: -50, z: 5 }],
  layers: [arena(), txt("txt", bigText(["O TRUQUE", "DE ODIN"], { y: 560, size: 100, gap: 125 })), txt("meter", meter(50))],
  tracks: {
    "props.gungnir.x": [[0, 380], [2.6, 380], [3.3, 700]],
    "props.gungnir.y": [[0, 1396], [2.6, 1396], [3.3, 1250]],
    "props.gungnir.rotation": [[0, -50], [2.6, -50], [3.3, -75]],
    // Crows dive on placement tracks (face right, toward Zeus); to return
    // they explicitly face left at 5.0 and fly back head-first, then face
    // Zeus again. No walkTo anywhere in the shot.
    "actors.huginn.x": [[0, 200], [0.3, 200], [2.3, 760, "easeIn"], [5.0, 760], [6.5, 300, "easeInOut"], [8, 300]],
    "actors.huginn.y": [[0, 700], [0.3, 700], [2.3, 1050, "easeIn"], [5.0, 1050], [6.5, 750, "easeInOut"], [8, 750]],
    "actors.muninn.x": [[0, 150], [0.6, 150], [2.6, 800, "easeIn"], [5.0, 800], [6.5, 250, "easeInOut"], [8, 250]],
    "actors.muninn.y": [[0, 850], [0.6, 850], [2.6, 1150, "easeIn"], [5.0, 1150], [6.5, 900, "easeInOut"], [8, 900]],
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
    play(0, "huginn", "fly"), play(0, "muninn", "fly"),
    play(2.0, "zeus", "scared"),
    play(2.3, "zeus", "punch"),
    // Gungnir: charge 2.2-2.55, punch throw AT 2.6 = spear leaves the hand
    // (spear SFX 2.6), impact fx + Zeus knocked AT 3.3 = spear arrival.
    play(2.2, "odin", "power"),
    play(2.6, "odin", "punch"),
    fx(3.3, "impact", { x: 700, y: 1250, duration: 0.7, scale: 1.6 }),
    play(3.3, "zeus", "knocked"),
    play(3.6, "odin", "stance"),
    play(4.4, "zeus", "stance"),
    face(5.0, "huginn", "left"), face(5.0, "muninn", "left"),
    face(6.5, "huginn", "right"), face(6.5, "muninn", "right"),
  ],
});

// ---- S05 esfera gigante de raios ----
scene({
  id: "shot05", dur: 5.5, actors: [ODIN, ZEUS],
  props: [{ id: "sphere", art: SPHERE, x: 662, y: 1180, scale: 0.2, z: 5 }],
  layers: [arena(), txt("txt", bigText(["O TRUQUE DE ZEUS", "ELE VIRA CINZA"], { y: 560, size: 90, gap: 112 })), txt("meter", meter(50))],
  tracks: {
    // Sphere grows over Zeus's raised hands in sync with his body rising
    // on the y track (same 0.8-2.5 window); full size + zap at 2.5.
    "props.sphere.scale": [[0, 0.2], [0.8, 0.25], [2.5, 1.1, "easeInOut"], [4.5, 1.3]],
    "props.sphere.y": [[0, 1250], [0.8, 1240], [2.5, 1180, "easeInOut"], [4.5, 1160]],
    "actors.zeus.y": [[0, GROUND], [0.8, GROUND], [2.5, GROUND - 45, "easeInOut"], [4.5, GROUND - 55], [5.5, GROUND - 55]],
    // Odin is NOT idle: guard stance, back-stepping facing Zeus in two
    // footwork hops as the sphere grows, scared at its peak, back to guard.
    "actors.odin.x": [[0, 310], [0.8, 310], [1.15, 282, "easeOut"], [1.6, 282], [1.95, 254, "easeOut"], [5.5, 254]],
    "actors.odin.y": [[0, GROUND], [0.8, GROUND], [0.97, GROUND - 20], [1.15, GROUND], [1.6, GROUND], [1.77, GROUND - 20], [1.95, GROUND], [5.5, GROUND]],
  },
  script: [
    ...faceOff(0),
    play(0, "zeus", "power"), play(0, "odin", "stance"),
    { at: 0, action: "particles", preset: "sparks", x: 662, y: 1180, duration: 5.0, rate: 40, color: "#ffd23f" },
    fx(2.5, "lightning", { x: 662, y: 1180, duration: 0.8, scale: 1.5 }),
    fx(3.5, "lightning", { x: 662, y: 1180, duration: 0.6, scale: 1.2 }),
    fx(4.5, "burst", { x: 662, y: 1160, duration: 0.6, scale: 1.2 }),
    play(4.0, "odin", "scared"),
    play(4.8, "odin", "stance"),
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
  props: [{ id: "shield", art: SHIELD, x: 430, y: 1350, scale: 1.0, z: 5 }],
  layers: [arena(), txt("txt", bigText(["VOCÊ SOBREVIVEU"], { y: 560, size: 100 })), txt("meter", meter(50))],
  tracks: {
    "props.shield.x": [[0, 385], [0.1, 385], [0.6, 430, "easeOut"], [0.8, 430], [1.05, 390, "easeOut"], [1.4, 390], [1.75, 462, "easeOut"], [2.1, 462], [2.45, 534, "easeOut"], [2.8, 534], [3.15, 605, "easeOut"], [5, 605]],
    "props.shield.y": [[0, 1460], [0.1, 1460], [0.6, 1350, "easeOut"], [1.4, 1350], [1.57, 1332], [1.75, 1350], [2.1, 1350], [2.27, 1332], [2.45, 1350], [2.8, 1350], [2.97, 1332], [3.15, 1350], [3.8, 1430], [5, 1430]],
    "props.shield.opacity": [[0, 0], [0.15, 1], [3.4, 1], [3.8, 0], [5, 0]],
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
    fx(0.8, "lightning", { x: 430, y: 1350, duration: 0.7, scale: 1.4 }),
    fx(0.8, "impact", { x: 430, y: 1350, duration: 0.5, scale: 1.2 }),
    fx(0.8, "stars", { x: 430, y: 1350, duration: 0.7, scale: 1.3 }),
    fx(0.8, "burst", { x: 430, y: 1350, duration: 0.5, scale: 1.0 }),
    play(1.4, "odin", "stance"), play(1.4, "zeus", "stance"),
    play(3.4, "odin", "stance"), play(3.4, "zeus", "scared"),
    play(3.8, "odin", "power"), play(4.2, "zeus", "stance"),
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
    play(0.8, "zeus", "run"),
    after(0.8, "zeus", 0.5),
    play(1.25, "zeus", "jump"),
    play(1.6, "zeus", "punch"),
    fx(1.6, "lightning", { x: 520, y: 1400, duration: 0.6, scale: 1.5 }),
    fx(1.6, "impact", { x: 520, y: 1400, duration: 0.6, scale: 1.4 }),
    fx(1.6, "burst", { x: 520, y: 1400, duration: 0.6, scale: 1.5 }),
    fx(1.6, "stars", { x: 520, y: 1400, duration: 0.6, scale: 1.3 }),
    fx(2.0, "lightning", { x: 520, y: 1400, duration: 0.5, scale: 1.2 }),
    play(1.6, "odin", "knocked"),
    { at: 1.6, action: "shake", duration: 0.4, amount: 14 },
    play(2.1, "zeus", "stance"),
    play(2.8, "odin", "stance"),
  ],
});

// ---- S08 golpe final ----
scene({
  id: "shot08", dur: 5, actors: [ODIN, ZEUS],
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
    play(1.0, "odin", "punch"), play(1.2, "zeus", "punch"),
    fx(1.0, "lightning", { actor: "odin", anchor: "hand", duration: 0.8, scale: 1.3 }),
    fx(1.2, "lightning", { actor: "zeus", anchor: "hand", duration: 0.8, scale: 1.3 }),
    play(2.2, "odin", "stance"), play(2.2, "zeus", "stance"),
    play(3.4, "odin", "power"), play(3.4, "zeus", "power"),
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
  // Weapon clash: both charge back facing each other 0.6-1.2, advance
  // converging (x tracks) 1.2-2.0 with punch, weapons meet at centre x=540
  // AT 2.0 = explosion/shockwave frame (explosion SFX 2.0) and both are
  // knocked AT 2.0, recoiling backward FACING each other, then guard again.
  tracks: {
    "props.gungnir.x": [[0, 480], [1.2, 480], [2.0, 540, "easeIn"]],
    "props.bolt.x": [[0, 600], [1.2, 600], [2.0, 540, "easeIn"]],
    "props.gungnir.opacity": [[0, 1], [2.0, 1], [2.05, 0]],
    "props.bolt.opacity": [[0, 1], [2.0, 1], [2.05, 0]],
    "actors.odin.x": [[0, 420], [0.6, 420], [1.2, 394, "easeOut"], [2.0, 470, "easeIn"], [2.35, 358, "easeOut"], [3.4, 358], [4.4, 390, "easeInOut"], [5, 390]],
    "actors.zeus.x": [[0, 660], [0.6, 660], [1.2, 686, "easeOut"], [2.0, 610, "easeIn"], [2.35, 722, "easeOut"], [3.4, 722], [4.4, 690, "easeInOut"], [5, 690]],
    "actors.odin.y": [[0, GROUND], [2.0, GROUND], [2.17, GROUND - 60, "easeOut"], [2.4, GROUND, "easeIn"], [5, GROUND]],
    "actors.zeus.y": [[0, GROUND], [2.0, GROUND], [2.17, GROUND - 60, "easeOut"], [2.4, GROUND, "easeIn"], [5, GROUND]],
  },
  script: [
    ...faceOff(0),
    play(0, "odin", "stance"), play(0, "zeus", "stance"),
    play(0.6, "odin", "power"), play(0.6, "zeus", "power"),
    play(1.65, "odin", "punch"), play(1.65, "zeus", "punch"),
    after(1.2, "odin", 0.8, "#7fd4ff"), after(1.2, "zeus", 0.8),
    fx(2.0, "explosion", { x: 540, y: 1300, duration: 1.2, scale: 3.0 }),
    fx(2.0, "shockwave", { x: 540, y: 1300, duration: 1.0, scale: 2.5 }),
    fx(2.2, "burst", { x: 540, y: 1300, duration: 0.8, scale: 2.0 }),
    { at: 2.0, action: "shake", duration: 0.6, amount: 22 },
    { at: 2.0, action: "particles", preset: "debris", x: 540, y: 1300, duration: 1.5, burst: 40, color: "#8a7a5a" },
    play(2.0, "odin", "knocked"), play(2.0, "zeus", "knocked"),
    play(3.4, "odin", "stance"), play(3.4, "zeus", "stance"),
  ],
});

// ---- S10 poeira baixa ----
scene({
  id: "shot10", dur: 5, actors: [ODIN, ZEUS],
  props: [{ id: "dust", art: DUST, x: 540, y: 1500, scale: 2.2, z: 4 }],
  layers: [arena(true), txt("txt", bigText(["OS DOIS", "DE PÉ!"], { y: 560, size: 110, gap: 130 })), txt("meter", meter(100))],
  tracks: {
    "props.dust.opacity": [[0, 1], [3.0, 0.7], [4.8, 0.15]],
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
    set(3.5, "odin", "controls.emotion", "determined"),
    set(3.5, "zeus", "controls.emotion", "determined"),
    play(3.5, "odin", "stance"), play(3.5, "zeus", "stance"),
  ],
});

// ---- S11 golpe final de Zeus ----
scene({
  id: "shot11", dur: 5, actors: [ODIN, ZEUS],
  layers: [arena(true), txt("txt", bigText(["NÃO SOBREVIVEU"], { y: 560, size: 110 })), txt("meter", meter(100))],
  // Final blow: Zeus charges (power + shoulder back, facing Odin) 0.3-1.15,
  // punch release AT 1.2 = beam/lightning leave his hand (zap SFX 1.2),
  // Odin knocked AT 1.4 = beam impact (impact SFX 1.4), falls back at 1.6
  // (falling is a fall, not a back-turn). Zeus resets to guard facing the
  // fallen Odin, then victory pointUp. Odin guards and back-steps facing
  // Zeus before the hit — never idle, never back-turned.
  tracks: {
    "actors.zeus.x": [[0, 770], [0.3, 770], [1.15, 802, "easeOut"], [1.35, 738, "easeOut"], [2.2, 738], [3.0, 770, "easeInOut"], [5, 770]],
    "actors.odin.x": [[0, 310], [0.8, 310], [1.15, 284, "easeOut"], [1.4, 284], [5, 284]],
  },
  script: [
    ...faceOff(0),
    play(0, "zeus", "stance"), play(0, "odin", "stance"),
    play(0.3, "zeus", "power"),
    set(0, "zeus", "controls.emotion", "angry"),
    play(1.2, "zeus", "punch"),
    fx(1.2, "beam", { actor: "zeus", anchor: "hand", x: 380, y: 1300, duration: 0.9, scale: 1.6 }),
    fx(1.2, "lightning", { x: 380, y: 1300, duration: 0.8, scale: 1.8 }),
    play(1.4, "odin", "knocked"),
    { at: 1.6, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    play(1.6, "odin", "down", { duration: 3.2 }),
    { at: 1.3, action: "shake", duration: 0.4, amount: 16 },
    play(2.2, "zeus", "stance"),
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
  // Winner celebrates facing Odin/camera (face left pinned, never turns
  // his back), then steps in toward the fallen Odin on an x track, bolt
  // prop following, and cheers again. Odin falls back and stays down.
  tracks: {
    "actors.zeus.x": [[0, 770], [2.5, 770], [3.5, 700, "easeInOut"], [5.5, 700]],
    "props.bolt.x": [[0, 620], [2.5, 620], [3.5, 660, "easeInOut"], [5.5, 660]],
    "props.bolt.y": [[0, 1000], [2.5, 1000], [3.5, 950, "easeInOut"], [5.5, 950]],
  },
  script: [
    ...faceOff(0),
    play(0, "zeus", "cheer"),
    play(1.5, "zeus", "pointUp"),
    play(2.5, "zeus", "stance"),
    play(3.6, "zeus", "cheer"),
    { at: 0.2, actor: "odin", action: "fall", side: "back", duration: 1.0 },
    play(1.2, "odin", "down", { duration: 4.3 }),
    fx(0.5, "stars", { actor: "zeus", anchor: "head", duration: 1.5, scale: 1.2 }),
  ],
});

console.log("wrote 14 scenes");
