import assert from 'node:assert/strict';
import test from 'node:test';
import { createDinoCourse, obstacleTravel, stepDinoCourse } from './dinoCourse.js';

const MIN_RANDOM = () => 0;
const MAX_RANDOM = () => .999999;
function nextObstacle(course, speed, random) {
  let obstacle;
  do { obstacle = stepDinoCourse(course, speed, random); } while (!obstacle);
  return obstacle;
}

test('the first cactus waits three seconds and its successor waits a full gap', () => {
  const course = createDinoCourse();
  for (let i = 0; i < 179; i++) assert.equal(stepDinoCourse(course, 6, MIN_RANDOM), null);
  const cactus = stepDinoCourse(course, 6, MIN_RANDOM);
  assert.equal(cactus.kind, 'small');
  assert.equal(cactus.count, 1);
  assert.equal(cactus.gap, 174);
  assert.equal(obstacleTravel(cactus, course), 0);

  let next = null;
  while (obstacleTravel(cactus, course) <= cactus.lead + cactus.width + cactus.gap) {
    next = stepDinoCourse(course, 6, MIN_RANDOM);
    if (obstacleTravel(cactus, course) <= 208) assert.equal(next, null);
  }
  assert.ok(next);
});

test('low-speed cacti stay single, then groups unlock by type and stop after two of the same type', () => {
  const mobile = createDinoCourse();
  assert.equal(nextObstacle(mobile, 3.84, MIN_RANDOM).count, 1);

  const opening = createDinoCourse();
  const largeOpening = nextObstacle(opening, 6, MAX_RANDOM);
  assert.deepEqual([largeOpening.kind, largeOpening.count], ['large', 1]);

  const course = createDinoCourse();
  assert.deepEqual(Array.from({ length: 3 }, () => {
    const { kind, count } = nextObstacle(course, 7, MAX_RANDOM);
    return [kind, count];
  }), [['large', 3], ['large', 3], ['small', 3]]);
});

test('larger walkers preserve the cactus slots and leave the full gap after their visible width', () => {
  const course = createDinoCourse();
  const rolls = [.8, .5, 0, 0];
  const walkers = nextObstacle(course, 7, () => rolls.shift());
  assert.deepEqual(
    [walkers.kind, walkers.count, walkers.walkerWidth, walkers.width, walkers.gap],
    ['large', 2, 44, 69, 422],
  );

  const startNextAfter = walkers.lead + walkers.width + walkers.gap;
  let next = null;
  while (obstacleTravel(walkers, course) < startNextAfter - 7) {
    assert.equal(stepDinoCourse(course, 7, MIN_RANDOM), null);
  }
  while (!next) next = stepDinoCourse(course, 7, MIN_RANDOM);
  assert.ok(obstacleTravel(walkers, course) > startNextAfter);
});

test('pterosaurs unlock at speed 8.5 and use their own flight speed', () => {
  const course = createDinoCourse();
  assert.equal(nextObstacle(course, 8.499, MAX_RANDOM).kind, 'large');
  const flying = nextObstacle(course, 8.5, MAX_RANDOM);
  assert.deepEqual([flying.kind, flying.count, flying.motion, flying.gap], ['flying', 1, 'fast', 722]);
  stepDinoCourse(course, 8.5, MAX_RANDOM);
  assert.equal(obstacleTravel(flying, course), 9);
});

test('night repeats every 700 distance points and lasts 12 active seconds', () => {
  const course = createDinoCourse();
  while (!course.night) stepDinoCourse(course, 10, MIN_RANDOM);
  assert.equal(course.distance, 27980);
  const start = course.frame;
  while (course.night) stepDinoCourse(course, 10, MIN_RANDOM);
  assert.equal(course.frame - start, 720);
  while (!course.night) stepDinoCourse(course, 10, MIN_RANDOM);
  assert.equal(course.distance, 55980);
  assert.equal(createDinoCourse().night, false);
});
