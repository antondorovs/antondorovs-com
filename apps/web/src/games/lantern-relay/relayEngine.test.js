import assert from 'node:assert/strict';
import test from 'node:test';
import { createRelay, DIRECTIONS, relayDestinations, relaySweepers, stepRelay } from './relayEngine.js';

test('the opening spark charges the player and an efficient delivery earns a bonus', () => {
  const start = createRelay();
  const collected = stepRelay(start, 'right');
  assert.equal(collected.energy, 16);
  assert.equal(collected.score, 0);
  assert.deepEqual(collected.player, relayDestinations(start).spark);
  let delivered = collected;
  for (let column = 0; column < 4; column += 1) delivered = stepRelay(delivered, 'right');
  assert.equal(delivered.delivered, 1);
  assert.equal(delivered.energy, 0);
  assert.equal(delivered.score, 22);
  assert.equal(delivered.cue, 'light');
  assert.notDeepEqual(relayDestinations(delivered), relayDestinations(start));
});

test('the last unit of charge works at the lantern and expires elsewhere', () => {
  const almostEmpty = { ...createRelay(), player: [5, 3], energy: 1 };
  assert.equal(stepRelay(almostEmpty, 'right').score, 10);
  const expired = stepRelay(almostEmpty, 'left');
  assert.deepEqual([expired.energy, expired.cue, expired.score], [0, 'fade', 0]);
});

test('rock and edge moves do not advance the sweepers or use charge', () => {
  const blocked = { ...createRelay(), player: [1, 0], energy: 5 };
  assert.equal(stepRelay(blocked, 'up'), blocked);
  assert.equal(stepRelay(blocked, 'left'), blocked);
});

test('waiting advances patrols and consumes charge without shifting the player or earning points', () => {
  const start = { ...createRelay(), energy: 5 };
  const waiting = stepRelay(start, 'wait');
  assert.deepEqual(waiting.player, start.player);
  assert.deepEqual([waiting.turn, waiting.energy, waiting.score, waiting.cue], [1, 4, 0, 'wait']);
  assert.notDeepEqual(relaySweepers(start.turn, 0), relaySweepers(waiting.turn, 0));

  const underPatrol = { ...start, player: [2, 2] };
  const hit = stepRelay(underPatrol, 'wait');
  assert.deepEqual([hit.turn, hit.lives, hit.energy, hit.cue], [1, 2, 0, 'hit']);
  const faded = stepRelay({ ...start, energy: 1 }, 'wait');
  assert.deepEqual([faded.energy, faded.cue, faded.score], [0, 'fade', 0]);
});

test('sweepers block their current and forecast tiles and reset the player on contact', () => {
  const start = createRelay();
  const hitCurrent = stepRelay(start, 'up');
  const onForecast = { ...start, player: [2, 3], energy: 10 };
  const hitForecast = stepRelay(onForecast, 'up');
  for (const hit of [hitCurrent, hitForecast]) {
    assert.deepEqual([hit.lives, hit.energy, hit.cue], [2, 0, 'hit']);
    assert.deepEqual(hit.player, start.player);
  }
  const over = stepRelay({ ...start, lives: 1 }, 'up');
  assert.equal(over.lives, 0);
  assert.equal(stepRelay(over, 'right'), over);
  assert.equal(relaySweepers(0, 0).length, 1);
  assert.equal(relaySweepers(0, 2).length, 2);
  assert.equal(relaySweepers(0, 4).length, 3);
});

test('every delivery in the repeating circuit remains reachable without taking a hit', () => {
  let game = createRelay();
  for (let delivery = 1; delivery <= 10; delivery += 1) {
    const pending = [game];
    const seen = new Set();
    let success;
    for (const position of pending) {
      if (position.delivered === delivery) {
        success = position;
        break;
      }
      for (const direction of Object.keys(DIRECTIONS)) {
        const next = stepRelay(position, direction);
        if (next === position || next.lives < game.lives) continue;
        const key = [next.delivered, next.player, next.energy, next.turn % 40].join('/');
        if (seen.has(key)) continue;
        seen.add(key);
        pending.push(next);
      }
    }
    assert.ok(success, `Delivery ${delivery} has no safe route`);
    game = success;
  }
});
