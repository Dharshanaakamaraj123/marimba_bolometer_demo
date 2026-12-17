export class Player {
  constructor(position = { x: 0, y: 0 }) {
    this.position = { ...position };
  }
}
