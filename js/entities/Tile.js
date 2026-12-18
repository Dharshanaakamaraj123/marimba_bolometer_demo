export class Tile {
  constructor({ x, y, unstable = false, solid = false }) {
    this.x = x;
    this.y = y;
    this.unstable = unstable;
    this.solid = solid;
    this.occupied = false;
    this.crumbled = false;
    this.crumbleTimeRemaining = null;
  }
}
