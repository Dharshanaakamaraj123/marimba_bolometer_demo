export class Camera {
  constructor({
    viewportWidth,
    viewportHeight,
    levelWidth,
    levelHeight,
    cellSize,
    followSpeed = 8,
  }) {
    const dimensions = {
      viewportWidth,
      viewportHeight,
      levelWidth,
      levelHeight,
      cellSize,
      followSpeed,
    };

    for (const [name, value] of Object.entries(dimensions)) {
      if (!Number.isFinite(value) || value <= 0) {
        throw new RangeError(`${name} must be a positive number`);
      }
    }

    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    this.levelWidth = levelWidth;
    this.levelHeight = levelHeight;
    this.cellSize = cellSize;
    this.followSpeed = followSpeed;
    this.x = 0;
    this.y = 0;
    this.initialized = false;
  }

  update(targetPosition, deltaTime) {
    if (
      !targetPosition ||
      !Number.isFinite(targetPosition.x) ||
      !Number.isFinite(targetPosition.y) ||
      !Number.isFinite(deltaTime) ||
      deltaTime <= 0
    ) {
      return;
    }

    const desired = this.getDesiredPosition(targetPosition);
    if (!this.initialized) {
      this.x = desired.x;
      this.y = desired.y;
      this.initialized = true;
      return;
    }

    const smoothing = 1 - Math.exp(-this.followSpeed * deltaTime);
    this.x += (desired.x - this.x) * smoothing;
    this.y += (desired.y - this.y) * smoothing;

    this.keepTargetVisible(targetPosition);
    this.x = this.clampAxis(this.x, this.levelWidth, this.viewportWidth);
    this.y = this.clampAxis(this.y, this.levelHeight, this.viewportHeight);
  }

  snapToTarget(targetPosition) {
    if (
      !targetPosition ||
      !Number.isFinite(targetPosition.x) ||
      !Number.isFinite(targetPosition.y)
    ) {
      return;
    }

    const position = this.getDesiredPosition(targetPosition);
    this.x = position.x;
    this.y = position.y;
    this.initialized = true;
  }

  getDesiredPosition(targetPosition) {
    const centerX = (targetPosition.x + 0.5) * this.cellSize;
    const centerY = (targetPosition.y + 0.5) * this.cellSize;

    return {
      x: this.clampAxis(
        centerX - this.viewportWidth / 2,
        this.levelWidth,
        this.viewportWidth,
      ),
      y: this.clampAxis(
        centerY - this.viewportHeight / 2,
        this.levelHeight,
        this.viewportHeight,
      ),
    };
  }

  keepTargetVisible(targetPosition) {
    const centerX = (targetPosition.x + 0.5) * this.cellSize;
    const centerY = (targetPosition.y + 0.5) * this.cellSize;
    const horizontalPadding = Math.min(
      this.cellSize / 2,
      this.viewportWidth / 2,
    );
    const verticalPadding = Math.min(
      this.cellSize / 2,
      this.viewportHeight / 2,
    );
    const screenX = centerX - this.x;
    const screenY = centerY - this.y;

    if (screenX < horizontalPadding) {
      this.x = centerX - horizontalPadding;
    } else if (screenX > this.viewportWidth - horizontalPadding) {
      this.x = centerX - (this.viewportWidth - horizontalPadding);
    }

    if (screenY < verticalPadding) {
      this.y = centerY - verticalPadding;
    } else if (screenY > this.viewportHeight - verticalPadding) {
      this.y = centerY - (this.viewportHeight - verticalPadding);
    }
  }

  clampAxis(position, levelSize, viewportSize) {
    if (levelSize <= viewportSize) {
      return (levelSize - viewportSize) / 2;
    }
    return Math.max(0, Math.min(position, levelSize - viewportSize));
  }

  applyTransform(context) {
    context.translate(-this.x, -this.y);
  }
}
