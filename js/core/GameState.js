export const GameModes = Object.freeze({
  LOADING: "loading",
  PLAYING: "playing",
  PAUSED: "paused",
  SUCCESS: "success",
  FAILURE: "failure",
});

export class GameState {
  constructor() {
    this.mode = GameModes.LOADING;
  }

  setMode(mode) {
    if (!Object.values(GameModes).includes(mode)) {
      throw new Error(`Unknown game mode: ${mode}`);
    }

    if (mode === this.mode) {
      return;
    }

    this.mode = mode;
  }
}
