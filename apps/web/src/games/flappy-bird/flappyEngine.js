export const FIELD_HEIGHT = 384;
export const BIRD_X = 92;
export const BAMBOO_WIDTH = 52;
export const BAMBOO_RIM_HEIGHT = 14;
export const BAMBOO_STEM_INSET = 4;
export const FEATHER_SERIES_LENGTH = 5;
export const MAX_SPARE_LIVES = 3;
export const FLIGHT_REGIONS = [
  { id: 'valley', startsAt: 0, speedBoost: 0 },
  { id: 'waterfall', startsAt: 10, speedBoost: 5, gapCenters: [176, 147, 126, 150, 180, 210, 236, 210] },
  { id: 'gorge', startsAt: 25, speedBoost: 10, gapCenters: [232, 166, 229, 168, 227, 163, 218, 157] },
];

const BIRD_RADIUS_X = 12;
const BIRD_RADIUS_Y = 10;
const FIRST_BAMBOO_X = 244;
const BAMBOO_SPACING_MIN = 148;
const BAMBOO_SPACING_VARIATION = 70;
const MAX_GAP_SHIFT = 67;
const STARTING_GAP_MIN = 124;
const STARTING_GAP_MAX = 172;
const MAX_GAP_TIGHTENING = 20;
const PICKUP_OFFSET = 25;
const PICKUP_HALF_WIDTH = 10;
const PICKUP_HALF_HEIGHT = 12;
const HEART_CHANCE = 0.025;
const FEATHER_CHANCE = 0.67;
const FEATHER_MERGE_SECONDS = 0.9;
const RECOVERY_SECONDS = 0.9;
const GRAVITY = 960;
const FLAP_SPEED = -292;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const variation = (random, range) => Math.round((2 * random() - 1) * range);

function gapSize(passedPairs, random) {
  const tightening = Math.min(MAX_GAP_TIGHTENING, passedPairs);
  const randomSize = Math.round(random() * (STARTING_GAP_MAX - STARTING_GAP_MIN));
  return STARTING_GAP_MIN + randomSize - tightening;
}

export function getFlightRegionIndex(passedPairs) {
  return FLIGHT_REGIONS.findLastIndex(({ startsAt }) => passedPairs >= startsAt);
}

export function getStartingBambooX(fieldWidth) {
  return Math.min(FIRST_BAMBOO_X, fieldWidth - 36);
}

export function createFlight(fieldWidth = 640, random = Math.random) {
  return {
    y: FIELD_HEIGHT / 2,
    velocity: 0,
    wingTime: 0,
    score: 0,
    passedPairs: 0,
    featherStreak: 0,
    featherMergeTime: 0,
    spareLives: 0,
    recoveryTime: 0,
    started: false,
    over: false,
    bamboo: [createBamboo(1, getStartingBambooX(fieldWidth), FIELD_HEIGHT / 2, gapSize(0, random), random)],
  };
}

function createBamboo(number, x, center, gap, random) {
  const spacingAfter = BAMBOO_SPACING_MIN + Math.round(random() * BAMBOO_SPACING_VARIATION);
  const roll = random();
  const type = roll < HEART_CHANCE ? 'heart' : roll < HEART_CHANCE + FEATHER_CHANCE ? 'feather' : null;
  const pickupOffset = number % 2 === 0 ? PICKUP_OFFSET : -PICKUP_OFFSET;
  return {
    number, x, top: center - gap / 2, bottom: center + gap / 2, spacingAfter, passed: false,
    pickup: type ? { type, y: center + pickupOffset, collected: false } : null,
  };
}

function nextBamboo(last, passedPairs, random) {
  const number = last.number + 1;
  // Incoming pairs already visible on the right keep their positions when the scenery changes.
  const { startsAt, gapCenters } = FLIGHT_REGIONS[getFlightRegionIndex(number - 1)];
  const lastCenter = (last.top + last.bottom) / 2;
  const target = gapCenters
    ? gapCenters[(number - 1 - startsAt) % gapCenters.length] + variation(random, 12)
    : lastCenter + variation(random, MAX_GAP_SHIFT);
  const center = clamp(target, Math.max(111, lastCenter - MAX_GAP_SHIFT), Math.min(273, lastCenter + MAX_GAP_SHIFT));
  const gap = gapSize(passedPairs, random);
  return createBamboo(number, last.x + last.spacingAfter, center, gap, random);
}

export function flap(flight) {
  flight.started = true;
  flight.velocity = FLAP_SPEED;
  flight.wingTime = 0.18;
}

function touchesBird(y, left, top, right, bottom) {
  const dx = (BIRD_X - clamp(BIRD_X, left, right)) / BIRD_RADIUS_X;
  const dy = (y - clamp(y, top, bottom)) / BIRD_RADIUS_Y;
  return dx * dx + dy * dy <= 1;
}

function hitsBamboo(y, { x, top, bottom }) {
  const right = x + BAMBOO_WIDTH;
  if (BIRD_X + BIRD_RADIUS_X < x || BIRD_X - BIRD_RADIUS_X > right) return false;

  const stemLeft = x + BAMBOO_STEM_INSET;
  const stemRight = right - BAMBOO_STEM_INSET;
  return touchesBird(y, x, top - BAMBOO_RIM_HEIGHT, right, top)
    || touchesBird(y, x, bottom, right, bottom + BAMBOO_RIM_HEIGHT)
    || touchesBird(y, stemLeft, 0, stemRight, top - BAMBOO_RIM_HEIGHT)
    || touchesBird(y, stemLeft, bottom + BAMBOO_RIM_HEIGHT, stemRight, FIELD_HEIGHT);
}

function collectPickup(flight, pair, onEvent) {
  const { pickup } = pair;
  if (!pickup || pickup.collected) return;
  const x = pair.x + BAMBOO_WIDTH / 2;
  if (!touchesBird(flight.y, x - PICKUP_HALF_WIDTH, pickup.y - PICKUP_HALF_HEIGHT,
    x + PICKUP_HALF_WIDTH, pickup.y + PICKUP_HALF_HEIGHT)) return;

  pickup.collected = true;
  if (pickup.type === 'heart') {
    flight.spareLives = Math.min(MAX_SPARE_LIVES, flight.spareLives + 1);
    onEvent?.('heart', { x, y: pickup.y });
    return;
  }

  flight.score += 1;
  flight.featherStreak += 1;
  if (flight.featherStreak === FEATHER_SERIES_LENGTH) {
    flight.featherStreak = 0;
    flight.featherMergeTime = FEATHER_MERGE_SECONDS;
  }
  onEvent?.('feather', { x, y: pickup.y });
}

function handleCollision(flight, hitsEdge, onEvent) {
  if (hitsEdge) flight.y = clamp(flight.y, BIRD_RADIUS_Y, FIELD_HEIGHT - BIRD_RADIUS_Y);

  if (flight.recoveryTime === 0) {
    if (flight.spareLives === 0) {
      flight.over = true;
      return;
    }
    flight.spareLives -= 1;
    flight.recoveryTime = RECOVERY_SECONDS;
    onEvent?.('rescue');
  }

  if (hitsEdge) flight.velocity = flight.y === BIRD_RADIUS_Y ? 100 : -240;
}

export function stepFlight(flight, seconds, fieldWidth, random = Math.random, onEvent) {
  if (flight.over) return;

  flight.wingTime = Math.max(0, flight.wingTime - seconds);
  flight.featherMergeTime = Math.max(0, flight.featherMergeTime - seconds);
  flight.recoveryTime = Math.max(0, flight.recoveryTime - seconds);
  flight.velocity = Math.min(504, flight.velocity + GRAVITY * seconds);
  flight.y += flight.velocity * seconds;
  const { speedBoost } = FLIGHT_REGIONS[getFlightRegionIndex(flight.passedPairs)];
  const speed = 142 + Math.min(62, flight.passedPairs * 2.4) + speedBoost;
  for (const pair of flight.bamboo) pair.x -= speed * seconds;

  const hitsEdge = flight.y <= BIRD_RADIUS_Y || flight.y >= FIELD_HEIGHT - BIRD_RADIUS_Y;
  if (hitsEdge || (flight.recoveryTime === 0 && flight.bamboo.some((pair) => hitsBamboo(flight.y, pair)))) {
    handleCollision(flight, hitsEdge, onEvent);
    if (flight.over) return;
  }

  for (const pair of flight.bamboo) {
    if (pair.passed) continue;
    collectPickup(flight, pair, onEvent);
    if (pair.x + BAMBOO_WIDTH < BIRD_X - BIRD_RADIUS_X) {
      pair.passed = true;
      flight.passedPairs += 1;
      flight.score += 1;
      if (pair.pickup?.type === 'feather' && !pair.pickup.collected) flight.featherStreak = 0;
    }
  }

  const last = flight.bamboo.at(-1);
  if (last.x + last.spacingAfter <= fieldWidth + BAMBOO_WIDTH) {
    flight.bamboo.push(nextBamboo(last, flight.passedPairs, random));
  }

  if (flight.bamboo[0].x + BAMBOO_WIDTH < 0) flight.bamboo.shift();
}
