// A large sky dome with a gradient shader: deep purple at top, warm orange
// at the horizon, fading to golden ground glow. Gives the scene its mood.

import { PALETTE, WORLD } from './config.js';

/** Build the sky dome: a large sphere rendered from inside with a gradient. */
export function createSky() {
  const THREE = window.THREE;

  const geometry = new THREE.SphereGeometry(WORLD.size * 0.8, 32, 16);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(PALETTE.skyTop) },
      midColor: { value: new THREE.Color(PALETTE.skyMid) },
      horizonColor: { value: new THREE.Color(PALETTE.skyHorizon) },
      groundColor: { value: new THREE.Color(PALETTE.skyGround) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vWorldPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 groundColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 color;
        if (h > 0.0) {
          // Upper hemisphere: top -> mid -> horizon
          float t1 = smoothstep(0.6, 1.0, h);
          float t2 = smoothstep(0.0, 0.4, h);
          vec3 upper = mix(midColor, topColor, t1);
          color = mix(horizonColor, upper, t2);
        } else {
          // Lower hemisphere: horizon -> ground
          float t = smoothstep(0.0, -0.4, h);
          color = mix(horizonColor, groundColor, t);
        }
        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  return mesh;
}

/** Build a sun disc as a glowing sprite in the sky. */
export function createSun() {
  const THREE = window.THREE;

  const sunGroup = new THREE.Group();

  // The sun: a bright glowing disc.
  const sunGeometry = new THREE.CircleGeometry(40, 32);
  const sunMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd4a0,
    transparent: true,
    opacity: 0.95,
  });
  const sun = new THREE.Mesh(sunGeometry, sunMaterial);
  sunGroup.add(sun);

  // A halo around the sun.
  const haloGeometry = new THREE.CircleGeometry(80, 32);
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: 0xff9a5a,
    transparent: true,
    opacity: 0.3,
  });
  const halo = new THREE.Mesh(haloGeometry, haloMaterial);
  halo.position.z = -1;
  sunGroup.add(halo);

  // Place the sun in the sky ahead and slightly up.
  sunGroup.position.set(0, 400, -3000);
  return sunGroup;
}

/** Build a cloud layer as semi-transparent planes. */
export function createClouds(seed) {
  const THREE = window.THREE;
  const group = new THREE.Group();

  const rng = ((s) => () => { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 0) % 4294967296) / 4294967296; })(seed + 42);

  for (let i = 0; i < 10; i++) {
    const w = 180 + rng() * 320;
    const h = 35 + rng() * 60;
    const geometry = new THREE.PlaneGeometry(w, h);
    const opacity = 0.08 + rng() * 0.12;
    const material = new THREE.MeshBasicMaterial({
      color: 0xffd8c0,
      transparent: true,
      opacity: opacity,
      depthWrite: false,
    });
    const cloud = new THREE.Mesh(geometry, material);
    cloud.position.set(
      (rng() - 0.5) * WORLD.size * 0.6,
      520 + rng() * 220,
      (rng() - 0.5) * WORLD.size * 0.6
    );
    cloud.rotation.x = -0.08;
    group.add(cloud);
  }

  return group;
}
