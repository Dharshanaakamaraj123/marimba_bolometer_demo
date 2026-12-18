import { GameState } from "./GameState.js";
import { GameModes } from "./GameState.js";
import { Renderer } from "../rendering/Renderer.js";
import { Hud } from "../ui/Hud.js";
import { InputSystem, InputCommands } from "../systems/InputSystem.js";
import { Player } from "../entities/Player.js";
import { MovementSystem } from "../systems/MovementSystem.js";
import { TileSystem } from "../systems/TileSystem.js";
import { BolometerSystem } from "../systems/BolometerSystem.js";
import { HeatSourceSystem } from "../systems/HeatSourceSystem.js";
import { DampenerSystem } from "../systems/DampenerSystem.js";
import { Camera } from "../rendering/Camera.js";

export class Game {
  constructor({
    canvas,
    uiRoot,
    fixedTimestep = 1000 / 60,
    maxFrameTime = 250,
    movementOptions = {},
    heatSources = [],
  } = {}) {
    this.canvas = canvas;
    this.uiRoot = uiRoot;
    this.state = new GameState();
    this.hud = new Hud(uiRoot);
    this.input = new InputSystem();
    this.player = new Player();
    const cellSize =
      Number.isFinite(movementOptions.cellSize) && movementOptions.cellSize > 0
        ? movementOptions.cellSize
        : 48;
    const viewportWidth = canvas?.width ?? cellSize;
    const viewportHeight = canvas?.height ?? cellSize;
    const columns =
      movementOptions.columns ??
      Math.max(1, Math.floor(viewportWidth / cellSize));
    const rows =
      movementOptions.rows ??
      Math.max(1, Math.floor(viewportHeight / cellSize));
    this.movementSystem = new MovementSystem(this.player, {
      ...movementOptions,
      columns,
      rows,
      tiles: movementOptions.tiles ?? [],
    });
    this.tileSystem = new TileSystem(this.movementSystem.tiles);
    this.heatSourceSystem = new HeatSourceSystem(heatSources);
    this.bolometerSystem = new BolometerSystem();
    this.dampenerSystem = new DampenerSystem();
    this.pendingPitches = [];
    this.lastBolometerFeedback = null;
    this.camera = new Camera({
      viewportWidth,
      viewportHeight,
      levelWidth: columns * cellSize,
      levelHeight: rows * cellSize,
      cellSize,
      followSpeed: movementOptions.cameraFollowSpeed ?? 8,
    });
    this.renderer = new Renderer(canvas, this.camera, {
      columns,
      rows,
      cellSize,
      tiles: this.movementSystem.tiles,
      heatSources: this.heatSourceSystem.heatSources,
    });

    this.fixedTimestep =
      Number.isFinite(fixedTimestep) && fixedTimestep > 0
        ? fixedTimestep
        : 1000 / 60;
    this.fixedTimeStep = this.fixedTimestep;
    this.maxFrameTime =
      Number.isFinite(maxFrameTime) && maxFrameTime > 0
        ? maxFrameTime
        : 250;
    this.accumulator = 0;
    this.lastTimestamp = null;
    this.deltaTime = 0;
    this.animationFrameId = null;
    this.running = false;
    this.initialized = false;
    this.modeBeforeVisibilityPause = null;

    this.frame = this.frame.bind(this);
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
  }

  initialize() {
    if (this.initialized) {
      return;
    }

    this.renderer.initialize();
    this.hud.initialize(this.heatSourceSystem.heatSources.length);
    this.hud.updateDampener(this.dampenerSystem.inDampenerWindow);
    this.input.initialize();
    this.camera.snapToTarget(this.player.position);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    this.initialized = true;
  }

  start() {
    this.initialize();

    if (this.running) {
      return;
    }

    if (this.state.mode === GameModes.LOADING) {
      this.state.setMode(GameModes.PLAYING);
    }

    this.running = true;
    this.accumulator = 0;
    this.lastTimestamp = null;
    this.animationFrameId = requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
    this.accumulator = 0;
    this.lastTimestamp = null;

    if (
      this.animationFrameId !== null &&
      typeof cancelAnimationFrame === "function"
    ) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    } else {
      this.animationFrameId = null;
    }
  }

  destroy() {
    this.stop();

    if (this.initialized) {
      document.removeEventListener("visibilitychange", this.handleVisibilityChange);
      this.input.destroy();
      this.initialized = false;
    }

    this.renderer.destroy();
  }

  frame(timestamp) {
    if (!this.running) {
      return;
    }

    this.processInput();

    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
    }

    const elapsedMilliseconds = Math.min(
      timestamp - this.lastTimestamp,
      this.maxFrameTime,
    );
    this.lastTimestamp = timestamp;
    this.deltaTime = elapsedMilliseconds / 1000;

    if (this.state.mode === GameModes.PLAYING) {
      this.accumulator += elapsedMilliseconds;

      while (this.accumulator >= this.fixedTimestep) {
        const fixedDeltaTime = this.fixedTimestep / 1000;
        this.fixedUpdate(fixedDeltaTime);
        this.accumulator -= this.fixedTimestep;
      }
    } else {
      this.accumulator = 0;
    }

    const interpolationAlpha =
      this.fixedTimestep > 0
        ? Math.min(this.accumulator / this.fixedTimestep, 1)
        : 0;

    this.render(interpolationAlpha);
    this.input.updateFrame();
    this.animationFrameId = requestAnimationFrame(this.frame);
  }

  fixedUpdate(deltaTime) {
    this.dampenerSystem.update(deltaTime);
    this.hud.updateDampener(this.dampenerSystem.inDampenerWindow);
    const enteredTiles = this.movementSystem.update(deltaTime, this.input);
    this.tileSystem.update(deltaTime, this.player, enteredTiles);
    this.bolometerSystem.update(deltaTime);

    for (const pitchId of this.pendingPitches.splice(0)) {
      this.lastBolometerFeedback = this.bolometerSystem.pulse(
        this.player.position,
        this.heatSourceSystem,
        pitchId,
        { dampened: this.dampenerSystem.inDampenerWindow },
      );
      this.hud.updateBolometer(
        this.lastBolometerFeedback,
        this.heatSourceSystem.getDetectedSources().length,
        this.heatSourceSystem.heatSources.length,
      );
    }

    this.camera.update(this.player.position, deltaTime);
    this.update(deltaTime);
  }

  update(deltaTime) {
    void deltaTime;
  }

  processInput() {
    if (this.input.wasPressed(InputCommands.PAUSE)) {
      if (this.state.mode === GameModes.PLAYING) {
        this.pause();
      } else if (this.state.mode === GameModes.PAUSED) {
        this.resume();
      }
      return;
    }

    if (this.state.mode === GameModes.PLAYING) {
      this.pendingPitches.push(...this.input.getPressedPitches());
    }
  }

  render(interpolationAlpha = 0) {
    this.renderer.render(interpolationAlpha);
  }

  pause() {
    if (this.state.mode !== GameModes.PLAYING) {
      return;
    }

    this.state.setMode(GameModes.PAUSED);
    this.pendingPitches.length = 0;
    this.accumulator = 0;
  }

  resume() {
    if (this.state.mode !== GameModes.PAUSED) {
      return;
    }

    this.state.setMode(GameModes.PLAYING);
    this.lastTimestamp = null;
    this.accumulator = 0;
  }

  handleVisibilityChange() {
    if (document.hidden) {
      if (
        this.state.mode === GameModes.PLAYING &&
        this.modeBeforeVisibilityPause === null
      ) {
        this.modeBeforeVisibilityPause = GameModes.PLAYING;
        this.pause();
      }
      return;
    }

    if (this.modeBeforeVisibilityPause === GameModes.PLAYING) {
      this.modeBeforeVisibilityPause = null;
      this.resume();
    }
  }
}
