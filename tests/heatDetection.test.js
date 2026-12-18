import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/core/Game.js";
import { GameModes } from "../js/core/GameState.js";
import { HeatSource } from "../js/entities/HeatSource.js";
import { AmphitheaterRenderer } from "../js/rendering/AmphitheaterRenderer.js";
import { BolometerSystem } from "../js/systems/BolometerSystem.js";
import { HeatSourceSystem } from "../js/systems/HeatSourceSystem.js";
import { InputCommands } from "../js/systems/InputSystem.js";

test("bolometer signal strengthens toward a source and reveals it at threshold", () => {
  const source = new HeatSource({ x: 3, y: 0 });
  const heatSourceSystem = new HeatSourceSystem([source]);
  const bolometer = new BolometerSystem();

  const distantPulse = bolometer.pulse(
    { x: 0, y: 0 },
    heatSourceSystem,
    InputCommands.PITCH_1,
  );
  assert.equal(distantPulse.signalStrength, 0.25);
  assert.equal(distantPulse.direction, "E");
  assert.equal(source.hidden, true);

  const nearbyPulse = bolometer.pulse(
    { x: 2, y: 0 },
    heatSourceSystem,
    InputCommands.PITCH_2,
  );
  assert.equal(nearbyPulse.signalStrength, 0.5);
  assert.equal(nearbyPulse.status, "detected");
  assert.equal(source.detected, true);
  assert.equal(source.hidden, false);
  assert.equal(source.confirmed, false);
  assert.equal(source.connected, false);
});

test("game applies queued pitch input during fixed updates and displays feedback", () => {
  const source = new HeatSource({ x: 1, y: 0 });
  const uiRoot = { textContent: "" };
  const game = new Game({
    uiRoot,
    heatSources: [source],
    movementOptions: { columns: 2, rows: 1 },
  });
  game.state.setMode(GameModes.PLAYING);
  game.hud.initialize(1);
  assert.match(uiRoot.textContent, /PRESS 1-7 TO PULSE BOLOMETER/);
  game.input.pressed.add(InputCommands.PITCH_3);

  game.processInput();
  assert.equal(source.detected, false);
  game.fixedUpdate(1 / 60);

  assert.equal(source.detected, true);
  assert.match(uiRoot.textContent, /HEAT SOURCE DETECTED/);
  assert.match(uiRoot.textContent, /SIGNAL 50%/);
  assert.match(uiRoot.textContent, /DIRECTION E/);
  assert.equal(game.pendingPitches.length, 0);
});

test("amphitheater renderer marks detected sources but hides undiscovered ones", () => {
  const source = new HeatSource({ x: 0, y: 0 });
  const context = {
    arcCalls: 0,
    fillTextCalls: 0,
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    arc() {
      this.arcCalls += 1;
    },
    fill() {},
    stroke() {},
    setLineDash() {},
    fillText() {
      this.fillTextCalls += 1;
    },
    save() {},
    restore() {},
  };
  const renderer = new AmphitheaterRenderer(context, {
    columns: 1,
    rows: 1,
    cellSize: 48,
    heatSources: [source],
  });

  renderer.render();
  assert.equal(context.arcCalls, 0);
  assert.equal(context.fillTextCalls, 0);

  source.detected = true;
  source.hidden = false;
  renderer.render();
  assert.equal(context.arcCalls, 2);
  assert.equal(context.fillTextCalls, 1);
});
