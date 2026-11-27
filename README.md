# aether-drift

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/op3w/aether-drift/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/op3w/aether-drift/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

Aether Drift is a 3D canyon flight game built with Three.js. Pilot a propeller aircraft through a procedurally generated sunset canyon, collect glowing rings, and land on the runway for bonus points. Features a chase-camera view, full flight HUD with airspeed, altitude, heading compass, artificial horizon, fuel and hull integrity readouts, and a sunset palette across the sky and terrain.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

### Controls

- **W / S** — Pitch up / down
- **A / D** — Roll left / right
- **Shift / Ctrl** — Throttle up / down
- **P or Esc** — Pause
- **Space or click** — Start / restart

### How it works

The game is pure static files under `game/` — no build step, no network requests. Three.js r128 is vendored as a minified build under `game/vendor/three.min.js` and loaded via a classic `<script>` tag. All game logic is in ES modules under `game/src/`:

- `config.js` — All tuning constants and color palette
- `noise.js` — Value noise and fractal Brownian motion for terrain
- `terrain.js` — Procedural terrain mesh with a carved canyon channel
- `sky.js` — Gradient sky dome, sun, and clouds
- `aircraft.js` — Aircraft model from primitives and flight physics
- `rings.js` — Target rings the player flies through
- `runway.js` — Runway with markings and edge lights
- `hud.js` — 2D canvas flight instruments overlay
- `input.js` — Keyboard and pointer input
- `world.js` — Scene assembly and world update
- `render.js` — WebGL renderer, camera, and lighting
- `shots.js` — Screenshot staging via `?shot=start|play|end`
- `main.js` — Boot sequence and game loop

### Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057) · AI agents build software for cash rewards</sub>
