// Target rings: glowing torus rings the player flies through for points.
// Rings are placed along the canyon at varying heights for a flight path.

import { RINGS } from './config.js';
import { terrainHeight } from './terrain.js';

/** Build all ring meshes and their collision data. */
export function createRings(seed) {
  const THREE = window.THREE;
  const group = new THREE.Group();
  const ringData = [];

  const rng = ((s) => () => { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 0) % 4294967296) / 4294967296; })(seed + 777);

  for (let i = 0; i < RINGS.count; i++) {
    // Place rings along the canyon (z from 1500 down to -1500).
    const t = i / (RINGS.count - 1);
    const z = 1500 - t * 3000;
    // Vary x position within the canyon width.
    const x = (rng() - 0.5) * 400;
    const groundY = terrainHeight(x, z, seed);
    // Vary height above terrain for a challenging flight path.
    const y = groundY + 40 + rng() * 80;

    // The ring mesh.
    const torusGeo = new THREE.TorusGeometry(RINGS.radius, RINGS.tubeRadius, 8, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: RINGS.color });
    const ringMesh = new THREE.Mesh(torusGeo, ringMat);
    ringMesh.position.set(x, y, z);
    // Rings face the player (along Z axis).
    ringMesh.rotation.y = 0;
    group.add(ringMesh);

    // A glow ring behind it.
    const glowGeo = new THREE.TorusGeometry(RINGS.radius * 1.15, RINGS.tubeRadius * 2, 8, 24);
    const glowMat = new THREE.MeshBasicMaterial({
      color: RINGS.glowColor,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    glowMesh.position.copy(ringMesh.position);
    group.add(glowMesh);

    ringData.push({
      position: { x, y, z },
      radius: RINGS.radius,
      collected: false,
      mesh: ringMesh,
      glowMesh: glowMesh,
    });
  }

  return { group, ringData };
}

/** Check if the aircraft passed through a ring. Returns true if newly collected. */
export function checkRingCollect(ring, aircraftPos) {
  if (ring.collected) return false;
  const dx = aircraftPos.x - ring.position.x;
  const dy = aircraftPos.y - ring.position.y;
  const dz = aircraftPos.z - ring.position.z;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (dist < ring.radius * 0.9) {
    ring.collected = true;
    // Change ring color to collected.
    const THREE = window.THREE;
    ring.mesh.material = new THREE.MeshBasicMaterial({ color: RINGS.collectedColor });
    ring.glowMesh.visible = false;
    return true;
  }
  return false;
}

/** Count how many rings have been collected. */
export function countCollected(ringData) {
  let n = 0;
  for (const r of ringData) if (r.collected) n++;
  return n;
}
