// Renderer setup: creates the WebGL renderer, camera, and lighting.
// The camera follows the aircraft in a chase view — behind and slightly above,
// looking ahead of the plane. This module owns everything Three.js-render
// related; the world module owns the scene graph.

import { CAMERA, PALETTE, WORLD } from './config.js';

/** Create the renderer, camera, and lights, and return a draw function. */
export function createRenderer(canvas, world) {
  const THREE = window.THREE;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const camera = new THREE.PerspectiveCamera(
    CAMERA.fov,
    window.innerWidth / window.innerHeight,
    0.5,
    WORLD.size * 1.2
  );

  // Lighting: warm directional sunlight + soft ambient + hemisphere fill.
  const sunLight = new THREE.DirectionalLight(0xffd4a0, 1.2);
  sunLight.position.set(0, 400, -2000);
  world.scene.add(sunLight);

  const ambient = new THREE.AmbientLight(0x9a7a6a, 0.4);
  world.scene.add(ambient);

  const hemi = new THREE.HemisphereLight(PALETTE.skyHorizon, PALETTE.terrainLow, 0.5);
  world.scene.add(hemi);

  // Smoothed camera target for chase view.
  const camTarget = new THREE.Vector3();
  const camPos = new THREE.Vector3();

  /** Resize renderer and camera aspect on window resize. */
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  window.addEventListener('resize', resize);

  /**
   * Update the camera to follow the aircraft in a chase view.
   * The camera sits behind and above the plane, looking ahead.
   */
  function updateCamera(flight) {
    const yaw = flight.rotation.yaw;
    const pitch = flight.rotation.pitch;

    // Forward direction (matching aircraft.js).
    const cosYaw = Math.cos(yaw);
    const sinYaw = Math.sin(yaw);

    // Camera position: behind and above the aircraft.
    const behindX = -cosYaw * CAMERA.distance;
    const behindZ = sinYaw * CAMERA.distance;
    const targetX = flight.position.x + behindX;
    const targetY = flight.position.y + CAMERA.height;
    const targetZ = flight.position.z + behindZ;

    // Smooth the camera position.
    camPos.x += (targetX - camPos.x) * CAMERA.smoothing;
    camPos.y += (targetY - camPos.y) * CAMERA.smoothing;
    camPos.z += (targetZ - camPos.z) * CAMERA.smoothing;

    camera.position.copy(camPos);

    // Look ahead of the aircraft.
    const lookX = flight.position.x + cosYaw * CAMERA.lookAhead;
    const lookY = flight.position.y + Math.sin(pitch) * CAMERA.lookAhead + 2;
    const lookZ = flight.position.z - sinYaw * CAMERA.lookAhead;

    camTarget.x += (lookX - camTarget.x) * CAMERA.smoothing;
    camTarget.y += (lookY - camTarget.y) * CAMERA.smoothing;
    camTarget.z += (lookZ - camTarget.z) * CAMERA.smoothing;

    camera.lookAt(camTarget);
  }

  /**
   * Render the scene. Call after world.update().
   */
  function render() {
    updateCamera(world.flight);
    renderer.render(world.scene, camera);
  }

  return { render, resize, camera, renderer };
}
