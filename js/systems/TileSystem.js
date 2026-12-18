export const UNSTABLE_TILE_CRUMBLE_SECONDS = 2;

export class TileSystem {
  constructor(tiles = []) {
    this.tiles = tiles;
  }

  update(deltaTime, player, enteredTiles = []) {
    if (!Number.isFinite(deltaTime) || deltaTime <= 0 || !player?.position) {
      return;
    }

    for (const tile of this.tiles) {
      tile.occupied = false;

      if (
        tile.unstable &&
        !tile.crumbled &&
        Number.isFinite(tile.crumbleTimeRemaining)
      ) {
        tile.crumbleTimeRemaining = Math.max(
          0,
          tile.crumbleTimeRemaining - deltaTime,
        );

        if (tile.crumbleTimeRemaining === 0) {
          tile.crumbled = true;
        }
      }
    }

    for (const position of enteredTiles) {
      this.enterTile(player, this.getTileAt(position.x, position.y));
    }

    for (const tile of this.tiles) {
      tile.occupied = false;
    }

    const { x, y } = player.position;
    if (Number.isInteger(x) && Number.isInteger(y)) {
      const tile = this.getTileAt(x, y);
      if (tile && !tile.crumbled) {
        this.enterTile(player, tile);
      }
    }
  }

  enterTile(player, tile) {
    if (!player?.position || !tile || tile.crumbled) {
      return;
    }

    tile.occupied = true;
    if (tile.unstable && !Number.isFinite(tile.crumbleTimeRemaining)) {
      tile.crumbleTimeRemaining = UNSTABLE_TILE_CRUMBLE_SECONDS;
    }
  }

  getTileAt(x, y) {
    return this.tiles.find((tile) => tile.x === x && tile.y === y) ?? null;
  }
}
