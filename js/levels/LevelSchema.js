export class LevelSchema {
  constructor({
    playerStart,
    tileLayout = [],
    heatSources = [],
    requiredSourceCount = 0,
    dampenerTiming = [],
  }) {
    this.playerStart = playerStart;
    this.tileLayout = tileLayout;
    this.heatSources = heatSources;
    this.requiredSourceCount = requiredSourceCount;
    this.dampenerTiming = dampenerTiming;
  }
}
