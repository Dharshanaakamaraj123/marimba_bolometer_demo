export class HeatSource {
  constructor({ x, y }) {
    this.position = { x, y };
    this.hidden = true;
    this.detected = false;
    this.confirmed = false;
    this.connected = false;
  }
}
