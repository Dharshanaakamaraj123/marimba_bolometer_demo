export class Hud {
  constructor(root) {
    this.root = root;
  }

  initialize() {
    if (this.root) {
      this.root.textContent = "";
    }
  }
}
