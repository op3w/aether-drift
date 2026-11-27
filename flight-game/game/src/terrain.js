// Procedural terrain: a large mesh with a canyon channel carved through it.
// The canyon gives the player a flyable path with walls on either side,
// while the surrounding terrain rises to peaks. All deterministic per seed.

import { WORLD, PALETTE } from './config.js';
import { fbm } from './noise.js';

/**
 * Sample the terrain height at world coordinates (x, z).
 * Carves a canyon along the Z axis with gentle variation in its center.
 */
export function terrainHeight(x, z, seed) {
  const halfCanyon = WORLD.canyonWidth / 2;

  // Base terrain from fractal noise — broad hills and fine ridges.
  const nx = (x + WORLD.size / 2) / WORLD.size * 6;
  const nz = (z + WORLD.size / 2) / WORLD.size * 6;
  let height = fbm(nx, nz, seed) * WORLD.heightScale;

  // Carve the canyon: a smooth channel centered on x=0.
  // The canyon meanders slightly along z for visual interest.
  const meander = Math.sin(z * 0.0012) * 80 + Math.sin(z * 0.0035) * 35;
  const canyonCenter = meander;
  const distFromCenter = Math.abs(x - canyonCenter);

  // Canyon profile: flat floor, then a steep wall in a narrow band at the edge.
  const floorWidth = halfCanyon * 0.55;
  const transitionWidth = halfCanyon * 0.45;

  if (distFromCenter < floorWidth) {
    // Canyon floor with gentle bumps.
    const floorNoise = fbm(x * 0.008 + seed, z * 0.008, seed + 1) * WORLD.canyonDepth * 0.4;
    const floorHeight = WORLD.heightScale * 0.05 + floorNoise;
    height = floorHeight + (height - floorHeight) * 0.12;
  } else if (distFromCenter < halfCanyon) {
    // Steep canyon wall: smoothstep over a narrow band.
    const t = (distFromCenter - floorWidth) / transitionWidth;
    const smoothT = t * t * (3 - 2 * t);
    const floorNoise = fbm(x * 0.008 + seed, z * 0.008, seed + 1) * WORLD.canyonDepth * 0.4;
    const floorHeight = WORLD.heightScale * 0.05 + floorNoise;
    height = floorHeight + (height - floorHeight) * smoothT;
  } else {
    // Outside the canyon: terrain rises into high peaks.
    const edgeDist = distFromCenter - halfCanyon;
    const wallRise = Math.min(1, edgeDist / 140) * WORLD.heightScale * 0.5;
    height += wallRise;
  }

  return height;
}

/** Build the terrain mesh with vertex-color shading. */
export function createTerrain(seed) {
  const THREE = window.THREE;
  const size = WORLD.size;
  const segs = WORLD.terrainSegments;
  const geometry = new THREE.PlaneGeometry(size, size, segs, segs);
  geometry.rotateX(-Math.PI / 2);

  const positions = geometry.attributes.position;
  const colors = new Float32Array(positions.count * 3);

  const lowColor = new THREE.Color(PALETTE.terrainLow);
  const highColor = new THREE.Color(PALETTE.terrainHigh);
  const peakColor = new THREE.Color(PALETTE.terrainPeak);

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    const h = terrainHeight(x, z, seed);
    positions.setY(i, h);

    // Vertex color by height: dark at bottom, brown at mid, light at peaks.
    const t = Math.max(0, Math.min(1, h / WORLD.heightScale));
    const color = new THREE.Color();
    if (t < 0.5) {
      color.lerpColors(lowColor, highColor, t * 2);
    } else {
      color.lerpColors(highColor, peakColor, (t - 0.5) * 2);
    }
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();

  const material = new THREE.MeshLambertMaterial({
    vertexColors: true,
  });

  const mesh = new THREE.Mesh(geometry, material);
  return mesh;
}
