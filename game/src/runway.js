// The runway: a flat strip with markings that the player can land on.
// Placed at the canyon floor near the start position.

import { RUNWAY, PALETTE } from './config.js';
import { terrainHeight } from './terrain.js';

/** Build the runway mesh group. */
export function createRunway(seed) {
  const THREE = window.THREE;
  const group = new THREE.Group();

  const groundY = terrainHeight(0, 0, seed) + 1;

  // The runway surface.
  const surfaceGeo = new THREE.PlaneGeometry(RUNWAY.width, RUNWAY.length);
  const surfaceMat = new THREE.MeshLambertMaterial({ color: PALETTE.runway });
  const surface = new THREE.Mesh(surfaceGeo, surfaceMat);
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(0, groundY, 0);
  group.add(surface);

  // Center line markings.
  const markingMat = new THREE.MeshBasicMaterial({ color: PALETTE.runwayMarking });
  const dashLength = 15;
  const dashGap = 10;
  let z = -RUNWAY.length / 2 + 20;
  while (z < RUNWAY.length / 2 - 20) {
    const dashGeo = new THREE.PlaneGeometry(1.5, dashLength);
    const dash = new THREE.Mesh(dashGeo, markingMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, groundY + 0.1, z + dashLength / 2);
    group.add(dash);
    z += dashLength + dashGap;
  }

  // Threshold markings at each end.
  const thresholdGeo = new THREE.PlaneGeometry(RUNWAY.width * 0.8, 4);
  const threshold1 = new THREE.Mesh(thresholdGeo, markingMat);
  threshold1.rotation.x = -Math.PI / 2;
  threshold1.position.set(0, groundY + 0.1, -RUNWAY.length / 2 + 5);
  group.add(threshold1);
  const threshold2 = new THREE.Mesh(thresholdGeo, markingMat);
  threshold2.rotation.x = -Math.PI / 2;
  threshold2.position.set(0, groundY + 0.1, RUNWAY.length / 2 - 5);
  group.add(threshold2);

  // Edge lights — small glowing spheres.
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffdd66 });
  for (let i = 0; i < 20; i++) {
    const z = -RUNWAY.length / 2 + i * (RUNWAY.length / 19);
    const lightGeo = new THREE.SphereGeometry(0.6, 8, 6);
    const left = new THREE.Mesh(lightGeo, lightMat);
    left.position.set(-RUNWAY.width / 2 + 1, groundY + 1, z);
    group.add(left);
    const right = new THREE.Mesh(lightGeo, lightMat);
    right.position.set(RUNWAY.width / 2 - 1, groundY + 1, z);
    group.add(right);
  }

  return group;
}

/** Check if the aircraft is over the runway (for landing detection). */
export function isOverRunway(pos) {
  return Math.abs(pos.x) < RUNWAY.width / 2 + 5 &&
         pos.z > -RUNWAY.length / 2 && pos.z < RUNWAY.length / 2;
}
