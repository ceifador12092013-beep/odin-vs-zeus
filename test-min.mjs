import { writeFileSync } from "node:fs";
import { cartoonCharacter } from "@anime-studio/kit";

const maya = cartoonCharacter({
  name: "Maya", build: "woman", female: true, skin: "#a8704f",
  hair: "puffs", hairColor: "#2a1b14", top: "jacket", topColor: "#ff6b5b",
  bottom: "pants", bottomColor: "#2f3a5c", shoes: "sneakers", shoeColor: "#f4f1ea",
});
writeFileSync("test-maya.toon.json", JSON.stringify(maya, null, 2));
const scene = {
  format: "toon-scene", version: 1, width: 540, height: 960, fps: 30, duration: 3,
  background: "#2b1a4a",
  characters: { maya: "test-maya.toon.json" },
  actors: [{ id: "maya", character: "maya", x: 270, y: 900 }],
  script: [{ at: 0, actor: "maya", action: "play", clip: "wave" }],
};
writeFileSync("test.scene.json", JSON.stringify(scene, null, 2));
console.log("wrote test files, maya keys:", Object.keys(maya).join(","));
