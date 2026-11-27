// Value noise for procedural terrain: smooth, deterministic, no dependencies.
// Based on hashed gradients with bilinear interpolation for a natural look.

/** A simple hash from integer coordinates to a pseudo-random [0,1) value. */
function hash2(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 362437) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smoothstep interpolation: ease in and out for natural-looking transitions. */
function smooth(t) {
  return t * t * (3 - 2 * t);
}

/** Bilinear interpolation between four hash values. */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 2D value noise: smooth noise in [0, 1) from integer lattice.
 * `seed` makes the terrain deterministic per seed.
 */
export function valueNoise(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const sx = smooth(x - x0);
  const sy = smooth(y - y0);
  const n00 = hash2(x0, y0, seed);
  const n10 = hash2(x1, y0, seed);
  const n01 = hash2(x0, y1, seed);
  const n11 = hash2(x1, y1, seed);
  const ix0 = lerp(n00, n10, sx);
  const ix1 = lerp(n01, n11, sx);
  return lerp(ix0, ix1, sy);
}

/**
 * Fractal Brownian motion: stack multiple octaves of value noise for terrain
 * that has both broad shapes and fine detail. Returns [0, 1).
 */
export function fbm(x, y, seed) {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let max = 0;
  const octaves = 5;
  for (let i = 0; i < octaves; i++) {
    value += valueNoise(x * frequency, y * frequency, seed + i * 1000) * amplitude;
    max += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return value / max;
}

/** A deterministic PRNG from a seed, returning a function that gives [0,1). */
export function createRandom(seed) {
  let s = seed | 0 || 1;
  return function () {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 4294967296) / 4294967296;
  };
}
