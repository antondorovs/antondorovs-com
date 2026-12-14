export const DINO_FPS = 60;
export const DINO_FRAME_MS = 1000 / DINO_FPS;
export const DINO_START_SPEED = 6;
export const DINO_MAX_SPEED = 13;
const ACCELERATION = 0.001;
const JUMP_VELOCITY = 10;
const GRAVITY = 0.6;
const MIN_RELEASE_HEIGHT = 30;
const BRAKE_HEIGHT = 63; // The normal Chrome field's ground at y=93 minus its y=30 braking line.
const RELEASE_VELOCITY = -5;

export function dinoStartingSpeed(fieldWidth) {
  return DINO_START_SPEED * Math.min(1, fieldWidth / 500);
}

export function dinoRunningSpeed(frames, startSpeed = DINO_START_SPEED) {
  return Math.min(DINO_MAX_SPEED, startSpeed + frames * ACCELERATION);
}

export function startDinoJump(speed) {
  return { height: 0, velocity: -JUMP_VELOCITY - speed / 10 };
}

export function releaseDinoJump(jump) {
  if (jump && jump.height > MIN_RELEASE_HEIGHT) {
    jump.velocity = Math.max(jump.velocity, RELEASE_VELOCITY);
  }
}

export function stepDinoJump(jump) {
  jump.height -= Math.round(jump.velocity);
  jump.velocity += GRAVITY;
  if (jump.height > BRAKE_HEIGHT) releaseDinoJump(jump);
  return jump.height >= 0;
}
