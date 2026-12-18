import assert from 'node:assert/strict';
import test from 'node:test';
import { BAMBOO_WIDTH, BIRD_X, createFlight, FIELD_HEIGHT, flap, FLIGHT_REGIONS, getFlightRegionIndex, stepFlight } from './flappyEngine.js';

const STEP = 1 / 120;

test('the opening is slower and each scenery change increases the scrolling pace', () => {
  const speed = (passedPairs) => {
    const flight = createFlight();
    flight.passedPairs = passedPairs;
    const firstBamboo = flight.bamboo[0];
    const startX = firstBamboo.x;
    stepFlight(flight, STEP, 640);
    return (startX - firstBamboo.x) / STEP;
  };
  assert.ok(speed(0) < 148);
  assert.ok(speed(5) > speed(0));
  assert.ok(speed(10) - speed(9) > speed(9) - speed(8));
  assert.ok(speed(25) - speed(24) > speed(24) - speed(23));
  assert.equal(speed(40), speed(100));
});
const midRoll = () => 0.5;
const heartRoll = () => 0.0125;

function crossBamboo(flight, collect, random = midRoll, onEvent) {
  const pair = flight.bamboo.find(({ passed }) => !passed);
  const slideTo = (x) => {
    const distance = x - pair.x;
    for (const bamboo of flight.bamboo) bamboo.x += distance;
  };
  slideTo(BIRD_X - BAMBOO_WIDTH / 2);
  flight.y = collect ? pair.pickup.y : (pair.top + pair.bottom) / 2;
  flight.velocity = 0;
  stepFlight(flight, STEP, 640, random, onEvent);
  slideTo(BIRD_X - BAMBOO_WIDTH - 12);
  stepFlight(flight, STEP, 640, random, onEvent);
}

test('flapping lifts the bird and gravity brings it back down', () => {
  const flight = createFlight();
  flap(flight);
  stepFlight(flight, STEP, 640);
  assert.ok(flight.y < FIELD_HEIGHT / 2);

  for (let frame = 0; frame < 48; frame += 1) stepFlight(flight, STEP, 640);
  assert.ok(flight.velocity > 0);
  assert.equal(flight.over, false);
});

test('both bamboo ends stop the round without adding a point', () => {
  for (const edge of ['top', 'bottom']) {
    const flight = createFlight();
    const pair = flight.bamboo[0];
    pair.x = BIRD_X;
    flight.y = pair[edge];
    stepFlight(flight, STEP, 640);
    assert.equal(flight.over, true);
    assert.equal(flight.score, 0);
  }
});

test('a clear pass adds exactly one point after the whole bird is through', () => {
  const flight = createFlight();
  flight.bamboo[0].x = BIRD_X - BAMBOO_WIDTH;
  stepFlight(flight, STEP, 640);
  assert.equal(flight.score, 0);

  for (let frame = 0; frame < 30; frame += 1) stepFlight(flight, STEP, 640);
  assert.equal(flight.score, 1);
  assert.equal(flight.over, false);
});

test('the first pair is visible on a portrait field and the round can be won point by point', () => {
  const width = 233;
  const flight = createFlight(width, midRoll);
  assert.ok(flight.bamboo[0].x < width);
  flap(flight);

  for (let frame = 0; frame < 520 && !flight.over; frame += 1) {
    if (flight.y >= FIELD_HEIGHT / 2 && flight.velocity > 0) flap(flight);
    stepFlight(flight, STEP, width, midRoll);
  }

  assert.equal(flight.over, false);
  assert.equal(flight.passedPairs, 3);
});

test('a feather disappears when collected and awards just one point', () => {
  const flight = createFlight(640, midRoll);
  const events = [];
  const onEvent = (event, position) => events.push({ event, position });
  const pair = flight.bamboo[0];
  pair.x = BIRD_X - BAMBOO_WIDTH / 2;
  flight.y = pair.pickup.y;
  stepFlight(flight, STEP, 640, midRoll, onEvent);
  assert.equal(pair.pickup.collected, true);
  assert.equal(flight.score, 1);
  assert.equal(flight.passedPairs, 0);
  assert.equal(flight.featherStreak, 1);

  stepFlight(flight, STEP, 640, midRoll, onEvent);
  assert.equal(flight.score, 1);
  assert.equal(flight.featherStreak, 1);
  assert.equal(events.length, 1);
  assert.equal(events[0].event, 'feather');
  assert.equal(events[0].position.y, pair.pickup.y);
  assert.ok(Math.abs(events[0].position.x - BIRD_X) < 2);
});

test('every fifth feather starts the merge and adds only the regular point', () => {
  const flight = createFlight(640, midRoll);
  for (let count = 1; count <= 10; count += 1) {
    const wasMerging = flight.featherMergeTime > 0;
    crossBamboo(flight, true);
    assert.equal(flight.score, count * 2);
    assert.equal(flight.featherStreak, count % 5);
    if (count % 5 === 0) assert.ok(flight.featherMergeTime > 0.8);
    else if (!wasMerging) assert.equal(flight.featherMergeTime, 0);
  }
  assert.equal(flight.passedPairs, 10);
});

test('skipping a feather breaks the series and preserves the point for the pass', () => {
  const flight = createFlight(640, midRoll);
  crossBamboo(flight, true);
  crossBamboo(flight, true);
  crossBamboo(flight, false);
  assert.equal(flight.over, false);
  assert.equal(flight.score, 5);
  assert.equal(flight.featherStreak, 0);

  crossBamboo(flight, true);
  assert.equal(flight.score, 7);
  assert.equal(flight.featherStreak, 1);
  assert.equal(flight.featherMergeTime, 0);
});

test('spacing, gap size, and gap height vary, with feathers, rare hearts, and empty gaps', () => {
  const rolls = [0, 0, 0.0125, 0.5, 0.5, 0.5, 0.5, 0.8, 0.999, 0.999, 0.95, 0.5, 0.25, 0.25, 0.03];
  const random = () => rolls.shift();
  const flight = createFlight(640, random);
  for (let frame = 0; frame < 3; frame += 1) stepFlight(flight, STEP, 1000, random);

  assert.deepEqual(flight.bamboo.map((pair) => pair.pickup?.type ?? null), ['heart', 'feather', null, 'feather']);
  const spacing = flight.bamboo.slice(1).map((pair, index) => Math.round(pair.x - flight.bamboo[index].x));
  assert.deepEqual(spacing, [148, 183, 218]);
  assert.deepEqual(flight.bamboo.map(({ top, bottom }) => bottom - top), [124, 148, 172, 136]);
  assert.deepEqual(flight.bamboo.map(({ top, bottom }) => (top + bottom) / 2), [192, 192, 232, 232]);
});

test('gorge gaps still have a wide range at the same flight progress', () => {
  for (const [roll, expected] of [[0, 104], [0.999, 152]]) {
    const flight = createFlight(640, midRoll);
    flight.passedPairs = 25;
    flight.bamboo[0].number = 26;
    stepFlight(flight, STEP, 640, () => roll);
    const next = flight.bamboo[1];
    assert.equal(next.bottom - next.top, expected);
  }
});

test('hearts stack up to three and neither a heart nor an empty gap breaks a feather series', () => {
  const flight = createFlight(640, heartRoll);
  const events = [];
  flight.featherStreak = 2;

  for (let hearts = 1; hearts <= 4; hearts += 1) {
    crossBamboo(flight, true, heartRoll, (event) => events.push(event));
    assert.equal(flight.spareLives, Math.min(hearts, 3));
  }
  assert.deepEqual(events, ['heart', 'heart', 'heart', 'heart']);
  flight.bamboo.find(({ passed }) => !passed).pickup = null;
  crossBamboo(flight, false, heartRoll);
  crossBamboo(flight, false, heartRoll);

  assert.equal(flight.spareLives, 3);
  assert.equal(flight.featherStreak, 2);
  assert.equal(flight.score, 6);
});

test('a spare life is used once and briefly keeps the same collision from ending the flight', () => {
  const flight = createFlight(640, heartRoll);
  crossBamboo(flight, true, heartRoll);
  crossBamboo(flight, true);
  const events = [];
  const step = () => stepFlight(flight, STEP, 640, midRoll, (event) => events.push(event));
  const pair = flight.bamboo.find(({ passed }) => !passed);
  pair.x = BIRD_X;
  flight.y = pair.top;
  flight.velocity = 0;
  step();
  assert.equal(flight.spareLives, 1);
  assert.equal(flight.over, false);
  assert.ok(flight.recoveryTime > 0);

  step();
  assert.equal(flight.spareLives, 1);
  assert.equal(flight.over, false);
  assert.deepEqual(events, ['rescue']);

  for (let frame = 0; frame < 120; frame += 1) {
    flight.y = FIELD_HEIGHT / 2;
    flight.velocity = 0;
    stepFlight(flight, STEP, 640, midRoll);
  }
  assert.equal(flight.recoveryTime, 0);
  flight.y = FIELD_HEIGHT - 10;
  step();
  assert.equal(flight.spareLives, 0);
  assert.equal(flight.over, false);
  assert.deepEqual(events, ['rescue', 'rescue']);
});

test('the upper and lower edges bounce the bird back into the field when using a spare life', () => {
  for (const y of [10, FIELD_HEIGHT - 10]) {
    const flight = createFlight(640, heartRoll);
    crossBamboo(flight, true);
    flight.y = y;
    flight.velocity = y === 10 ? -200 : 200;
    stepFlight(flight, STEP, 640, midRoll);
    assert.equal(flight.spareLives, 0);
    assert.equal(flight.over, false);
    assert.equal(flight.y, y);

    stepFlight(flight, STEP, 640, midRoll);
    assert.ok(flight.y > 10 && flight.y < FIELD_HEIGHT - 10);
  }
});

test('the waterfall and gorge unlock at 10 and 25 passes even when feathers raise the score earlier', () => {
  const flight = createFlight(640, midRoll);
  const checkpoints = new Map([[0, 'valley'], [9, 'valley'], [10, 'waterfall'], [24, 'waterfall'], [25, 'gorge']]);

  for (let passes = 0; passes <= 25; passes += 1) {
    if (passes > 0) crossBamboo(flight, true);
    if (passes === 9 || passes === 24) assert.ok(flight.score >= passes + 1);
    if (checkpoints.has(passes)) {
      assert.equal(FLIGHT_REGIONS[getFlightRegionIndex(flight.passedPairs)].id, checkpoints.get(passes));
    }
  }
});

test('incoming gaps follow the pattern of their destination region and keep their positions at a transition', () => {
  const flight = createFlight(640, midRoll);
  const centerOf = (pair) => (pair.top + pair.bottom) / 2;
  const centers = [];

  for (let passes = 0; passes < 29; passes += 1) {
    const next = flight.bamboo.find(({ passed }) => !passed);
    const following = flight.bamboo.find(({ number }) => number === next.number + 1);
    centers.push(centerOf(next));
    crossBamboo(flight, false);
    if (flight.passedPairs === 10 || flight.passedPairs === 25) {
      assert.ok(following, 'the first gap in the next region was placed before arrival');
      assert.equal(centerOf(following), flight.passedPairs === 10 ? 176 : 232);
      assert.ok(flight.bamboo.includes(following));
    }
  }

  assert.deepEqual(centers.slice(8, 18), [192, 192, 176, 147, 126, 150, 180, 210, 236, 210]);
  assert.deepEqual(centers.slice(24, 29), [236, 232, 166, 229, 168]);
});

test('the sky and ground end the round and freeze its state', () => {
  for (const y of [10, FIELD_HEIGHT - 10]) {
    const flight = createFlight();
    flight.y = y;
    flight.velocity = y === 10 ? -200 : 200;
    stepFlight(flight, STEP, 640);
    assert.equal(flight.over, true);
    assert.equal(flight.y, y);
    const stopped = structuredClone(flight);
    stepFlight(flight, STEP, 640);
    assert.deepEqual(flight, stopped);
  }
});
