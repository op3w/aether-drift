// Every tuning number, colour, and gameplay constant in one place.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The world size for terrain generation, in world units. */
export const WORLD = {
  size: 8000,         // terrain extends this far in each direction from origin
  terrainSegments: 200, // mesh resolution per side
  heightScale: 420,   // max terrain height
  canyonDepth: 140,   // how deep the canyon channel is carved
  canyonWidth: 340,   // width of the flyable canyon channel
};

/** Aircraft physics tuning. */
export const AIRCRAFT = {
  minSpeed: 35,
  maxSpeed: 160,
  startSpeed: 75,
  accel: 40,
  decel: 25,
  drag: 0.998,
  pitchRate: 0.9,      // radians per second
  rollRate: 1.6,
  yawRate: 0.5,
  turnLift: 0.4,       // how much banking creates lift
  gravity: 12,          // gentle gravity pull when slow
  maxRoll: 1.0,        // max bank angle
  maxPitch: 0.6,       // max pitch up/down
};

/** Camera tuning. */
export const CAMERA = {
  distance: 14,        // chase distance behind aircraft
  height: 5,           // chase height above aircraft
  smoothing: 0.12,     // camera follow lerp factor
  lookAhead: 30,       // how far ahead the camera looks
  fov: 70,             // field of view in degrees
};

/** Ring targets. */
export const RINGS = {
  count: 12,
  radius: 18,
  tubeRadius: 1.2,
  points: 100,
  color: 0xffd24a,
  glowColor: 0xff8c2a,
  collectedColor: 0x44dd66,
};

/** Runway. */
export const RUNWAY = {
  width: 50,
  length: 400,
  y: 5,                // height above terrain at origin
};

export const LIVES = 3;

export const PALETTE = {
  skyTop: 0x1a1040,
  skyMid: 0x6b2c5e,
  skyHorizon: 0xff7a3a,
  skyGround: 0xffb56b,
  fog: 0xd4946a,
  terrainLow: 0x3a2848,
  terrainHigh: 0x8a6a4a,
  terrainPeak: 0xd4b896,
  runway: 0x2a2a30,
  runwayMarking: 0xf0e8d0,
  aircraftBody: 0xe8503a,
  aircraftAccent: 0xf5e6c8,
  aircraftGlass: 0x4a6a8a,
  propeller: 0x1a1a20,
  hudPrimary: '#f5e6c8',
  hudAccent: '#ff8c2a',
  hudGreen: '#44dd66',
  hudRed: '#e5534b',
  hudBg: 'rgba(10,14,23,0.65)',
  hudBorder: 'rgba(245,230,200,0.3)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits. */
export const BEST_KEY = 'aether-drift.best';
