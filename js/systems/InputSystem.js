export const InputCommands = Object.freeze({
  MOVE_UP: "move-up",
  MOVE_DOWN: "move-down",
  MOVE_LEFT: "move-left",
  MOVE_RIGHT: "move-right",
  PLAY_PITCH: "play-pitch",
  PITCH_1: "pitch-1",
  PITCH_2: "pitch-2",
  PITCH_3: "pitch-3",
  PITCH_4: "pitch-4",
  PITCH_5: "pitch-5",
  PITCH_6: "pitch-6",
  PITCH_7: "pitch-7",
  CONFIRM_SOURCE: "confirm-source",
  PAUSE: "pause",
});

export class InputSystem {
  constructor(target = globalThis) {
    this.target = target;
    this.initialized = false;
    this.held = new Set();
    this.pressed = new Set();
    this.released = new Set();
    this.heldKeys = new Set();

    this.keyMap = new Map([
      ["ArrowUp", InputCommands.MOVE_UP],
      ["KeyW", InputCommands.MOVE_UP],
      ["ArrowDown", InputCommands.MOVE_DOWN],
      ["KeyS", InputCommands.MOVE_DOWN],
      ["ArrowLeft", InputCommands.MOVE_LEFT],
      ["KeyA", InputCommands.MOVE_LEFT],
      ["ArrowRight", InputCommands.MOVE_RIGHT],
      ["KeyD", InputCommands.MOVE_RIGHT],
      ["Digit1", InputCommands.PITCH_1],
      ["Digit2", InputCommands.PITCH_2],
      ["Digit3", InputCommands.PITCH_3],
      ["Digit4", InputCommands.PITCH_4],
      ["Digit5", InputCommands.PITCH_5],
      ["Digit6", InputCommands.PITCH_6],
      ["Digit7", InputCommands.PITCH_7],
      ["KeyE", InputCommands.CONFIRM_SOURCE],
      ["Space", InputCommands.CONFIRM_SOURCE],
      ["Escape", InputCommands.PAUSE],
      ["KeyP", InputCommands.PAUSE],
    ]);

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
  }

  initialize() {
    if (
      this.initialized ||
      typeof this.target?.addEventListener !== "function"
    ) {
      return;
    }

    this.target.addEventListener("keydown", this.handleKeyDown);
    this.target.addEventListener("keyup", this.handleKeyUp);
    this.target.addEventListener("blur", this.handleBlur);
    this.initialized = true;
  }

  destroy() {
    if (
      this.initialized &&
      typeof this.target?.removeEventListener === "function"
    ) {
      this.target.removeEventListener("keydown", this.handleKeyDown);
      this.target.removeEventListener("keyup", this.handleKeyUp);
      this.target.removeEventListener("blur", this.handleBlur);
    }

    this.initialized = false;
    this.clear();
  }

  updateFrame() {
    this.pressed.clear();
    this.released.clear();
  }

  clear() {
    this.held.clear();
    this.pressed.clear();
    this.released.clear();
    this.heldKeys.clear();
  }

  isHeld(command) {
    return this.held.has(command);
  }

  wasPressed(command) {
    return this.pressed.has(command);
  }

  wasReleased(command) {
    return this.released.has(command);
  }

  getPressedPitches() {
    return [
      InputCommands.PITCH_1,
      InputCommands.PITCH_2,
      InputCommands.PITCH_3,
      InputCommands.PITCH_4,
      InputCommands.PITCH_5,
      InputCommands.PITCH_6,
      InputCommands.PITCH_7,
    ].filter((command) => this.wasPressed(command));
  }

  handleKeyDown(event) {
    const command = this.getCommand(event);
    if (!command) {
      return;
    }

    event.preventDefault?.();
    const key = event.code || event.key;
    if (!key) {
      return;
    }

    if (!this.heldKeys.has(key)) {
      this.heldKeys.add(key);
    }

    if (!this.held.has(command)) {
      this.held.add(command);
      this.pressed.add(command);
    }
  }

  handleKeyUp(event) {
    const command = this.getCommand(event);
    if (!command) {
      return;
    }

    event.preventDefault?.();
    const key = event.code || event.key;
    if (!key) {
      return;
    }

    this.heldKeys.delete(key);

    const commandStillHeld = [...this.heldKeys].some(
      (heldKey) => this.getCommand({ code: heldKey }) === command,
    );

    if (this.held.has(command) && !commandStillHeld) {
      this.held.delete(command);
      this.released.add(command);
    }
  }

  handleBlur() {
    this.clear();
  }

  getCommand(event) {
    if (event?.code) {
      return this.keyMap.get(event.code) ?? null;
    }

    if (!event?.key) {
      return null;
    }

    const fallbackCodes = new Map([
      ["ArrowUp", "ArrowUp"],
      ["ArrowDown", "ArrowDown"],
      ["ArrowLeft", "ArrowLeft"],
      ["ArrowRight", "ArrowRight"],
      [" ", "Space"],
    ]);
    const fallbackCode =
      fallbackCodes.get(event.key) ??
      (/^[1-7]$/.test(event.key)
        ? `Digit${event.key}`
        : event.key.length === 1
          ? `Key${event.key.toUpperCase()}`
          : event.key);

    return this.keyMap.get(fallbackCode) ?? null;
  }
}
