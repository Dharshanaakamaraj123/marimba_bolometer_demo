import { GameState } from "./GameState.js";
import { Renderer } from "../rendering/Renderer.js";
import { Hud } from "../ui/Hud.js";

export class Game {
  constructor({ canvas, uiRoot }) {
    this.canvas = canvas;
    this.uiRoot = uiRoot;
    this.state = new GameState();
    this.renderer = new Renderer(canvas);
    this.hud = new Hud(uiRoot);
  }

  initialize() {
    this.renderer.initialize();
    this.hud.initialize();
  }
}
