import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/core/Game.js";
import { Player } from "../js/entities/Player.js";
import { Tile } from "../js/entities/Tile.js";
import { InputCommands } from "../js/systems/InputSystem.js";
import { MovementSystem } from "../js/systems/MovementSystem.js";
import { TileSystem } from "../js/systems/TileSystem.js";

test("unstable tile crumbles exactly two seconds after entry", () => {
  const player = new Player({ x: 1, y: 0 });
  const tile = new Tile({ x: 1, y: 0, unstable: true });
  const tileSystem = new TileSystem([tile]);

  tileSystem.update(0.5, player);
  assert.equal(tile.occupied, true);
  assert.equal(tile.crumbleTimeRemaining, 2);

  tileSystem.update(1.999, player);
  assert.equal(tile.crumbled, false);
  assert.ok(Math.abs(tile.crumbleTimeRemaining - 0.001) < 1e-10);

  tileSystem.update(0.001, player);
  assert.equal(tile.crumbled, true);
  assert.equal(tile.occupied, false);
});

test("game starts tile timers from fixed-step movement entry events", () => {
  const unstableTile = new Tile({ x: 1, y: 0, unstable: true });
  const game = new Game({
    movementOptions: {
      columns: 3,
      rows: 1,
      cellsPerSecond: 5,
      tiles: [unstableTile],
    },
  });
  game.input.held.add(InputCommands.MOVE_RIGHT);

  game.fixedUpdate(0.1);
  assert.equal(unstableTile.crumbleTimeRemaining, null);
  game.fixedUpdate(0.1);
  assert.equal(game.player.position.x, 1);
  assert.equal(unstableTile.crumbleTimeRemaining, 2);

  game.fixedUpdate(1);
  assert.equal(unstableTile.crumbled, false);
  game.fixedUpdate(1);
  assert.equal(unstableTile.crumbled, true);
});

test("movement cannot enter a tile after it has crumbled", () => {
  const player = new Player();
  const tile = new Tile({ x: 1, y: 0, unstable: true });
  tile.crumbled = true;
  const movementSystem = new MovementSystem(player, {
    columns: 2,
    rows: 1,
    tiles: [tile],
  });

  movementSystem.update(1, {
    isHeld: (command) => command === InputCommands.MOVE_RIGHT,
  });

  assert.deepEqual(player.position, { x: 0, y: 0 });
  assert.equal(movementSystem.target, null);
});
