import { InputCommands } from "./InputSystem.js";

export class MovementSystem {
  constructor(
    player,
    {
      columns = 1,
      rows = 1,
      cellsPerSecond = 5,
      tiles = [],
    } = {},
  ) {
    if (!player?.position) {
      throw new TypeError("MovementSystem requires a player with a position");
    }

    if (!Number.isInteger(columns) || columns < 1) {
      throw new RangeError("Movement grid columns must be a positive integer");
    }

    if (!Number.isInteger(rows) || rows < 1) {
      throw new RangeError("Movement grid rows must be a positive integer");
    }

    if (!Number.isFinite(cellsPerSecond) || cellsPerSecond <= 0) {
      throw new RangeError("Movement speed must be a positive number");
    }

    this.player = player;
    this.columns = columns;
    this.rows = rows;
    this.cellsPerSecond = cellsPerSecond;
    this.tiles = tiles;
    this.target = null;

    this.player.position.x = this.clamp(
      Math.round(this.player.position.x),
      0,
      this.columns - 1,
    );
    this.player.position.y = this.clamp(
      Math.round(this.player.position.y),
      0,
      this.rows - 1,
    );
  }

  update(deltaTime, input) {
    if (!Number.isFinite(deltaTime) || deltaTime <= 0 || !input) {
      return [];
    }

    let remainingDistance = this.cellsPerSecond * deltaTime;
    const enteredTiles = [];

    while (remainingDistance > 0) {
      if (!this.target && !this.beginNextStep(input)) {
        return enteredTiles;
      }

      const axis = this.target.axis;
      const distance = this.target.value - this.player.position[axis];
      const direction = Math.sign(distance);
      const movement = Math.min(Math.abs(distance), remainingDistance);

      this.player.position[axis] += direction * movement;
      remainingDistance -= movement;

      if (movement === Math.abs(distance)) {
        this.player.position[axis] = this.target.value;
        this.target = null;
        enteredTiles.push({
          x: this.player.position.x,
          y: this.player.position.y,
        });
      }
    }

    return enteredTiles;
  }

  beginNextStep(input) {
    const direction = this.getDirection(input);
    if (!direction) {
      return false;
    }

    const axis = direction.axis;
    const nextValue = Math.round(this.player.position[axis]) + direction.offset;
    const limit = axis === "x" ? this.columns : this.rows;

    if (nextValue < 0 || nextValue >= limit) {
      return false;
    }

    const nextX = axis === "x" ? nextValue : this.player.position.x;
    const nextY = axis === "y" ? nextValue : this.player.position.y;
    if (this.isBlockedAt(nextX, nextY)) {
      return false;
    }

    this.target = {
      axis,
      value: nextValue,
    };
    return true;
  }

  isBlockedAt(x, y) {
    return this.tiles.some(
      (tile) =>
        tile.x === x &&
        tile.y === y &&
        (tile.solid === true || tile.crumbled === true),
    );
  }

  getDirection(input) {
    if (input.isHeld(InputCommands.MOVE_UP)) {
      return { axis: "y", offset: -1 };
    }
    if (input.isHeld(InputCommands.MOVE_DOWN)) {
      return { axis: "y", offset: 1 };
    }
    if (input.isHeld(InputCommands.MOVE_LEFT)) {
      return { axis: "x", offset: -1 };
    }
    if (input.isHeld(InputCommands.MOVE_RIGHT)) {
      return { axis: "x", offset: 1 };
    }
    return null;
  }

  clamp(value, min, max) {
    if (!Number.isFinite(value)) {
      return min;
    }
    return Math.max(min, Math.min(max, value));
  }
}
