export class Tile {
  constructor({ x, y, unstable = false }) {
    this.x = x;
    this.y = y;
    this.unstable = unstable;
    this.occupied = false;
    this.crumbled = false;
  }
}
