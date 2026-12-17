# MARIMBA BOLOMETER

**Game ID:** G0797  
**Document:** Phase 1 Game Design Document  
**Genre:** Rhythm-based exploration and network control  
**Platform:** Browser game

## 1. High-Level Concept

Marimba Bolometer is a rhythm-based exploration game set in a dark percussion amphitheater. The player controls a mallet-pitch bolometer network to detect hidden heat sources while moving across an unstable performance floor.

The bolometer network translates each mallet pitch into environmental acoustic and thermal information. Players use this information to locate heat sources, route the network toward them, and survive the amphitheater's unstable tiles and off-beat acoustic dampeners.

## 2. Core Gameplay

The player completes a level by:

1. Exploring the dark amphitheater.
2. Producing mallet pitches through the bolometer network.
3. Interpreting the network's response to find hidden heat sources.
4. Reaching and connecting the required heat sources.
5. Avoiding unstable floor tiles and timed acoustic dampeners.

Exploration and timing are equally important. Movement may be used to search, but positioning is dangerous because the floor can crumble. Mallet actions may reveal information or activate controls, but they must be synchronized to the level's rhythm to avoid acoustic dampening.

## 3. Primary Objectives

### 3.1 Level Objective

Each level requires the player to locate hidden heat sources with the mallet-pitch bolometer network and establish the network control needed to complete the stage.

A level is not complete until all heat sources designated by that level have been found and connected through the network.

### 3.2 Player Goals

- Locate heat sources concealed by the dark environment.
- Choose pitches that provide useful directional or strength information.
- Control movement across unstable floor tiles.
- Trigger the bolometer network in time with valid acoustic windows.
- Reach the level exit or completion state after all objectives are resolved.

## 4. Mallet-Pitch Bolometer Network

### 4.1 Function

The bolometer network is the game's primary detection and control system. It is operated by striking mallet pitches rather than using a separate heat-location tool.

Each pitch produces a detectable response based on the player's position and the nearby heat-source signal. The response must communicate:

- Whether a heat source is likely to be nearby.
- How strong the detected signal is.
- A general direction of the heat-source response.

The exact visual or audio representation should remain readable in both light and dark conditions.

### 4.2 Network Interaction

- A mallet pitch sends a detection pulse through the bolometer network.
- Hidden heat sources respond through changes in pitch, light, vibration, or other network feedback.
- Multiple pitches may be required to confirm a hidden source's position.
- Successfully identified sources are connected to the network when the player reaches the appropriate target location and performs the level-required connection action.

### 4.3 Phase 1 Scope

Phase 1 establishes the player-facing mallet pitch, feedback, and hidden-source detection loop. Network routing beyond simple source detection and connection should not be introduced unless it is represented within later allocation details.

## 5. Hidden Heat Sources

Hidden heat sources are the main exploration targets.

### 5.1 Visibility

Heat sources are hidden in the dark amphitheater and are not always directly visible. They may become observable only after the bolometer network receives a strong enough signal or after the player performs a successful pitch pulse.

### 5.2 Detection

The player uses changes in bolometer response to move toward a source. The response should become stronger as the player approaches the correct location and weaker while moving away.

### 5.3 Completion

When a hidden heat source is found, it is marked as connected or confirmed. A level objective is reduced by the number of confirmed sources until the full required set is complete.

## 6. Movement and Floor Tiles

### 6.1 Movement

The player can move through the amphitheater while remaining aware of the floor layout and timing of bolometer actions.

### 6.2 Unstable Floor Tiles

Unstable floor tiles begin to crumble 2 seconds after the player steps on them.

- The tile is stable on the first frame of occupancy.
- Two seconds after the player's step begins, the tile enters its crumble state.
- The player should receive enough visual or auditory warning to avoid remaining on it.
- Once a tile crumbles, it cannot support the player.
- A player who remains on a crumbling tile may fall or become unable to continue, depending on the later implementation's failure rules.

Phase 1 uses the exact 2-second timer rather than introducing variable tile timers.

### 6.3 Route Planning

Movement routes must account for:

- 2-second tile availability.
- The player's need to stop and use the bolometer network.
- The location of hidden heat sources.
- The timing of off-beat acoustic dampeners.

## 7. Off-Beat Acoustic Dampeners

### 7.1 Behavior

Off-beat acoustic dampeners activate at specific moments and reduce or cancel bolometer effectiveness when the player acts against the wrong timing.

The dampeners make pitch actions timing-sensitive. A player should still be able to move, but successful network pulses and source detection require actions to be placed outside the dampened off-beat window.

### 7.2 Timing-Based Gameplay

Timing feedback should clearly communicate:

- When the player has entered a dampener window.
- When a pitch is safe to perform.
- Whether a pitch was dampened or accepted.

### 7.3 Strategic Use

Players must decide whether to:

- Move immediately to a safer tile.
- Wait for the dampener window to end.
- Perform a pitch in a valid timing window.

The dampener should be felt as a rhythmic challenge rather than an arbitrary action penalty.

## 8. Environment

### 8.1 Dark Percussion Amphitheater

The game takes place in a dark amphitheater built around percussion elements.

The environment should emphasize:

- Low overall visibility.
- Strong negative space around the player and network signals.
- Marimba-inspired visual and acoustic motifs.
- Spatially readable routes between stable, unstable, and objective locations.
- Heat-source responses that remain perceptible against the dark backdrop.

### 8.2 Readability

Darkness should conceal heat sources, not make traversal information unreadable. The player must be able to distinguish:

- Stable floor tiles.
- Instability or pending crumble state.
- Heat-source feedback.
- Acoustic dampener timing.
- Level objectives and completion state.

## 9. Controls

Phase 1 controls should be simple and unambiguous.

| Action | Keyboard Control | Result |
|---|---|---|
| Move | Arrow keys or WASD | Move the player through the amphitheater |
| Play mallet pitch | Dedicated pitch keys or mouse/touch pitch controls | Send a bolometer signal |
| Confirm or connect | Context action near a detected heat source | Confirm and connect the source |
| Pause | Escape or P | Pause the game |

Control presentation should remain consistent in visual, keyboard, and touch implementations.

Detailed pitch mappings and context-action bindings are implementation decisions to be established in Phase 1 interface documentation unless the allocation brief supplies them later.

## 10. Challenges

### 10.1 Exploration Challenge

The dark environment and hidden heat sources require players to interpret bolometer feedback while navigating unfamiliar space.

### 10.2 Time-Pressure Challenge

The 2-second crumble timer limits hesitation and encourages short, deliberate routes.

### 10.3 Rhythm Challenge

Acoustic dampeners disrupt off-beat network use. The player must place mallet pitches at acceptable moments rather than repeatedly triggering the network.

### 10.4 Combined Challenge

Late-level situations should combine:

- Hidden-source detection.
- Rapid route choices across unstable tiles.
- Network actions during or between dampener windows.
- Need to reach the correct source before a route crumbles.

## 11. Level Progression

### 11.1 Progression Structure

Levels introduce the bolometer, unstable tiles, heat-source detection, and dampeners through increasing combination rather than unrelated systems.

The exact number of levels is not specified by the allocation brief.

### 11.2 Proposed Phase 1 Progression

This progression is a design sequence for testing and communicating the core systems. It does not add any allocation requirement beyond the systems already listed.

| Stage | Focus | Systems Introduced |
|---|---|---|
| Stage 1 | Orientation | Dark amphitheater layout, basic movement, bolometer pulse, one visible or discoverable heat source |
| Stage 2 | Network detection | Multiple hidden heat sources, stronger/weaker signal feedback, first unstable route |
| Stage 3 | Floor timing | Networks of 2-second unstable tiles requiring planned movement |
| Stage 4 | Acoustic timing | Off-beat dampeners affecting mallet-pitch actions |
| Stage 5 | Combined run | Hidden sources, unstable floor tiles, and acoustic dampeners used together |

### 11.3 Difficulty Progression

Difficulty increases through:

- More difficult-to-interpret hidden-source placement.
- Longer or less forgiving unstable routes.
- Tighter demand for timed mallet pitches.
- Greater need to combine detection, movement, and dampener timing.

Difficulty should not change the fixed 2-second crumble rule.

## 12. Feedback and Interface

### 12.1 Bolometer Feedback

The interface should show or communicate:

- Pulse activation.
- Network response strength.
- Source direction or confirmed location.
- Dampened or accepted pitch state.
- Source connection progress.

### 12.2 Tile Feedback

Each unstable tile must communicate:

- When it is safe to enter.
- When the player has stepped on it.
- The passing of the 2-second timing window.
- When it has crumbled.

### 12.3 Objective Feedback

The HUD or level state should display:

- The number of required heat sources.
- The number of confirmed or connected sources.
- The level completion state.

## 13. Success, Failure, and Retry

### 13.1 Success

A level is successful when all assigned hidden heat sources are found and connected through the bolometer network.

### 13.2 Failure

Failure occurs if the player cannot continue due to floor collapse or otherwise falls outside the active amphitheater. The game should preserve a clear retry path.

Exact loss conditions beyond this may be defined by implementation, but they are not specified in the allocation brief.

### 13.3 Retry

The player should be able to restart the current level or stage and review the bolometer, floor, and rhythm systems.

## 14. Audio Direction

Audio should support the interaction without overpowering it.

- Mallet-pitch actions have a distinct acoustic response.
- Bolometer detection strength is expressed through changes in sound or signal intensity.
- Heat-source confirmation has a clear completion cue.
- Tile crumbling has a perceptible warning and collapse sound.
- Acoustic dampeners have a recognizable rhythmic presence.

## 15. Phase 1 Acceptance Criteria

Phase 1 is complete when the design can support a playable vertical slice demonstrating:

- Mallet-pitch bolometer pulse and network feedback.
- At least one hidden heat source that can be located through feedback.
- A source connection objective.
- An unstable tile that crumbles exactly 2 seconds after a player steps on it.
- An off-beat acoustic dampener that affects pitch timing.
- The dark percussion amphitheater environment.
- Movement controls and pitch controls.
- Clear success and retry states.

## 16. Explicit Scope Boundaries

The following details are not defined by the allocation brief and are intentionally left implementation-dependent:

- Exact number of levels.
- Exact pitch names or number of pitches.
- Keyboard or touch key bindings beyond the proposed action categories.
- Visual style details beyond a dark percussion amphitheater.
- Failure conditions beyond floor/connection progression.
- Scoring, rewards, upgrades, and progression currencies.
- Story, characters, dialogue, and narrative content.
- Multiplayer or networked competitive features.
