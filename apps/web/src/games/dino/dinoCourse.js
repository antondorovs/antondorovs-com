import { DINO_FPS } from './dinoPace.js';

const CLEAR_FRAMES = 3 * DINO_FPS;
const NIGHT_DISTANCE = 700;
const NIGHT_FRAMES = 12 * DINO_FPS;
const DISTANCE_FACTOR = 0.025;
const GAP_COEFFICIENT = 0.6;
const MAX_GAP_MULTIPLIER = 1.5;
const WALKER_CHANCE = 1 / 6;
const WALKER_WIDTH = 44;
const OBSTACLE_TYPES = [
  { kind: 'small', width: 17, minimumGap: 120, groupSpeed: 4, minimumSpeed: 0 },
  { kind: 'large', width: 25, minimumGap: 120, groupSpeed: 7, minimumSpeed: 0 },
  { kind: 'flying', width: 46, minimumGap: 150, groupSpeed: Infinity, minimumSpeed: 8.5 },
];

const randomInteger = (min, max, random) => min + Math.floor(random() * (max - min + 1));

export function createDinoCourse() {
  return {
    frame: 0, distance: 0, night: false, nightUntil: 0, nextNightAt: NIGHT_DISTANCE,
    travel: { ground: 0, fast: 0, slow: 0 }, last: null, previousKind: null,
  };
}

export function obstacleTravel(obstacle, course) {
  return course.travel[obstacle.motion] - obstacle.bornAt;
}

export function stepDinoCourse(course, speed, random = Math.random) {
  course.frame += 1;
  course.distance += speed;
  course.travel.ground += Math.floor(speed);
  course.travel.fast += Math.floor(speed + .8);
  course.travel.slow += Math.floor(speed - .8);

  const distanceScore = Math.round(DISTANCE_FACTOR * Math.ceil(course.distance));
  if (distanceScore >= course.nextNightAt) {
    course.night = true;
    course.nightUntil = course.frame + NIGHT_FRAMES;
    course.nextNightAt += NIGHT_DISTANCE;
  } else if (course.frame === course.nightUntil) {
    course.night = false;
  }

  if (course.frame < CLEAR_FRAMES) return null;
  const last = course.last;
  if (last && obstacleTravel(last, course) <= last.lead + last.width + last.gap) return null;

  const available = OBSTACLE_TYPES.filter(({ kind, minimumSpeed }) => (
    speed >= minimumSpeed && (kind !== last?.kind || kind !== course.previousKind)
  ));
  const type = available[randomInteger(0, available.length - 1, random)];
  const count = speed >= type.groupSpeed ? randomInteger(1, 3, random) : 1;
  const slotsWidth = type.width * count;
  const walkerWidth = type.kind === 'large' && random() < WALKER_CHANCE ? WALKER_WIDTH : 0;
  const width = walkerWidth ? slotsWidth - type.width + walkerWidth : slotsWidth;
  const minGap = Math.round(slotsWidth * speed + type.minimumGap * GAP_COEFFICIENT);
  const gap = randomInteger(minGap, Math.round(minGap * MAX_GAP_MULTIPLIER), random);
  let motion = 'ground';
  if (type.kind === 'flying') motion = random() > .5 ? 'fast' : 'slow';
  course.previousKind = last?.kind ?? null;
  course.last = {
    kind: type.kind, count, width, walkerWidth, lead: type.width, gap, motion,
    bornAt: course.travel[motion], bornFrame: course.frame,
  };
  return course.last;
}
