// Main entry point: boots the game, runs the simulation loop, manages
// game states (title, play, paused, gameover), and wires input to the world.
// Loaded as an ES module from index.html after Three.js is loaded globally.

import { STEP, LIVES, BEST_KEY, PALETTE } from './config.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createHud } from './hud.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE } from './input.js';
import { getShotName, setupShot } from './shots.js';

// Fixed seed for deterministic terrain and ring placement.
const SEED = 42;

/** Main boot: set up everything and start the game loop. */
function main() {
  const THREE = window.THREE;
  if (!THREE) {
    console.error('Three.js not loaded');
    return;
  }

  const gameCanvas = document.getElementById('game');
  const hudCanvas = document.getElementById('hud');

  // Create the world (scene + all 3D objects).
  const world = createWorld(SEED);
  // Expose for debugging / automated checks.
  window.__world = world;

  // Create the renderer (manages camera, renderer, lighting).
  const renderer = createRenderer(gameCanvas, world);

  // Create the HUD.
  const hud = createHud(hudCanvas);

  // Input handler.
  const input = createInput(gameCanvas);

  // Game state.
  let screen = 'title';     // 'title' | 'play' | 'paused' | 'gameover'
  let score = 0;
  let lives = LIVES;
  let best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
  let messages = [];         // transient on-screen messages
  let messageTimer = 0;
  let accumulator = 0;       // fixed-timestep accumulator
  let lastTime = 0;

  // Check for screenshot mode.
  const shotName = getShotName();

  /** Add a transient message that shows on the HUD for a few seconds. */
  function addMessage(text, color) {
    messages.push({ text, color: color || PALETTE.hudAccent, life: 3 });
    messageTimer = 3;
  }

  /** Start a new game. */
  function startGame() {
    world.reset();
    score = 0;
    lives = LIVES;
    messages = [];
    screen = 'play';
    addMessage('Take off! Fly through the rings!', PALETTE.hudGreen);
  }

  /** End the game. */
  function endGame() {
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, String(best));
    }
    screen = 'gameover';
  }

  /** Handle game events from physics step. */
  function handleEvents(events, ringCollected) {
    if (events & 4) { // EVENT_LAND
      // Landing bonus.
      score += 200;
      addMessage('+200 Landing bonus!', PALETTE.hudGreen);
    }
    if (events & 2) { // EVENT_CRASH
      lives--;
      if (lives <= 0) {
        endGame();
      } else {
        addMessage('Crash! ' + lives + ' lives left', PALETTE.hudRed);
      }
    }
    if (ringCollected) {
      score += 100;
      addMessage('+100 Ring!', PALETTE.hudAccent);
    }
  }

  /** Process one-shot actions (confirm, pause). */
  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (screen === 'title') {
        startGame();
      } else if (screen === 'gameover') {
        screen = 'title';
      }
    }
    if (actions & ACTION_PAUSE) {
      if (screen === 'play') screen = 'paused';
      else if (screen === 'paused') screen = 'play';
    }
  }

  /** The main game loop. */
  function loop(time) {
    requestAnimationFrame(loop);

    if (shotName) {
      // In screenshot mode, the shot is already staged by setupShot().
      // Just re-render the scene to keep the canvas alive.
      renderer.renderer.render(world.scene, renderer.camera);
      return;
    }

    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0;
    lastTime = time;

    handleActions();

    if (screen === 'play') {
      // Fixed-timestep physics.
      accumulator += dt;
      while (accumulator >= STEP) {
        const controls = input.controls();
        const result = world.update(controls, STEP);
        handleEvents(result.events, result.ringCollected);

        // Check if all rings collected — victory!
        if (result.ringsCollected >= result.totalRings) {
          score += 500;
          addMessage('All rings! +500 bonus!', PALETTE.hudGreen);
          // Reset rings for continued play.
          for (const ring of world.ringData) {
            ring.collected = false;
            ring.mesh.material = new THREE.MeshBasicMaterial({ color: 0xffd24a });
            ring.glowMesh.visible = true;
          }
        }

        // Check fuel/health depletion.
        if (world.flight.fuel <= 0 && world.flight.speed < 20) {
          endGame();
        }
        if (world.flight.health <= 0) {
          endGame();
        }

        accumulator -= STEP;
      }

      // Update message timer.
      if (messageTimer > 0) {
        messageTimer -= dt;
        if (messageTimer <= 0) messages = [];
      }
    }

    // Render the 3D scene.
    renderer.render();

    // Draw the HUD.
    const ringsCollected = countCollected(world.ringData);
    const totalRings = world.ringData.length;
    if (screen === 'title') {
      hud.drawTitle(window.innerWidth, window.innerHeight, best);
    } else if (screen === 'gameover') {
      hud.drawGameOver(window.innerWidth, window.innerHeight, score, best, ringsCollected, totalRings);
      hud.draw(world.flight, 'paused', best, ringsCollected, totalRings, []);
    } else {
      hud.draw(world.flight, screen, best, ringsCollected, totalRings, messages);
    }
  }

  // Set up screenshot mode if requested.
  if (shotName) {
    setupShot(world, renderer, hud, shotName);
  }

  // Start the loop.
  requestAnimationFrame(loop);
}

function countCollected(ringData) {
  let n = 0;
  for (const r of ringData) if (r.collected) n++;
  return n;
}

// Boot when the DOM is ready.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main();
}
