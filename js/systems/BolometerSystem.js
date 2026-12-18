export const HEAT_SOURCE_DETECTION_THRESHOLD = 0.5;

const PULSE_DURATION_SECONDS = 0.25;
const MINIMUM_DIRECTION_STRENGTH = 0.05;

export class BolometerSystem {
  constructor() {
    this.pulseActive = false;
    this.pulseTimeRemaining = 0;
    this.lastFeedback = null;
  }

  update(deltaTime) {
    if (!Number.isFinite(deltaTime) || deltaTime <= 0) {
      return;
    }

    this.pulseTimeRemaining = Math.max(
      0,
      this.pulseTimeRemaining - deltaTime,
    );
    this.pulseActive = this.pulseTimeRemaining > 0;
  }

  pulse(position, heatSourceSystem, pitchId, { dampened = false } = {}) {
    if (!heatSourceSystem || typeof heatSourceSystem.getResponses !== "function") {
      throw new TypeError("Bolometer pulse requires a heat source system");
    }

    if (typeof pitchId !== "string" || pitchId.length === 0) {
      throw new TypeError("Bolometer pulse requires a pitch identifier");
    }

    if (dampened) {
      this.lastFeedback = {
        pitchId,
        signalStrength: 0,
        direction: null,
        newlyDetectedSources: [],
        detectedCount: heatSourceSystem.getDetectedSources().length,
        status: "dampened",
        accepted: false,
      };
      this.pulseTimeRemaining = 0;
      this.pulseActive = false;
      return this.lastFeedback;
    }

    const responses = heatSourceSystem.getResponses(position);
    const newlyDetectedSources = [];

    for (const response of responses) {
      if (
        response.strength >= HEAT_SOURCE_DETECTION_THRESHOLD &&
        heatSourceSystem.detect(response.source)
      ) {
        newlyDetectedSources.push(response.source);
      }
    }

    const strongestResponse = responses[0] ?? null;
    const signalStrength = strongestResponse?.strength ?? 0;
    this.lastFeedback = {
      pitchId,
      signalStrength,
      direction:
        strongestResponse &&
        signalStrength >= MINIMUM_DIRECTION_STRENGTH
          ? this.getDirection(position, strongestResponse.source.position)
          : null,
      newlyDetectedSources,
      detectedCount: heatSourceSystem.getDetectedSources().length,
      status:
        newlyDetectedSources.length > 0
          ? "detected"
          : signalStrength >= MINIMUM_DIRECTION_STRENGTH
            ? "signal"
            : "no-signal",
      accepted: true,
    };

    this.pulseTimeRemaining = PULSE_DURATION_SECONDS;
    this.pulseActive = true;
    return this.lastFeedback;
  }

  getDirection(from, to) {
    const horizontal = Math.sign(to.x - from.x);
    const vertical = Math.sign(to.y - from.y);
    const direction = [];

    if (vertical < 0) {
      direction.push("N");
    } else if (vertical > 0) {
      direction.push("S");
    }

    if (horizontal < 0) {
      direction.push("W");
    } else if (horizontal > 0) {
      direction.push("E");
    }

    return direction.join("") || "HERE";
  }
}
