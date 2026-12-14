import assert from 'node:assert/strict';
import test from 'node:test';
import { dinoRunningSpeed, dinoStartingSpeed, releaseDinoJump, startDinoJump, stepDinoJump } from './dinoPace.js';

test('Dino starts at six pixels per tick and reaches thirteen in 7000 ticks', () => {
  assert.equal(dinoStartingSpeed(800), 6);
  assert.equal(dinoRunningSpeed(0), 6);
  assert.equal(dinoRunningSpeed(60), 6.06);
  assert.equal(dinoRunningSpeed(3500), 9.5);
  assert.ok(dinoRunningSpeed(6999) < 13);
  assert.equal(dinoRunningSpeed(7000), 13);
  assert.equal(dinoRunningSpeed(16000), 13);
  assert.equal(dinoStartingSpeed(320), 3.84);
  assert.equal(dinoRunningSpeed(60, dinoStartingSpeed(320)), 3.9);
});

function jumpMeasurements(speed, releaseAt = -1) {
  const jump = startDinoJump(speed);
  let height = 0;
  let ticks = 0;
  do {
    const airborne = stepDinoJump(jump);
    ticks += 1;
    if (ticks === releaseAt) releaseDinoJump(jump);
    height = Math.max(height, jump.height);
    if (!airborne) return { height, ticks, distance: speed * ticks };
  } while (ticks < 100);
  assert.fail('Dino did not land');
}

test('held jumps match the reference height and distance at both ends of the speed range', () => {
  assert.deepEqual(jumpMeasurements(6), { height: 91, ticks: 35, distance: 210 });
  assert.deepEqual(jumpMeasurements(13), { height: 90, ticks: 34, distance: 442 });
});

test('releasing the jump after the minimum height shortens the arc', () => {
  assert.deepEqual(jumpMeasurements(6, 2), jumpMeasurements(6));
  assert.deepEqual(jumpMeasurements(6, 4), { height: 62, ticks: 28, distance: 168 });
  assert.deepEqual(jumpMeasurements(13, 4), { height: 65, ticks: 28, distance: 364 });
});
