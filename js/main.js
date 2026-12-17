import { Game } from "./core/Game.js";

const canvas = document.querySelector("#game-canvas");
const uiRoot = document.querySelector("#game-ui");

const game = new Game({
  canvas,
  uiRoot,
});

game.initialize();
game.start();

window.addEventListener("pagehide", () => {
  game.destroy();
});
