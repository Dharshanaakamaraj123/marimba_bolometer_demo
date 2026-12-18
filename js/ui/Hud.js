export class Hud {
  constructor(root) {
    this.root = root;
  }

  initialize(totalSourceCount = 0) {
    if (this.root) {
      this.root.textContent =
        `PRESS 1-7 TO PULSE BOLOMETER | SOURCES 0/${totalSourceCount}`;
    }
  }

  updateBolometer(feedback, detectedCount, totalCount) {
    if (!this.root || !feedback) {
      return;
    }

    const event =
      feedback.newlyDetectedSources.length > 0
        ? `HEAT SOURCE DETECTED (${feedback.newlyDetectedSources.length})`
        : feedback.status === "no-signal"
          ? "NO HEAT SIGNAL"
          : "BOLOMETER PULSE";
    const pitch = feedback.pitchId.replace("pitch-", "PITCH ");
    const direction = feedback.direction ?? "unavailable";
    const signal = Math.round(feedback.signalStrength * 100);

    this.root.textContent =
      `${event} | ${pitch} | SIGNAL ${signal}% | DIRECTION ${direction} | ` +
      `SOURCES ${detectedCount}/${totalCount}`;
  }
}
