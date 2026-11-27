// World assembly: creates and holds all 3D objects — terrain, sky, sun,
// clouds, aircraft, rings, runway — and exposes a single update function
// the game loop calls each frame. The world owns the scene graph; the
// renderer owns the camera and renderer.

import { WORLD } from './config.js';
import { createTerrain, terrainHeight } from './terrain.js';
import { createSky, createSun, createClouds } from './sky.js';
import { createAircraftModel, createFlightState, stepFlight, resetFlight } from './aircraft.js';
import { createRings, checkRingCollect, countCollected } from './rings.js';
import { createRunway } from './runway.js';

/** Create the complete game world with all 3D objects. */
export function createWorld(seed) {
  const THREE = window.THREE;
  const scene = new THREE.Scene();

  // Fog for depth and atmosphere — warm haze that fades distant terrain.
  scene.fog = new THREE.Fog(0xd4946a, 800, WORLD.size * 0.45);

  // Terrain.
  const terrain = createTerrain(seed);
  scene.add(terrain);

  // Sky dome, sun, and clouds.
  const sky = createSky();
  scene.add(sky);
  const sun = createSun();
  scene.add(sun);
  const clouds = createClouds(seed);
  scene.add(clouds);

  // Runway.
  const runway = createRunway(seed);
  scene.add(runway);

  // Rings.
  const { group: ringGroup, ringData } = createRings(seed);
  scene.add(ringGroup);

  // Aircraft.
  const aircraftModel = createAircraftModel();
  scene.add(aircraftModel);

  // Flight state.
  const flight = createFlightState();

  // Terrain height function for collision.
  const terrainFn = terrainHeight;

  /**
   * Update the world: step physics, move aircraft model, check rings.
   * Returns { events, ringsCollected }.
   */
  function update(controls, dt) {
    const events = stepFlight(flight, controls, dt, terrainFn, seed);

    // Position the aircraft model.
    aircraftModel.position.set(flight.position.x, flight.position.y, flight.position.z);

    // Orient: the model faces +X, so we rotate yaw around Y, pitch around Z.
    aircraftModel.rotation.y = flight.rotation.yaw;
    aircraftModel.rotation.z = flight.rotation.pitch;
    aircraftModel.rotation.x = flight.rotation.roll;

    // Spin the propeller.
    if (aircraftModel.userData.propeller) {
      aircraftModel.userData.propeller.rotation.x = flight.propellerSpin;
    }

    // Check ring collection.
    let ringCollected = false;
    for (const ring of ringData) {
      if (checkRingCollect(ring, flight.position)) {
        ringCollected = true;
      }
    }

    return {
      events,
      ringCollected,
      ringsCollected: countCollected(ringData),
      totalRings: ringData.length,
    };
  }

  /** Reset the world for a new flight. */
  function reset() {
    resetFlight(flight);
    for (const ring of ringData) {
      ring.collected = false;
      ring.mesh.material = new THREE.MeshBasicMaterial({ color: 0xffd24a });
      ring.glowMesh.visible = true;
    }
  }

  return {
    scene,
    flight,
    aircraftModel,
    ringData,
    runway,
    terrain,
    clouds,
    sun,
    update,
    reset,
  };
}
