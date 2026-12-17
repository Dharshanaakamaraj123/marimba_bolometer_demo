export const InputCommands = Object.freeze({
  MOVE_UP: "move-up",
  MOVE_DOWN: "move-down",
  MOVE_LEFT: "move-left",
  MOVE_RIGHT: "move-right",
  PLAY_PITCH: "play-pitch",
  CONFIRM_SOURCE: "confirm-source",
  PAUSE: "pause",
});

export class InputSystem {
  constructor(target = globalThis) {
    this.target = target;
  }

  initialize() {
    // Native input bindings will be added in a later implementation phase.
  }

  destroy() {
    // Reserved for later input listener cleanup.
  }
}
