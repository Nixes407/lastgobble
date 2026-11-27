# LAST GOBBLE

A stealth-chase turkey escape across a farm yard, a barn and a kitchen to the harvest woods.

[![Make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Make.fun rank](https://make.fun/badge/turkey-run-game-01/Nixes407/lastgobble/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Make.fun reward](https://make.fun/badge/turkey-run-game-01/Nixes407/lastgobble/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

## How to play

**Controls:** ← / → or A / D to move; Shift to dash; Enter or Space to start; P to pause; M to mute; R to restart. Click or tap the game to start.

**Three escape stages:**
1. **Farm yard** — stay out of Jed's lantern and use cover to hide.
2. **Barn** — evade the lantern and the swinging carving knife.
3. **Kitchen** — avoid the knife and firing oven, then escape into the harvest woods.

**Hazards:** Jed's lantern beam and pursuit; the barn and kitchen carving knives; and the kitchen oven. Orange floor marks warn when a kitchen hazard is about to fire. Hay bales, the corn crib, water troughs and dark stalls provide cover.

## Run

From the repository root, run `node serve.ts` and open <http://localhost:8080>. You can also open `game/index.html` directly in desktop Chrome; the page uses its generated offline script for `file://`.

## File layout

- `README.md` — game overview, controls, packaging instructions and file map.
- `LICENSE` — MIT license.
- `package.json` — Node package metadata and ES module mode.
- `build.mjs` — deterministic offline fallback bundle builder.
- `main.ts` — assembles the make.fun dossier and hand-in files.
- `serve.ts` — local static server for the game.
- `capture.mjs` — captures the named screenshot scenes with local Playwright.
- `playtest.mjs` — automated keyboard playtest and evidence capture.
- `shots.json` — manifest for the four submitted screenshots.
- `vendor/makefun-game.ts` — make.fun dossier helper.
- `game/index.html` — accessible canvas shell and HTTP/file boot selection.
- `game/last-gobble.offline.min.js` — generated classic-script fallback for desktop `file://` play.
- `game/src/actors.js` — turkey and farmer character drawing.
- `game/src/art.js` — shared drawing helpers and visual primitives.
- `game/src/audio.js` — synthesized sound effects and music controls.
- `game/src/config.js` — stage, movement, sight and palette configuration.
- `game/src/detection.js` — lantern visibility, detection and search behavior.
- `game/src/hazard-art.js` — knife and oven visuals and warning marks.
- `game/src/hazards.js` — hazard timing, sampling and collision checks.
- `game/src/hud.js` — status, warnings and heads-up display.
- `game/src/input.js` — keyboard and pointer controls.
- `game/src/interiors.js` — barn and kitchen interior backdrops.
- `game/src/main.js` — browser entry point and game loop.
- `game/src/math.js` — shared numeric helpers.
- `game/src/random.js` — seeded random generator.
- `game/src/render.js` — playfield rendering and stage composition.
- `game/src/scenes.js` — cached yard, barn, kitchen and woods scenes.
- `game/src/screens.js` — title, pause and results screens.
- `game/src/shots.js` — deterministic screenshot-scene pilot.
- `game/src/terrain.js` — farm yard, ground and outdoor scenery.
- `game/src/world.js` — world state, stage transitions and simulation.
- `screenshots/1-title.jpg` — submitted title-screen image.
- `screenshots/2-chase.jpg` — submitted farm-yard chase image.
- `screenshots/3-kitchen.jpg` — submitted kitchen image.
- `screenshots/4-escaped.jpg` — submitted escape image.
- `screenshots/.starter/1-start.jpg` — original starter title reference.
- `screenshots/.starter/2-play.jpg` — original starter gameplay reference.
- `screenshots/.starter/3-end.jpg` — original starter ending reference.
- `verification/after-chase.jpg` — post-chase playtest evidence.
- `verification/after-escaped.jpg` — post-escape playtest evidence.
- `verification/after-kitchen.jpg` — post-kitchen playtest evidence.
- `verification/after-title.jpg` — post-title playtest evidence.
- `verification/beam-before-after.jpg` — lantern-beam visibility test.
- `verification/beam-cutting-bale.jpg` — cover and beam occlusion test.
- `verification/before-chase.jpg` — pre-chase playtest evidence.
- `verification/before-kitchen.jpg` — pre-kitchen playtest evidence.
- `verification/before-title.jpg` — pre-title playtest evidence.
- `verification/contact-sheet-768.jpg` — playtest evidence contact sheet.
- `verification/gauge-chased.jpg` — chased-state HUD evidence.
- `verification/gauge-searching.jpg` — searching-state HUD evidence.
- `verification/gauge-spotted.jpg` — spotted-state HUD evidence.
- `verification/gauge-watched.jpg` — watched-state HUD evidence.
- `verification/keyboard-barn.jpg` — barn keyboard-control evidence.
- `verification/keyboard-carved.jpg` — carving hazard keyboard evidence.
- `verification/keyboard-chased.jpg` — chase keyboard-control evidence.
- `verification/keyboard-escaped.jpg` — escape keyboard-control evidence.
- `verification/keyboard-hidden-search.jpg` — hiding and search keyboard evidence.
- `verification/keyboard-paused-muted.jpg` — pause and mute keyboard evidence.
- `verification/playtest.log` — automated playtest log.
- `verification/thumbnail-sheet.jpg` — verification thumbnail sheet.
