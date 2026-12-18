import { Game } from "./core/Game.js";
import { HeatSource } from "./entities/HeatSource.js";

const canvas = document.querySelector("#game-canvas");
const uiRoot = document.querySelector("#game-ui");

const game = new Game({
  canvas,
  uiRoot,
  heatSources: [new HeatSource({ x: 10, y: 5 })],
});

game.initialize();
game.start();

window.addEventListener("pagehide", () => {
  game.destroy();
});
