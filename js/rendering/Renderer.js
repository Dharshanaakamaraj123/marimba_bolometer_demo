export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas?.getContext("2d") ?? null;
  }

  initialize() {
    if (!this.context && this.canvas) {
      this.context = this.canvas.getContext("2d");
    }

    if (!this.context) {
      return;
    }

    this.context.fillStyle = "#09070d";
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  render(interpolationAlpha = 0) {
    void interpolationAlpha;
  }

  destroy() {
    this.context = null;
  }
}
