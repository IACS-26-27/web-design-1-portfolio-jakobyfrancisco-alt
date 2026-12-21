const ball = {
  x: 155,
  y: 390,
  vx: 0,
  vy: 0,
  radius: 17,
  rotation: 0,
  flying: false,
  scored: false,
  trail: [],
  bounces: 0
};

const hoop = {
  x: 700,
  y: 190,
  width: 78,
  direction: 1,
  speed: 35,
  sway: 0
};

const gravity = 0.24;
const floorY = 442;