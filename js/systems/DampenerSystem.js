const DEFAULT_CYCLE_DURATION = 2;
const DEFAULT_WINDOW_START = 0.75;
const DEFAULT_WINDOW_DURATION = 0.5;

export class DampenerSystem {
  constructor({
    cycleDuration = DEFAULT_CYCLE_DURATION,
    windowStart = DEFAULT_WINDOW_START,
    windowDuration = DEFAULT_WINDOW_DURATION,
  } = {}) {
    if (!Number.isFinite(cycleDuration) || cycleDuration <= 0) {
      throw new RangeError("Dampener cycle duration must be positive");
    }

    if (
      !Number.isFinite(windowStart) ||
      windowStart < 0 ||
      windowStart >= cycleDuration
    ) {
      throw new RangeError("Dampener window start must be inside its cycle");
    }

    if (
      !Number.isFinite(windowDuration) ||
      windowDuration <= 0 ||
      windowDuration > cycleDuration
    ) {
      throw new RangeError("Dampener window duration must fit within its cycle");
    }

    this.cycleDuration = cycleDuration;
    this.windowStart = windowStart;
    this.windowDuration = windowDuration;
    this.cyclePosition = 0;
    this.inDampenerWindow = false;
  }

  update(deltaTime) {
    if (!Number.isFinite(deltaTime) || deltaTime <= 0) {
      return this.inDampenerWindow;
    }

    this.cyclePosition =
      (this.cyclePosition + deltaTime) % this.cycleDuration;
    const windowEnd = this.windowStart + this.windowDuration;

    this.inDampenerWindow =
      windowEnd <= this.cycleDuration
        ? this.cyclePosition >= this.windowStart &&
          this.cyclePosition < windowEnd
        : this.cyclePosition >= this.windowStart ||
          this.cyclePosition < windowEnd - this.cycleDuration;

    return this.inDampenerWindow;
  }
}
