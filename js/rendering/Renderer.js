export class Renderer {
  constructor(canvas, camera = null) {
    this.canvas = canvas;
    this.camera = camera;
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

    if (!this.context || !this.canvas) {
      return;
    }

    this.context.fillStyle = "#09070d";
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.context.save();

    try {
      this.camera?.applyTransform(this.context);
    } finally {
      this.context.restore();
    }
  }

  destroy() {
    this.context = null;
  }
}
