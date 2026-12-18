export class Hud {
  constructor(root) {
    this.root = root;
    this.bolometerMessage = "";
    this.dampenerMessage = "DAMPENER CLEAR - SAFE TO PLAY";
  }

  initialize(totalSourceCount = 0) {
    this.bolometerMessage =
      `PRESS 1-7 TO PULSE BOLOMETER | SOURCES 0/${totalSourceCount}`;
    if (this.root) {
      this.render();
    }
  }

  updateBolometer(feedback, detectedCount, totalCount) {
    if (!feedback) {
      return;
    }

    let event;
    if (feedback.status === "dampened") {
      event = "PITCH DAMPENED - NO DETECTION";
    } else if (feedback.newlyDetectedSources.length > 0) {
      event = `PITCH ACCEPTED - HEAT SOURCE DETECTED (${feedback.newlyDetectedSources.length})`;
    } else if (feedback.status === "no-signal") {
      event = "PITCH ACCEPTED - NO HEAT SIGNAL";
    } else {
      event = "PITCH ACCEPTED";
    }
    const pitch = feedback.pitchId.replace("pitch-", "PITCH ");
    const direction = feedback.direction ?? "unavailable";
    const signal = Math.round(feedback.signalStrength * 100);

    this.bolometerMessage =
      `${event} | ${pitch} | SIGNAL ${signal}% | DIRECTION ${direction} | ` +
      `SOURCES ${detectedCount}/${totalCount}`;
    this.render();
  }

  updateDampener(isActive) {
    const nextMessage = isActive
      ? "DAMPENER ACTIVE - OFF-BEAT PITCHES BLOCKED"
      : "DAMPENER CLEAR - SAFE TO PLAY";
    if (nextMessage === this.dampenerMessage) {
      return;
    }

    this.dampenerMessage = nextMessage;
    this.render();
  }

  render() {
    if (!this.root) {
      return;
    }

    this.root.textContent =
      `${this.dampenerMessage} | ${this.bolometerMessage}`;
    if (this.root.dataset) {
      this.root.dataset.dampenerState =
        this.dampenerMessage.startsWith("DAMPENER ACTIVE") ? "active" : "clear";
    }
  }
}
