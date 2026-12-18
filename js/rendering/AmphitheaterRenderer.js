export class AmphitheaterRenderer {
  constructor(context, { columns, rows, cellSize, tiles = [], heatSources = [] }) {
    this.context = context;
    this.columns = columns;
    this.rows = rows;
    this.cellSize = cellSize;
    this.heatSources = heatSources;
    this.tiles = new Map(
      tiles.map((tile) => [`${tile.x},${tile.y}`, tile]),
    );
  }

  render() {
    for (let y = 0; y < this.rows; y += 1) {
      for (let x = 0; x < this.columns; x += 1) {
        this.renderTile(x, y, this.tiles.get(`${x},${y}`));
      }
    }

    this.renderDetectedHeatSources();
  }

  renderDetectedHeatSources() {
    for (const source of this.heatSources) {
      if (!source.detected && source.hidden !== false) {
        continue;
      }

      const { context, cellSize } = this;
      const centerX = (source.position.x + 0.5) * cellSize;
      const centerY = (source.position.y + 0.5) * cellSize;
      const radius = cellSize * 0.2;

      context.save();
      context.shadowColor = "#ff744f";
      context.shadowBlur = cellSize * 0.25;
      context.fillStyle = "#ff744f";
      context.beginPath();
      context.arc(centerX, centerY, radius, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#ffe1aa";
      context.lineWidth = Math.max(2, cellSize * 0.05);
      context.beginPath();
      context.arc(centerX, centerY, radius * 1.6, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = "#fff4d8";
      context.font = `bold ${Math.max(10, cellSize * 0.24)}px sans-serif`;
      context.textAlign = "left";
      context.textBaseline = "middle";
      context.fillText("HEAT SOURCE", centerX + radius * 1.8, centerY);
      context.restore();
    }
  }

  renderTile(column, row, tile) {
    const { context, cellSize } = this;
    const x = column * cellSize;
    const y = row * cellSize;
    const inset = Math.min(2, cellSize * 0.05);
    const tileX = x + inset;
    const tileY = y + inset;
    const tileSize = cellSize - inset * 2;

    if (tile?.crumbled) {
      context.fillStyle = "#08060c";
      context.fillRect(tileX, tileY, tileSize, tileSize);
      context.strokeStyle = "#60404e";
      context.lineWidth = Math.max(1, cellSize * 0.025);
      context.strokeRect(tileX + inset, tileY + inset, tileSize - inset * 2, tileSize - inset * 2);
      return;
    }

    if (tile?.solid) {
      this.renderSolidTile(tileX, tileY, tileSize);
      return;
    }

    if (tile?.unstable) {
      this.renderUnstableTile(tileX, tileY, tileSize);
      return;
    }

    this.renderFloorTile(tileX, tileY, tileSize, column, row);
  }

  renderFloorTile(x, y, size, column, row) {
    const { context, cellSize } = this;
    context.fillStyle = (column + row) % 2 === 0 ? "#261c25" : "#2d2028";
    context.fillRect(x, y, size, size);
    context.strokeStyle = "#493541";
    context.lineWidth = Math.max(1, cellSize * 0.025);
    context.strokeRect(x, y, size, size);
    context.fillStyle = "#47313a";
    context.fillRect(
      x + size * 0.2,
      y + size * 0.18,
      size * 0.6,
      Math.max(1, size * 0.035),
    );
  }

  renderSolidTile(x, y, size) {
    const { context, cellSize } = this;
    context.fillStyle = "#121019";
    context.fillRect(x, y, size, size);
    context.strokeStyle = "#9a829e";
    context.lineWidth = Math.max(2, cellSize * 0.07);
    context.strokeRect(x + size * 0.12, y + size * 0.12, size * 0.76, size * 0.76);
    context.beginPath();
    context.moveTo(x + size * 0.28, y + size * 0.28);
    context.lineTo(x + size * 0.72, y + size * 0.72);
    context.moveTo(x + size * 0.72, y + size * 0.28);
    context.lineTo(x + size * 0.28, y + size * 0.72);
    context.stroke();
  }

  renderUnstableTile(x, y, size) {
    const { context, cellSize } = this;
    context.fillStyle = "#57351f";
    context.fillRect(x, y, size, size);
    context.fillStyle = "#74452a";
    context.fillRect(x + size * 0.12, y + size * 0.12, size * 0.76, size * 0.76);
    context.strokeStyle = "#e49a5b";
    context.lineWidth = Math.max(1, cellSize * 0.035);
    context.setLineDash([cellSize * 0.12, cellSize * 0.08]);
    context.strokeRect(x + size * 0.12, y + size * 0.12, size * 0.76, size * 0.76);
    context.setLineDash([]);
  }
}
