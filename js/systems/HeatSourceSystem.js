export class HeatSourceSystem {
  constructor(heatSources = []) {
    this.heatSources = heatSources;
  }

  getResponses(position) {
    if (
      !Number.isFinite(position?.x) ||
      !Number.isFinite(position?.y)
    ) {
      throw new TypeError("Heat source responses require a valid position");
    }

    return this.heatSources
      .map((source) => {
        const distance = Math.hypot(
          source.position.x - position.x,
          source.position.y - position.y,
        );

        return {
          source,
          distance,
          strength: 1 / (1 + distance),
        };
      })
      .sort((left, right) => right.strength - left.strength);
  }

  detect(source) {
    if (!this.heatSources.includes(source) || source.detected) {
      return false;
    }

    source.detected = true;
    source.hidden = false;
    return true;
  }

  getDetectedSources() {
    return this.heatSources.filter((source) => source.detected);
  }
}
