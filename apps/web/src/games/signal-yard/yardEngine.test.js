import assert from 'node:assert/strict';
import test from 'node:test';
import { createYard, EXIT_COLUMN, JUNCTIONS, projectedTerminal, switchJunction, tickYard, TRACK_COUNT } from './yardEngine.js';

function ticks(yard, count) {
  for (let step = 0; step < count; step += 1) yard = tickYard(yard);
  return yard;
}

test('the opening train earns points when routed to its advertised terminal', () => {
  const yard = createYard();
  const routed = switchJunction(yard, 0);
  assert.deepEqual(yard.switches, [false, false, false, false]);
  const finished = ticks(routed, EXIT_COLUMN + 1);
  assert.equal(finished.delivered, 1);
  assert.equal(finished.score, 10);
  assert.equal(finished.lives, 3);
});

test('every entry track can reach every terminal through the junctions', () => {
  for (let lane = 0; lane < TRACK_COUNT; lane += 1) {
    const terminals = new Set();
    for (let mask = 0; mask < 2 ** JUNCTIONS.length; mask += 1) {
      const switches = JUNCTIONS.map((_, index) => Boolean(mask & (1 << index)));
      terminals.add(projectedTerminal({ lane, column: 0 }, switches));
    }
    assert.equal(terminals.size, TRACK_COUNT);
  }
});

test('switching behind a train cannot undo the crossing it already made', () => {
  const crossed = ticks(switchJunction(createYard(), 0), 3);
  assert.equal(crossed.trains[0].lane, 1);
  const changed = switchJunction(crossed, 0);
  assert.equal(projectedTerminal(changed.trains[0], changed.switches), 1);
  assert.equal(ticks(changed, EXIT_COLUMN - 2).score, 10);
});

test('a wrong delivery resets the streak without erasing the score', () => {
  const yard = {
    ...createYard(),
    trains: [{ id: 1, column: EXIT_COLUMN - 1, lane: 0, destination: 2 }],
    score: 44,
    delivered: 4,
    streak: 4,
  };
  const missed = tickYard(yard);
  assert.equal(missed.score, 44);
  assert.equal(missed.lives, 2);
  assert.equal(missed.streak, 0);
  assert.equal(missed.delivered, 4);
  const next = tickYard({
    ...missed,
    trains: [{ id: 2, column: EXIT_COLUMN - 1, lane: 2, destination: 2 }],
  });
  assert.equal(next.score, 54);
  assert.equal(next.streak, 1);
});

test('the last wrong destination ends the round and stops dispatch', () => {
  const yard = {
    ...createYard(),
    trains: [{ id: 1, column: EXIT_COLUMN - 1, lane: 0, destination: 1 }],
    lives: 1,
  };
  const ended = tickYard(yard);
  assert.equal(ended.lives, 0);
  assert.deepEqual(ended.trains, []);
  assert.equal(tickYard(ended), ended);
  assert.equal(switchJunction(ended, 0), ended);
});
