// The aircraft: a stylised low-poly plane built from Three.js primitives,
// plus the flight physics that move it through the canyon.
// The model is a Group: fuselage, wings, tail, cockpit glass, propeller.

import { AIRCRAFT, PALETTE } from './config.js';

/** Build the aircraft 3D model as a Three.js Group. */
export function createAircraftModel() {
  const THREE = window.THREE;
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshLambertMaterial({ color: PALETTE.aircraftBody });
  const accentMat = new THREE.MeshLambertMaterial({ color: PALETTE.aircraftAccent });
  const glassMat = new THREE.MeshLambertMaterial({ color: PALETTE.aircraftGlass, transparent: true, opacity: 0.85 });
  const darkMat = new THREE.MeshLambertMaterial({ color: PALETTE.propeller });

  // Fuselage: an elongated body with a tapered rear for a classic plane silhouette.
  const fuselageGeo = new THREE.CylinderGeometry(1.1, 0.35, 8, 14);
  fuselageGeo.rotateZ(Math.PI / 2);
  const fuselage = new THREE.Mesh(fuselageGeo, bodyMat);
  group.add(fuselage);

  // Nose cone: the front.
  const noseGeo = new THREE.ConeGeometry(0.7, 2.2, 14);
  noseGeo.rotateZ(-Math.PI / 2);
  const nose = new THREE.Mesh(noseGeo, bodyMat);
  nose.position.x = 5.1;
  group.add(nose);

  // Cockpit glass: a half-cylinder canopy on top.
  const canopyGeo = new THREE.SphereGeometry(1.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const canopy = new THREE.Mesh(canopyGeo, glassMat);
  canopy.position.set(0.8, 0.95, 0);
  canopy.scale.set(2.0, 0.85, 1);
  group.add(canopy);

  // Main wings: swept, tapered, thin wings for a sleek silhouette.
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.lineTo(1.8, 0);
  wingShape.lineTo(0.2, 6.2);
  wingShape.lineTo(-2.4, 6.2);
  wingShape.lineTo(-1.2, 0);
  wingShape.lineTo(0, 0);
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.12, bevelEnabled: false });
  wingGeo.rotateX(Math.PI / 2);
  const leftWing = new THREE.Mesh(wingGeo, accentMat);
  leftWing.position.set(1.2, 0.25, 0.12);
  group.add(leftWing);
  const rightWing = new THREE.Mesh(wingGeo, accentMat);
  rightWing.rotation.x = Math.PI;
  rightWing.position.set(1.2, 0.25, -0.12);
  group.add(rightWing);

  // Wing leading-edge stripes for visual interest.
  const stripeGeo = new THREE.BoxGeometry(2.4, 0.14, 0.25);
  const leftStripe = new THREE.Mesh(stripeGeo, bodyMat);
  leftStripe.position.set(0.4, 0.32, 5.8);
  group.add(leftStripe);
  const rightStripe = new THREE.Mesh(stripeGeo, bodyMat);
  rightStripe.position.set(0.4, 0.32, -5.8);
  group.add(rightStripe);

  // Tail: vertical stabilizer, swept back.
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(1.2, 0);
  tailShape.lineTo(-0.4, 2.2);
  tailShape.lineTo(-1.2, 2.2);
  tailShape.lineTo(0, 0);
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.25, bevelEnabled: false });
  const tail = new THREE.Mesh(tailGeo, bodyMat);
  tail.position.set(-2.8, 0.6, -0.125);
  group.add(tail);

  // Horizontal stabilizer: small swept wings at the tail.
  const stabShape = new THREE.Shape();
  stabShape.moveTo(0, 0);
  stabShape.lineTo(0.8, 0);
  stabShape.lineTo(-0.3, 2.2);
  stabShape.lineTo(-1.0, 2.2);
  stabShape.lineTo(0, 0);
  const stabGeo = new THREE.ExtrudeGeometry(stabShape, { depth: 0.18, bevelEnabled: false });
  stabGeo.rotateX(Math.PI / 2);
  const leftStab = new THREE.Mesh(stabGeo, accentMat);
  leftStab.position.set(-2.8, 0.55, 0.2);
  group.add(leftStab);
  const rightStab = new THREE.Mesh(stabGeo, accentMat);
  rightStab.rotation.x = Math.PI;
  rightStab.position.set(-2.8, 0.55, -0.2);
  group.add(rightStab);

  // Landing gear struts (visual only).
  const strutGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.2, 6);
  const strutMat = darkMat;
  const leftStrut = new THREE.Mesh(strutGeo, strutMat);
  leftStrut.position.set(0.5, -0.9, 1.8);
  group.add(leftStrut);
  const rightStrut = new THREE.Mesh(strutGeo, strutMat);
  rightStrut.position.set(0.5, -0.9, -1.8);
  group.add(rightStrut);
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  const leftWheel = new THREE.Mesh(wheelGeo, strutMat);
  leftWheel.position.set(0.5, -1.5, 1.8);
  group.add(leftWheel);
  const rightWheel = new THREE.Mesh(wheelGeo, strutMat);
  rightWheel.position.set(0.5, -1.5, -1.8);
  group.add(rightWheel);

  // Propeller: a blurred spinning disc for a sense of motion.
  const propGroup = new THREE.Group();
  const discGeo = new THREE.CylinderGeometry(1.8, 1.8, 0.08, 24);
  discGeo.rotateZ(Math.PI / 2);
  const discMat = new THREE.MeshBasicMaterial({
    color: 0x111116,
    transparent: true,
    opacity: 0.65,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  propGroup.add(disc);
  propGroup.position.x = 6.35;
  group.add(propGroup);
  group.userData.propeller = propGroup;

  // Nose highlight for readability.
  const highlightGeo = new THREE.ConeGeometry(0.3, 0.8, 12);
  highlightGeo.rotateZ(-Math.PI / 2);
  const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });
  const highlight = new THREE.Mesh(highlightGeo, highlightMat);
  highlight.position.x = 5.9;
  group.add(highlight);

  // The model faces +X (forward). We'll orient it in the world.
  return group;
}

/** Create the flight state: position, velocity, rotation, and health. */
export function createFlightState() {
  return {
    position: { x: 0, y: 60, z: 1800 },
    velocity: { x: 0, y: 0, z: 0 },
    rotation: { pitch: 0, roll: 0, yaw: 0 }, // pitch up/down, roll left/right, heading
    speed: AIRCRAFT.startSpeed,
    throttle: 0.5, // 0 to 1
    health: 100,
    fuel: 100,
    propellerSpin: 0,
    crashFlash: 0,
  };
}

/**
 * One simulation step. `controls` is { pitch: -1..1, roll: -1..1, throttleDelta: -1..1 }.
 * Updates the flight state in place. Returns events as bit flags.
 */
export const EVENT_NONE = 0;
export const EVENT_RING = 1;
export const EVENT_CRASH = 2;
export const EVENT_LAND = 4;

export function stepFlight(state, controls, dt, terrainFn, seed) {
  let events = EVENT_NONE;

  // Throttle control changes speed.
  state.throttle = Math.max(0, Math.min(1, state.throttle + controls.throttleDelta * dt * 0.8));
  const targetSpeed = AIRCRAFT.minSpeed + (AIRCRAFT.maxSpeed - AIRCRAFT.minSpeed) * state.throttle;
  state.speed += (targetSpeed - state.speed) * dt * 1.5;

  // Pitch and roll from controls, with smoothing.
  const targetPitch = controls.pitch * AIRCRAFT.maxPitch;
  state.rotation.pitch += (targetPitch - state.rotation.pitch) * dt * AIRCRAFT.pitchRate;

  const targetRoll = controls.roll * AIRCRAFT.maxRoll;
  state.rotation.roll += (targetRoll - state.rotation.roll) * dt * AIRCRAFT.rollRate;

  // Yaw follows roll: banking turns the aircraft.
  state.rotation.yaw -= state.rotation.roll * AIRCRAFT.yawRate * dt;

  // Wrap yaw to [0, 2*PI).
  state.rotation.yaw = ((state.rotation.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  // Compute forward direction from yaw and pitch.
  const yaw = state.rotation.yaw;
  const pitch = state.rotation.pitch;
  const cosPitch = Math.cos(pitch);
  const fwdX = Math.cos(yaw) * cosPitch;
  const fwdY = Math.sin(pitch);
  const fwdZ = -Math.sin(yaw) * cosPitch;

  // Move the aircraft.
  state.position.x += fwdX * state.speed * dt;
  state.position.y += fwdY * state.speed * dt;
  state.position.z += fwdZ * state.speed * dt;

  // Gravity: gentle pull when pitch is level or climbing slowly.
  state.position.y -= AIRCRAFT.gravity * dt * (1 - state.throttle * 0.5);

  // Ground collision: check terrain height.
  const groundY = terrainFn(state.position.x, state.position.z, seed);
  const minClearance = 2;
  if (state.position.y < groundY + minClearance) {
    // Check if this is a landing (near runway) or a crash.
    const onRunway = Math.abs(state.position.x) < 25 && state.position.z > -200 && state.position.z < 200;
    if (onRunway && state.speed < 60 && Math.abs(pitch) < 0.15) {
      // Gentle landing.
      state.position.y = groundY + minClearance;
      state.speed *= 0.92;
      events |= EVENT_LAND;
    } else {
      // Crash!
      state.health -= 35;
      state.crashFlash = 1;
      state.speed *= 0.3;
      // Bounce up slightly.
      state.position.y = groundY + minClearance + 5;
      state.rotation.pitch = 0;
      events |= EVENT_CRASH;
    }
  }

  // Spin the propeller.
  state.propellerSpin += state.speed * dt * 3;
  if (state.crashFlash > 0) state.crashFlash = Math.max(0, state.crashFlash - dt * 2);

  // Consume fuel.
  state.fuel = Math.max(0, state.fuel - dt * 0.5 * (0.5 + state.throttle));
  if (state.fuel <= 0) {
    state.throttle = Math.max(0, state.throttle - dt * 0.5);
  }

  return events;
}

/** Reset the flight state to the start position. */
export function resetFlight(state) {
  state.position = { x: 0, y: 60, z: 1800 };
  state.velocity = { x: 0, y: 0, z: 0 };
  state.rotation = { pitch: 0, roll: 0, yaw: 0 };
  state.speed = AIRCRAFT.startSpeed;
  state.throttle = 0.5;
  state.health = 100;
  state.fuel = 100;
  state.crashFlash = 0;
}
