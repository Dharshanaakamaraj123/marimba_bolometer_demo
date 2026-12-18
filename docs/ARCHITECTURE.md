# Marimba Bolometer (G0797) - Technical Architecture

**Document:** Phase 2 Technical Architecture  
**Design source:** [GDD.md](../GDD.md)

## 1. Scope and Design Constraints

This document defines the implementation structure for the GDD's browser-game vertical slice. It does not introduce gameplay features, levels, progression systems, scoring, story, or controls beyond those described by the GDD.

The architecture must support:

- A mallet-pitch bolometer network.
- Hidden heat-source detection and connection.
- Floor tiles that begin crumbling 2 seconds after a player steps on them.
- Off-beat acoustic dampeners that affect pitch timing.
- A dark percussion amphitheater.
- Keyboard and touch or mouse presentation for the GDD's movement, pitch, and context actions.
- Clear success and retry states.

## 2. Technology Stack

### 2.1 Recommended Stack

- **Runtime:** Modern browser.
- **Markup:** HTML.
- **Rendering:** HTML Canvas 2D.
- **Application logic:** JavaScript modules.
- **Audio:** Web Audio API.
- **Styling:** CSS.
- **Level data:** Static JavaScript or JSON data loaded by the application.
- **Build process:** None required for the initial vertical slice.

The implementation should remain dependency-light. Canvas and Web Audio provide the browser rendering and acoustic behavior needed by the GDD without requiring a game engine or external framework.

### 2.2 Non-Goals

Phase 2 architecture does not require:

- A server or database.
- Multiplayer services.
- Authentication.
- Asset pipelines or external package infrastructure.
- A separate build framework.
- Physics, scoring, or persistence systems not required by the GDD.

## 3. System Overview

The application is divided into layers with one-way dependencies:

```text
Browser entry
  -> Application / game loop
    -> State manager
      -> Level state
        -> Player
        -> Tile system
        -> Bolometer system
        -> Dampener system
        -> Heat-source system
    -> Input controller
    -> Rendering system
    -> Audio system
```

State-changing gameplay logic belongs in system modules. Rendering reads state but does not mutate gameplay state. Input translates browser events into commands and passes those commands to the game loop or state manager.

## 4. Folder Structure

The following structure supports the Phase 1 scope and keeps GDD systems separated:

```text
MARIMBA_GAME/
├── index.html
├── GDD.md
├── docs/
│   └── ARCHITECTURE.md
├── assets/
│   ├── audio/
│   └── images/
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── app/
│   │   ├── Game.js
│   │   └── GameState.js
│   ├── input/
│   │   └── InputController.js
│   ├── systems/
│   │   ├── MovementSystem.js
│   │   ├── TileSystem.js
│   │   ├── BolometerSystem.js
│   │   ├── HeatSourceSystem.js
│   │   └── DampenerSystem.js
│   ├── rendering/
│   │   ├── Renderer.js
│   │   ├── AmphitheaterRenderer.js
│   │   ├── HudRenderer.js
│   │   └── FeedbackRenderer.js
│   ├── audio/
│   │   └── AudioSystem.js
│   └── data/
│       └── levels/
│           └── LevelSchema.md
└── tests/
    └── README.md
```

The exact level count and level schema remain to be determined from GDD implementation data. The structure does not imply additional mechanics.

### 4.1 Module Responsibilities

| Module | Responsibility |
|---|---|
| `main.js` | Bootstrap browser application and start the game loop |
| `Game.js` | Coordinate systems and advance each frame |
| `GameState.js` | Own mode and objective state |
| `InputController.js` | Normalize keyboard, mouse, and touch input into game commands |
| `MovementSystem.js` | Apply movement commands and position validation |
| `TileSystem.js` | Track occupied unstable tiles and their 2-second crumble timers |
| `BolometerSystem.js` | Send mallet-pitch pulses and calculate source response |
| `HeatSourceSystem.js` | Store hidden-source state and connection progress |
| `DampenerSystem.js` | Track off-beat dampener windows and validate pitch timing |
| `Renderer.js` | Render ordered visual layers |
| `AudioSystem.js` | Produce mallet, response, crumb, confirmation, and dampener audio |

## 5. Core Data Model

### 5.1 Game State

The game state should contain:

- Current game mode: loading, playing, paused, success, or failure.
- Active level data.
- Player position and active movement state.
- Tile data and each tile's occupancy/crumble state.
- Heat-source data and confirmed or connected state.
- Bolometer pulse and feedback state.
- Dampener timing state.
- Connected-source count and required-source count.

### 5.2 Tile State

Each tile record must distinguish at least:

- Stable or unstable.
- Occupied or unoccupied.
- Remaining time until crumble.
- Crumbled or supporting state.

For an unstable tile, stepping onto it starts a timer of exactly 2 seconds. The timer begins on step entry and is updated from elapsed game time. The tile enters crumble state after the 2-second interval, regardless of presentation time.

Stable tiles do not start or maintain a crumble timer.

### 5.3 Heat-Source State

Each heat-source record contains:

- Position.
- Hidden, detected, or discoverable state.
- Bolometer response strength or distance-derived feedback.
- Confirmed or connected state.

Bolometer signal strength is derived from Euclidean distance and grows as the player approaches a source. A pulse with a strength of at least `0.5` marks the source detected and reveals its map marker; detection does not confirm or connect it.

### 5.4 Bolometer State

The bolometer state contains:

- Most recent pitch action.
- Pulse active state.
- Accepted or dampened result.
- Current response strength.
- Current response direction when available.
- Confirmed or connected sources.

Pitch keys send fixed-update pulses. The HUD reports signal strength and direction, while detected sources are marked visibly in the amphitheater. The architecture does not prescribe pitch count or pitch meaning.

### 5.5 Dampener State

The dampener state contains:

- Current dampener phase.
- Window start and end.
- Whether the player is currently in an off-beat dampened window.

Dampener timing is based on level-provided timing data or elapsed game time. It must support GDD feedback for dampened and accepted pitches.

The initial game uses a repeating 2-second cycle with a 0.5-second off-beat window beginning 0.75 seconds into each cycle. The dampener advances only during fixed gameplay updates. Pitch keys pressed in the active window are rejected by the bolometer; the HUD reports active/clear timing and accepted/dampened pitch results.

## 6. Game Loop

The game loop should use `requestAnimationFrame` and fixed gameplay update intervals where practical.

```text
Frame start
  -> Calculate elapsed time
  -> Drain normalized input commands
  -> If playing:
      -> Update dampener timing
      -> Update movement
      -> Update tile occupancy and 2-second crumble timers
      -> Process pitch and context commands
      -> Update bolometer pulse and source feedback
      -> Evaluate success and failure conditions
  -> If paused:
      -> Suspend gameplay state updates
  -> Update audio state
  -> Render current state
  -> Request next frame
```

### 6.1 Frame-Time Rules

- Gameplay timers use elapsed frame time rather than frame count.
- A fixed maximum frame step may prevent large jumps after tab suspension.
- Pausing stops gameplay timers, dampener timing, and tile crumble timers.
- Resuming does not allow an elapsed paused interval to advance gameplay timers.
- Bolometer and tile states only change through system updates.

### 6.2 Update Order

The update order prevents stale state:

1. Dampener timing.
2. Movement and tile occupancy.
3. Tile crumble timer expiration.
4. Pitch and context actions.
5. Bolometer and heat-source feedback.
6. Success or failure evaluation.

This order allows a pitch command to observe the current tile and dampener state while the player is still in a valid position.

## 7. Rendering System

### 7.1 Renderer Structure

Rendering is separated into layers:

1. Dark amphitheater background.
2. Floor and tile states.
3. Hidden heat-source feedback.
4. Player and network pulse effects.
5. Dampener timing feedback.
6. HUD and objective information.
7. Success, failure, or pause overlay.

`Renderer.js` manages the Canvas context and delegates each layer to the appropriate renderer.

### 7.2 Amphitheater Rendering

The amphitheater renderer draws the environment described by the GDD:

- Low-visibility dark background.
- Percussion amphitheater spatial cues.
- Stable tile distinction.
- Unstable tile warning and crumble state.
- Heat-source or bolometer feedback.

Darkness must not hide essential state distinctions. Tile states, objective feedback, player state, and dampener timing remain visually recognizable.

### 7.3 Feedback Rendering

The feedback renderer displays:

- Bolometer pulse activation.
- Signal strength.
- Direction or confirmed location.
- Accepted or dampened pitch.
- Source connection progress.

The exact visual language is implementation-dependent, but feedback must remain readable against the dark environment.

### 7.4 HUD Rendering

The HUD displays:

- Required heat-source count.
- Confirmed or connected heat-source count.
- Current level completion state.
- Pause, success, or failure state.

## 8. Input Handling

### 8.1 Input Abstraction

`InputController.js` converts native browser events into stable commands:

- `MOVE_UP`
- `MOVE_DOWN`
- `MOVE_LEFT`
- `MOVE_RIGHT`
- `PLAY_PITCH`
- `CONFIRM_SOURCE`
- `PAUSE`

Detailed pitch keys and context bindings are implementation-dependent. The GDD requires only dedicated pitch actions and a context action near a source.

### 8.2 Movement Input

The input controller should:

- Support Arrow keys or WASD.
- Support touch or pointer controls when a touch interface is provided.
- Normalize simultaneous keyboard and pointer input if both are present.
- Pass movement intent to `MovementSystem.js`.

Movement may be held or discrete. The implementation must not alter the 2-second tile timer from the GDD.

### 8.3 Pitch Input

Pitch input sends a command containing the selected pitch identifier. The bolometer system checks the dampener state and returns:

- Accepted pulse.
- Dampened pulse.

The input controller must prevent browser key-repeat from creating unintended repeated pitch actions unless the gameplay implementation explicitly defines such behavior.

### 8.4 Context Input

The context action checks the player's position and the nearest hidden or discoverable heat-source state. It only transitions a source to confirmed or connected when all position and source requirements are valid.

### 8.5 Pause Input

Escape or P toggles the paused game mode. Pause handling disables gameplay state updates and suspends the audio where required.

## 9. Audio System

The audio system uses Web Audio API nodes or generated browser audio assets. It is responsible for:

- Mallet-pitch playback.
- Bolometer response strength and directional cues.
- Heat-source confirmation.
- Tile warning and crumble feedback.
- Off-beat dampener presence.

Audio should reinforce but not replace visual feedback. A dampened pitch must have both a clear acoustic and state result.

The browser may require an initial user interaction before audio playback begins. The architecture does not change gameplay requirements.

## 10. State Management

### 10.1 State Modes

`GameState.js` owns the following modes:

| Mode | Allowed Behavior |
|---|---|
| Loading | Load level data and prepare systems |
| Playing | Process input and update gameplay systems |
| Paused | Suspend gameplay updates |
| Success | Stop gameplay and present level completion |
| Failure | Stop gameplay and present retry |

Only one mode is active at a time.

### 10.2 State Transitions

```text
Loading -> Playing
Playing -> Paused
Paused -> Playing
Playing -> Success
Playing -> Failure
Success -> Loading (restart or next level)
Failure -> Loading (retry)
```

The GDD does not define next-level behavior or a level count. Next-level transition behavior may be represented only after level data is supplied.

### 10.3 Success Evaluation

After source connection updates:

- Count connected sources.
- Compare against required source count.
- Enter Success mode when all required sources are connected.

No score or extra objective is introduced.

### 10.4 Failure Evaluation

The game enters Failure mode when the player can no longer continue due to:

- A crumbled tile no longer supporting the player.
- The player otherwise falling outside the active amphitheater.

The GDD leaves additional failure conditions implementation-dependent. Architecture should therefore keep failure evaluation centralized and extensible rather than hard-coding unrelated failures.

## 11. Level Data

Levels should be loaded as static data containing only GDD-relevant fields:

- Amphitheater tile layout.
- Stable and unstable tile locations.
- Hidden heat-source positions.
- Required heat-source count.
- Dampener timing data.
- Player start position.

Level data must not add mechanics outside the GDD. The exact number and shape of levels are left unspecified.

## 12. System Communication

Systems communicate through explicit method calls and small result objects rather than globally mutable state.

Example interaction flow:

```text
InputController
  -> PLAY_PITCH(pitchId)
  -> BolometerSystem
  -> DampenerSystem
  -> Bolometer pulse result
  -> HeatSourceSystem
  -> Feedback state
  -> AudioSystem
  -> Renderer
```

Tile interaction follows a separate flow:

```text
MovementSystem
  -> TileSystem.enterTile(player, tile)
  -> TileSystem starts or continues 2-second crumble timer
  -> Renderer reads tile state
  -> AudioSystem receives crumble feedback
```

## 13. Test and Validation Architecture

The architecture should support focused tests for the GDD's acceptance criteria:

- Bolometer accepts a pitch and produces network feedback.
- Hidden source strength changes with player position.
- Context connection confirms a source only in a valid position.
- An unstable tile remains supporting for the first 2 seconds after entry.
- A tile enters crumble state exactly after 2 seconds of occupancy.
- A dampener rejects or dampens a pitch in an off-beat window.
- Movement remains independent of dampener timing.
- Success occurs only after all required sources are connected.
- Failure permits retry.
- Dark amphitheater HUD and tile states remain readable.

Tests should use deterministic clock and timing input rather than wall-clock frame timing where possible.

## 14. Implementation Dependencies

### 14.1 Browser APIs

- `requestAnimationFrame`.
- Canvas 2D context.
- Web Audio API.
- Keyboard and pointer or touch event APIs.
- Local static asset loading.

### 14.2 Performance Considerations

- Update only active level entities.
- Avoid DOM layout changes during gameplay frames.
- Render to one Canvas for the game view.
- Reuse small feedback objects or state fields.
- Keep audio node and timer cleanup centralized.

## 15. Explicit Boundaries

This architecture does not add:

- Multiplayer.
- Backend services.
- Accounts or saving.
- Scoring or rewards.
- Upgrades or currencies.
- Narrative systems.
- New gameplay entities.
- Variable crumble timers.
- Additional input actions beyond GDD movement, pitch, context connection, and pause.
- A fixed level count.
