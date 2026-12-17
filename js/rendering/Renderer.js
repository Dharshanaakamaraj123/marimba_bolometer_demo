import { AmphitheaterRenderer } from "./AmphitheaterRenderer.js";

export class Renderer {
  constructor(canvas, camera = null, level = null) {
    this.canvas = canvas;
    this.camera = camera;
    this.level = level;
    this.context = canvas?.getContext("2d") ?? null;
    this.amphitheaterRenderer = null;
  }

  initialize() {
    if (!this.context && this.canvas) {
      this.context = this.canvas.getContext("2d");
    }

    if (!this.context) {
      return;
    }

    if (this.level) {
      this.amphitheaterRenderer = new AmphitheaterRenderer(
        this.context,
        this.level,
      );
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
      this.amphitheaterRenderer?.render();
    } finally {
      this.context.restore();
    }
  }

  destroy() {
    this.context = null;
    this.amphitheaterRenderer = null;
  }
}
