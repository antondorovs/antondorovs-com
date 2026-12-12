import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceRace, createRace, laneCenter, LANES, PLAYER_Y, steer } from './nightCircuitEngine.js';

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
    assert.ok(cars.length >= 1 && cars.length <= LANES - 2);
    assert.equal(batteries.length, wave % 3 === 0 ? 1 : 0);
    assert.equal(new Set(race.traffic.map((item) => item.lane)).size, race.traffic.length);
  }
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
