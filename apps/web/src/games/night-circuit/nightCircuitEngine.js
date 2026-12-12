export const WIDTH = 272;
export const HEIGHT = 224;
export const LANE_WIDTH = 23;
export const LANES = 5;
export const ROAD_LEFT = Math.floor((WIDTH - LANES * LANE_WIDTH) / 2);
export const PLAYER_Y = 181;
export const CAR_WIDTH = 12;
export const CAR_HEIGHT = 18;

const LANES_LIST = Array.from({ length: LANES }, (_, lane) => lane);
const SPAWN_Y = -12;
const MAX_STAGGER = 24;
const MIN_SPACING = 100;
const SPACING_VARIATION = 40;
const STEERING_SPEED = 340;

export const laneCenter = (lane) => ROAD_LEFT + (lane + 0.5) * LANE_WIDTH;
export const trafficX = (item) => laneCenter(item.lane) + (item.offset ?? 0);

export function createRace() {
  return {
    targetLane: 2,
    x: laneCenter(2),
    distance: 0,
    untilTraffic: 34,
    wave: 0,
    traffic: [],
    score: 0,
    shield: false,
    over: false,
  };
}

export function steer(race, lane) {
  race.targetLane = Math.max(0, Math.min(LANES - 1, lane));
}

function addTraffic(race, random, overshoot) {
  race.wave += 1;
  const candidates = [...LANES_LIST];
  const maximum = Math.min(3, 1 + Math.floor(race.wave / 4));
  const count = 1 + Math.floor(random() * maximum);
  for (let index = 0; index < count; index += 1) {
    const [lane] = candidates.splice(Math.floor(random() * candidates.length), 1);
    const offset = Math.floor(random() * 9) - 4;
    const y = SPAWN_Y + overshoot - Math.floor(random() * MAX_STAGGER);
    const paint = Math.floor(random() * 4);
    race.traffic.push({ lane, offset, y, kind: 'car', paint, passed: false });
  }
  if (race.wave % 3 === 0) {
    const lane = candidates[Math.floor(random() * candidates.length)];
    const y = SPAWN_Y + overshoot - Math.floor(random() * MAX_STAGGER);
    race.traffic.push({ lane, y, kind: 'battery' });
  }
}

export function advanceRace(race, seconds, random = Math.random) {
  if (race.over) return;
  const speed = Math.min(146, 68 + race.distance / 31);
  const travel = seconds * speed;
  const destination = laneCenter(race.targetLane);
  race.x += Math.sign(destination - race.x) * Math.min(Math.abs(destination - race.x), seconds * STEERING_SPEED);
  race.distance += travel;
  race.untilTraffic -= travel;

  for (const item of race.traffic) {
    item.y += travel;
    const distanceX = Math.abs(trafficX(item) - race.x);
    const distanceY = Math.abs(item.y - PLAYER_Y);
    if (item.kind === 'battery') {
      if (distanceX < 9 && distanceY < 12) {
        race.shield = true;
        race.score += 5;
        item.collected = true;
      }
    } else if (distanceX < CAR_WIDTH - 2 && distanceY < CAR_HEIGHT - 2) {
      if (!race.shield) {
        race.over = true;
        return;
      }
      race.shield = false;
      item.collected = true;
    } else if (!item.passed && item.y >= PLAYER_Y + CAR_HEIGHT - 2) {
      item.passed = true;
      race.score += 1;
    }
  }
  race.traffic = race.traffic.filter((item) => !item.collected && item.y < HEIGHT + CAR_HEIGHT);
  while (race.untilTraffic <= 0) {
    addTraffic(race, random, -race.untilTraffic);
    race.untilTraffic += MIN_SPACING + Math.floor(random() * SPACING_VARIATION);
  }
}
