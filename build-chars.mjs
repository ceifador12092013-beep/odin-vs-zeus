import { writeFileSync } from "node:fs";
import { cartoonCharacter, birdCharacter } from "@anime-studio/kit";

const odin = cartoonCharacter({
  name: "Odin", build: "elder", skin: "#e8b98a",
  hair: "long", hairColor: "#f5f2ea",
  jaw: "pointy", nose: "long",
  moustache: true, goatee: true, wrinkles: true,
  hat: "cowboy", hatColor: "#1d2f5e",
  top: "jacket", topColor: "#1d2f5e", top2: "#1d2f5e",
  bottom: "longSkirt", bottomColor: "#16264d",
  shoes: "dress", shoeColor: "#4a2f14",
});
const zeus = cartoonCharacter({
  name: "Zeus", build: "big", limbs: "thick", skin: "#e8b98a",
  hair: "perm", hairColor: "#f5f2ea",
  jaw: "square", nose: "wide",
  moustache: true, goatee: true,
  top: "tank", topColor: "#f5f2ea",
  bottom: "longSkirt", bottomColor: "#f5f2ea",
  shoes: "sandals", shoeColor: "#c9a227",
});
const huginn = birdCharacter({ name: "Huginn", kind: "songbird", color: "#14141c", color2: "#2a2a35", beak: "#c9a227" });
const muninn = birdCharacter({ name: "Muninn", kind: "songbird", color: "#14141c", color2: "#2a2a35", beak: "#c9a227" });

writeFileSync("odin.toon.json", JSON.stringify(odin, null, 2));
writeFileSync("zeus.toon.json", JSON.stringify(zeus, null, 2));
writeFileSync("huginn.toon.json", JSON.stringify(huginn, null, 2));
writeFileSync("muninn.toon.json", JSON.stringify(muninn, null, 2));
console.log("odin art keys:", Object.keys(odin.art).filter(k => /hat|cowl|hood/i.test(k)));
console.log("zeus clips:", Object.keys(zeus.clips).length, "odin clips:", Object.keys(odin.clips).length);
console.log("huginn clips:", Object.keys(huginn.clips).join(","));
