// validate.mjs [shotId ...] — valida as cenas com o proprio motor
// (parseScene + compileScene do @anime-studio/core) e as regras vigentes:
//  - 1080x1920, 30fps, duracao total 74s (soma dos 14 shots)
//  - comeca direto no cartao VS (shot00a e o primeiro da montagem)
//  - armas presas as maos (grab) em todo shot; so saem da mao no voo do
//    arremesso (janelas permitidas abaixo) e voltam para a mao
//  - walkTo so no cartao VS (shot00a); luta sem bater e voltar de costas
//  - nunca `face` em personagem caido sem `getUp` antes
//  - frases proibidas fora; CTA final "COMENTA A PRÓXIMA BATALHA!"
// Uso: node validate.mjs            (todos os shots)
//      node validate.mjs shot04     (um shot, como no GitHub Actions)
import { readFileSync } from "node:fs";
import { parseScene, compileScene, anchorPosition, propPlacement } from "@anime-studio/core";

const ORDER = ["shot00a", "shot00b", "shot00c", "shot01", "shot02", "shot03", "shot04",
  "shot05", "shot06", "shot07", "shot08", "shot09", "shot10", "shot11", "shot12"];
const DUR = { shot00a: 5.0, shot00b: 2.5, shot00c: 2.5, shot01: 5, shot02: 5, shot03: 5,
  shot04: 8, shot05: 5.5, shot06: 5, shot07: 5, shot08: 5, shot09: 5, shot10: 5, shot11: 5, shot12: 5.5 };
// Janelas em que a arma esta no ar de proposito (arremesso -> volta a mao).
const FLIGHT = { "shot02:bolt": [[1.5, 2.7]], "shot04:gungnir": [[2.6, 4.2]] };
const FORBIDDEN = ["COMENTA A " + "DUPLA", "Z" + "ÁS", "TE " + "ATACA", "TE " + "DEFENDE"];
const WEAPON_OF = { odin: "gungnir", zeus: "bolt" };

const chars = {};
for (const n of ["odin", "zeus", "huginn", "muninn"]) chars[n] = JSON.parse(readFileSync(`${n}.toon.json`, "utf8"));
const assets = { characters: chars };

const wanted = process.argv.slice(2).length ? process.argv.slice(2) : ORDER;
let failures = 0;
const fail = (id, msg) => { failures++; console.log(`FAIL ${id}: ${msg}`); };

for (const id of wanted) {
  const raw = readFileSync(`${id}.scene.json`, "utf8");
  const doc = JSON.parse(raw);
  if (doc.width !== 1080 || doc.height !== 1920 || doc.fps !== 30) fail(id, `formato ${doc.width}x${doc.height}@${doc.fps}`);
  if (doc.duration !== DUR[id]) fail(id, `duracao ${doc.duration} != ${DUR[id]}`);
  for (const f of FORBIDDEN) if (raw.includes(f)) fail(id, `frase proibida na cena: ${f}`);
  if (id === "shot12" && !raw.includes("COMENTA A PRÓXIMA BATALHA!")) fail(id, "CTA final ausente");

  // walkTo so no cartao VS; face nunca em caido sem getUp antes.
  const down = new Set();
  for (const a of [...doc.script].sort((x, y) => x.at - y.at)) {
    if (a.action === "walkTo" && id !== "shot00a") fail(id, `walkTo fora do cartao VS em ${a.at}s (${a.actor})`);
    if (a.action === "fall") down.add(a.actor);
    if (a.action === "getUp") down.delete(a.actor);
    if (a.action === "face" && down.has(a.actor)) fail(id, `face em ${a.actor} caido sem getUp antes (${a.at}s)`);
  }

  // Compila com o motor (parseScene valida + compileScene resolve grabs/fx).
  let scene;
  try {
    scene = compileScene(parseScene(doc, assets), assets);
  } catch (e) {
    fail(id, `nao compilou: ${e.message}`);
    continue;
  }
  for (const w of scene.warnings || []) fail(id, `warning do motor: ${JSON.stringify(w)}`);

  // Cobertura do grab: arma na mao o shot inteiro, exceto voo permitido.
  for (const actor of doc.actors) {
    const weapon = WEAPON_OF[actor.id];
    if (!weapon) continue;
    const prop = scene.props.find((pr) => pr.id === weapon);
    if (!prop) { fail(id, `${actor.id} sem arma (${weapon})`); continue; }
    const spans = prop.grabs.filter((g) => g.actor === actor.id)
      .map((g) => [g.start, Math.min(g.end, doc.duration)]).sort((a, b) => a[0] - b[0]);
    const allowed = FLIGHT[`${id}:${weapon}`] || [];
    let t = 0;
    for (const [a, b] of spans) {
      if (a > t + 0.001 && !allowed.some(([x, y]) => t >= x - 0.001 && a <= y + 0.001))
        fail(id, `${weapon} fora da mao de ${actor.id} entre ${t.toFixed(2)}s e ${a.toFixed(2)}s`);
      t = Math.max(t, b);
    }
    if (t < doc.duration - 0.001 && !allowed.some(([x, y]) => t >= x - 0.001 && doc.duration <= y + 0.001))
      fail(id, `${weapon} fora da mao de ${actor.id} de ${t.toFixed(2)}s ate o fim`);
    // Posicao: no meio do shot (fora de voo) o cabo esta no anchor da mao.
    const mid = doc.duration / 2;
    if (!allowed.some(([x, y]) => mid >= x && mid <= y)) {
      const grab = prop.grabs.find((g) => g.actor === actor.id && mid >= g.start && mid < g.end);
      if (grab) {
        const hand = anchorPosition(scene, actor.id, grab.anchor, mid);
        const place = propPlacement(scene, prop, mid);
        const dist = Math.hypot(place.x - hand[0], place.y - hand[1]);
        if (dist > 2) fail(id, `${weapon} a ${dist.toFixed(0)}px da mao de ${actor.id} em ${mid}s`);
      }
    }
  }
  const fxTypes = [...new Set(doc.script.filter((a) => a.action === "fx").map((a) => a.type))].join(",");
  console.log(`OK ${id} ${doc.duration}s fx=[${fxTypes}]`);
}

if (!process.argv.slice(2).length) {
  const total = ORDER.reduce((acc, id) => acc + DUR[id], 0);
  console.log(`TOTAL ${total}s (14 shots, comeca no shot00a = cartao VS)`);
  if (total !== 74) fail("total", `duracao total ${total} != 74`);
}
console.log(failures ? `VALIDACAO FALHOU: ${failures} problema(s)` : "VALIDACAO OK");
process.exit(failures ? 1 : 0);
