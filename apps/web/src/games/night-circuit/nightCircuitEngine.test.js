import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceRace, createRace, laneCenter, LANES, PLAYER_Y, steer } from './nightCircuitEngine.js';

test('distance and late scores raise the pace towards a fixed cap', () => {
  const pace = (distance, score) => {
    const race = { ...createRace(), distance, score };
    advanceRace(race, 0.01, () => 0.5);
    return Math.round((race.distance - distance) / 0.01);
  };
  assert.equal(pace(0, 0), 98);
  assert.ok(pace(1000, 0) > pace(0, 0));
  assert.equal(pace(1000, 8), pace(1000, 0));
  assert.ok(pace(1000, 22) > pace(1000, 8));
  assert.equal(pace(3000, 40), 238);
  assert.equal(pace(6000, 80), 238);
});

test('steering stays inside the road and reaches the chosen lane', () => {
  const race = createRace();
  steer(race, -2);
  for (let frame = 0; frame < 12; frame++) advanceRace(race, 1 / 60);
  assert.equal(race.x, laneCenter(0));
  steer(race, LANES + 1);
  for (let frame = 0; frame < 20; frame++) advanceRace(race, 1 / 60);
  assert.equal(race.x, laneCenter(LANES - 1));
});

test('traffic waves reserve free lanes and put batteries outside traffic', () => {
  const race = createRace();
  for (let wave = 1; wave <= 25; wave++) {
    race.untilTraffic = 0;
    race.traffic = [];
    advanceRace(race, 1 / 60, () => 0.4);
    const cars = race.traffic.filter((item) => item.kind === 'car');
    const batteries = race.traffic.filter((item) => item.kind === 'battery');
    const clocks = race.traffic.filter((item) => item.kind === 'slow');
    assert.ok(cars.length >= 1 && cars.length <= LANES - 2);
    assert.equal(batteries.length, wave % 3 === 0 ? 1 : 0);
    assert.equal(clocks.length, wave % 5 === 0 ? 1 : 0);
    assert.equal(new Set(race.traffic.map((item) => item.lane)).size, race.traffic.length);
  }
});

test('a clock slows a capped race for four seconds without awarding points or stacking', () => {
  const race = { ...createRace(), distance: 3000, score: 40 };
  race.traffic.push({ kind: 'slow', lane: 2, y: PLAYER_Y - 1 });
  advanceRace(race, 0.01, () => 0.4);
  assert.equal(race.score, 40);
  assert.equal(race.slowFor, 4);
  assert.equal(race.traffic.some(({ kind }) => kind === 'slow'), false);

  race.wave = 4;
  race.untilTraffic = 0;
  const before = race.distance;
  advanceRace(race, 0.01, () => 0.4);
  assert.ok(Math.abs((race.distance - before) / 0.01 - 238 * 0.65) < 1e-8);
  assert.equal(race.traffic.some(({ kind }) => kind === 'slow'), false);

  race.slowFor = 0.005;
  advanceRace(race, 0.01, () => 0.4);
  assert.equal(race.slowFor, 0);
  const afterExpiry = race.distance;
  advanceRace(race, 0.01, () => 0.4);
  assert.ok(Math.abs((race.distance - afterExpiry) / 0.01 - 238) < 1e-8);
});

test('cars vary in lane position, spacing and color at the top of the track', () => {
  const race = createRace();
  race.wave = 10;
  race.untilTraffic = 0;
  const samples = [
    0.99,
    0.03, 0.02, 0.80, 0.99,
    0.94, 0.50, 0.08, 0.02,
    0.51, 0.96, 0.40, 0.52,
    0.60,
  ];
  advanceRace(race, 1 / 60, () => samples.shift());
  assert.deepEqual(race.traffic.map(({ lane, offset, paint }) => [lane, offset, paint]), [
    [0, -4, 3], [4, 0, 0], [2, 4, 2],
  ]);
  assert.equal(new Set(race.traffic.map(({ y }) => y)).size, 3);
  assert.ok(race.traffic.every(({ y }) => y < 0));
  assert.ok(race.untilTraffic > 120 && race.untilTraffic < 124);
});

test('a passed car scores once, and a battery absorbs one collision', () => {
  const race = createRace();
  race.traffic.push({ kind: 'car', lane: 1, y: PLAYER_Y + 16 });
  advanceRace(race, 1 / 60);
  advanceRace(race, 1 / 60);
  assert.equal(race.score, 1);

  race.traffic.push({ kind: 'battery', lane: 2, y: PLAYER_Y - 1 });
  advanceRace(race, 1 / 60);
  assert.equal(race.score, 6);
  assert.equal(race.shield, true);

  race.traffic.push({ kind: 'car', lane: 2, y: PLAYER_Y - 1 });
  advanceRace(race, 1 / 60);
  assert.equal(race.shield, false);
  assert.equal(race.over, false);

  race.traffic.push({ kind: 'car', lane: 2, y: PLAYER_Y - 1 });
  advanceRace(race, 1 / 60);
  assert.equal(race.over, true);
  assert.equal(race.score, 6);
});
