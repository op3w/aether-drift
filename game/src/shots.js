// Screenshot staging: when the URL has ?shot=start|play|end, the game
// enters a static pose for that shot and renders a single frame.
// This lets the harness capture genuine screenshots from the running game.

import { AIRCRAFT } from './config.js';
import { terrainHeight } from './terrain.js';

/**
 * Parse the shot name from the URL query string.
 * Returns 'start', 'play', 'end', or null if no shot is requested.
 */
export function getShotName() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot') || null;
}

/**
 * Set up a specific shot: positions the aircraft, camera, and world
 * for a representative screenshot. Mutates world and renderer state.
 * Returns the shot name or null.
 */
export function setupShot(world, renderer, hud, shotName) {
  if (!shotName) return null;

  const f = world.flight;
  const THREE = window.THREE;

  // Reset rings so all are uncollected and visible for screenshots.
  for (const ring of world.ringData) {
    ring.collected = false;
    ring.mesh.material = new THREE.MeshBasicMaterial({ color: 0xffd24a });
    ring.glowMesh.visible = true;
  }

  if (shotName === 'start') {
    // Title/start shot: large aircraft below the text, canyon behind.
    const groundY = terrainHeight(20, 700, 42);
    f.position = { x: 20, y: groundY + 28, z: 700 };
    f.rotation = { pitch: 0.04, roll: 0, yaw: 0 };
    f.speed = AIRCRAFT.startSpeed;
    f.throttle = 0.5;
    f.propellerSpin = 8;
    syncAircraftModel(world);

    // Camera: low and close, centered on the aircraft so it sits below the title text.
    renderer.camera.position.set(20, groundY + 8, 650);
    renderer.camera.lookAt(20, groundY + 22, 705);
  } else if (shotName === 'play') {
    // Mid-flight action shot: aircraft near the canyon wall so walls are visible.
    const groundY = terrainHeight(130, 420, 42);
    f.position = { x: 130, y: groundY + 115, z: 420 };
    f.rotation = { pitch: -0.08, roll: 0.18, yaw: 0.12 };
    f.speed = 95;
    f.throttle = 0.65;
    f.propellerSpin = 12;
    syncAircraftModel(world);

    // Camera: chase view pulled back, aimed slightly left to show the canyon wall.
    const camX = f.position.x + 26;
    const camZ = f.position.z + 28;
    renderer.camera.position.set(camX, f.position.y + 14, camZ);
    renderer.camera.lookAt(f.position.x - 35, f.position.y + 2, f.position.z - 45);
  } else if (shotName === 'end') {
    // End/dramatic shot: aircraft banking toward a ring at sunset.
    const groundY = terrainHeight(-80, -300, 42);
    f.position = { x: -80, y: groundY + 130, z: -300 };
    f.rotation = { pitch: 0.08, roll: -0.45, yaw: -0.35 };
    f.speed = 115;
    f.throttle = 0.85;
    f.propellerSpin = 14;
    syncAircraftModel(world);

    // Camera: wide side view capturing the aircraft and rings.
    renderer.camera.position.set(f.position.x - 40, f.position.y + 15, f.position.z + 35);
    renderer.camera.lookAt(f.position.x + 30, f.position.y, f.position.z - 30);
  }

  // Draw the HUD / title overlay for the shot.
  if (hud) {
    if (shotName === 'start') {
      hud.drawTitle(window.innerWidth, window.innerHeight, 0);
    } else {
      hud.draw(f, 'play', 0, 0, world.ringData.length, []);
    }
  }

  renderer.renderer.render(world.scene, renderer.camera);

  return shotName;
}

/** Sync the aircraft model transform with the flight state. */
function syncAircraftModel(world) {
  const f = world.flight;
  world.aircraftModel.position.set(f.position.x, f.position.y, f.position.z);
  world.aircraftModel.rotation.y = f.rotation.yaw;
  world.aircraftModel.rotation.z = f.rotation.pitch;
  world.aircraftModel.rotation.x = f.rotation.roll;
  if (world.aircraftModel.userData.propeller) {
    world.aircraftModel.userData.propeller.rotation.x = f.propellerSpin || 0;
  }
}
