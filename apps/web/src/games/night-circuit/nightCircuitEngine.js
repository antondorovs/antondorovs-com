export const WIDTH = 224;
export const HEIGHT = 180;
export const ROAD_LEFT = 57;
export const LANE_WIDTH = 22;
export const LANES = 5;
export const PLAYER_Y = 145;
export const CAR_WIDTH = 12;
export const CAR_HEIGHT = 18;

const LANES_LIST = Array.from({ length: LANES }, (_, lane) => lane);
const SPAWN_Y = -14;
const TRAFFIC_SPACING = 76;
const STEERING_SPEED = 340;

export const laneCenter = (lane) => ROAD_LEFT + (lane + 0.5) * LANE_WIDTH;

export function createRace() {
  return {
    targetLane: 2,
    x: laneCenter(2),
    distance: 0,
    untilTraffic: 41,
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

function addTraffic(race, random) {
  race.wave += 1;
  const candidates = [...LANES_LIST];
  const count = Math.min(3, 1 + Math.floor(race.wave / 5));
  for (let index = 0; index < count; index += 1) {
    const [lane] = candidates.splice(Math.floor(random() * candidates.length), 1);
    race.traffic.push({ lane, y: SPAWN_Y, kind: 'car', paint: (race.wave + lane) % 3, passed: false });
  }
  if (race.wave % 3 === 0) {
    const lane = candidates[Math.floor(random() * candidates.length)];
    race.traffic.push({ lane, y: SPAWN_Y, kind: 'battery' });
  }
}

export function advanceRace(race, seconds, random = Math.random) {
  if (race.over) return;
  const speed = Math.min(142, 62 + race.distance / 35);
  const travel = seconds * speed;
  const destination = laneCenter(race.targetLane);
  race.x += Math.sign(destination - race.x) * Math.min(Math.abs(destination - race.x), seconds * STEERING_SPEED);
  race.distance += travel;
  race.untilTraffic -= travel;

  for (const item of race.traffic) {
    item.y += travel;
    const distanceX = Math.abs(laneCenter(item.lane) - race.x);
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
  if (race.untilTraffic <= 0) {
    addTraffic(race, random);
    race.untilTraffic += TRAFFIC_SPACING;
  }
}
