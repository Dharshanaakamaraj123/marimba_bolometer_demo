import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/core/Game.js";
import { GameModes } from "../js/core/GameState.js";
import { HeatSource } from "../js/entities/HeatSource.js";
import { DampenerSystem } from "../js/systems/DampenerSystem.js";

test("dampener opens and closes its off-beat window on the configured cycle", () => {
  const dampener = new DampenerSystem({
    cycleDuration: 2,
    windowStart: 0.75,
    windowDuration: 0.5,
  });

  assert.equal(dampener.update(0.74), false);
  assert.equal(dampener.update(0.01), true);
  assert.equal(dampener.update(0.49), true);
  assert.equal(dampener.update(0.01), false);
  assert.equal(dampener.update(0.75), false);
  assert.equal(dampener.update(0.75), true);
});

test("keyboard pitch is dampened off-beat and accepted in a safe window", () => {
  const source = new HeatSource({ x: 1, y: 0 });
  const uiRoot = { textContent: "" };
  const game = new Game({
    uiRoot,
    heatSources: [source],
    movementOptions: { columns: 2, rows: 1 },
  });
  game.state.setMode(GameModes.PLAYING);
  game.hud.initialize(1);
  game.fixedUpdate(0.75);
  assert.equal(game.dampenerSystem.inDampenerWindow, true);

  game.input.handleKeyDown({
    code: "Digit1",
    preventDefault() {},
  });
  game.processInput();
  game.fixedUpdate(1 / 60);

  assert.equal(game.lastBolometerFeedback.status, "dampened");
  assert.equal(game.lastBolometerFeedback.accepted, false);
  assert.equal(source.detected, false);
  assert.match(uiRoot.textContent, /DAMPENER ACTIVE/);
  assert.match(uiRoot.textContent, /PITCH DAMPENED/);

  game.input.updateFrame();
  game.input.handleKeyUp({ code: "Digit1", preventDefault() {} });
  game.fixedUpdate(0.5);
  assert.equal(game.dampenerSystem.inDampenerWindow, false);

  game.input.handleKeyDown({
    code: "Digit1",
    preventDefault() {},
  });
  game.processInput();
  game.fixedUpdate(1 / 60);

  assert.equal(game.lastBolometerFeedback.status, "detected");
  assert.equal(game.lastBolometerFeedback.accepted, true);
  assert.equal(source.detected, true);
  assert.match(uiRoot.textContent, /DAMPENER CLEAR/);
  assert.match(uiRoot.textContent, /PITCH ACCEPTED/);
});
