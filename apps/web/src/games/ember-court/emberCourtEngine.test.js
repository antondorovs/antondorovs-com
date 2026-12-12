import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceMatch, BALL_RADIUS, COURT_LEFT, COURT_RIGHT, createMatch, MAX_LIVES, OPPONENT_Y, PLAYER_Y, RACKET_WIDTH,
} from './emberCourtEngine.js';

function approaching(match, x, line, vy) {
  match.serveIn = 0;
  match.ball = { x, y: line - Math.sign(vy) * 2, vx: 0, vy };
}

test('the opening serve starts automatically and does not consume a life', () => {
  const match = createMatch();
  for (let frame = 0; frame < 20; frame += 1) advanceMatch(match, 128, 0.04, () => 0.5);
  assert.ok(match.ball.vy > 0);
  assert.ok(match.ball.y > OPPONENT_Y);
  assert.equal(match.lives, MAX_LIVES);
  assert.equal(match.points, 0);
});

test('the first serve is within reach of the starting racket', () => {
  for (const sample of [0, 0.99]) {
    const match = createMatch();
    for (let frame = 0; frame < 100 && match.points === 0; frame += 1) {
      advanceMatch(match, match.playerX, 0.04, () => sample);
    }
    assert.equal(match.points, 1);
    assert.equal(match.lives, MAX_LIVES);
  }
});

test('returning an off-center ball scores once and changes the angle', () => {
  const match = createMatch();
  approaching(match, match.playerX + RACKET_WIDTH / 4, PLAYER_Y, 100);
  advanceMatch(match, match.playerX, 0.04);
  assert.equal(match.points, 1);
  assert.ok(match.ball.vy < 0);
  assert.ok(match.ball.vx > 0);
  advanceMatch(match, match.playerX, 0.04);
  assert.equal(match.points, 1);
});

test('side rails reflect the ball and rackets stay inside them', () => {
  const match = createMatch();
  match.serveIn = 0;
  match.ball = { x: COURT_LEFT + BALL_RADIUS + 1, y: 100, vx: -90, vy: 90 };
  advanceMatch(match, -100, 0.04);
  assert.ok(match.ball.vx > 0);
  assert.ok(match.ball.x > COURT_LEFT + BALL_RADIUS);
  for (let frame = 0; frame < 13; frame += 1) advanceMatch(match, COURT_RIGHT + 200, 0.03);
  assert.equal(match.playerX, COURT_RIGHT - RACKET_WIDTH / 2);
});

test('an opponent miss pays a bonus and starts another serve', () => {
  const match = createMatch();
  approaching(match, COURT_LEFT + BALL_RADIUS, OPPONENT_Y, -100);
  advanceMatch(match, match.playerX, 0.04);
  assert.equal(match.points, 3);
  assert.equal(match.lives, MAX_LIVES);
  assert.ok(match.serveIn > 0);
});

test('three player misses finish the game and freeze the result', () => {
  const match = createMatch();
  for (let left = MAX_LIVES - 1; left >= 0; left -= 1) {
    approaching(match, COURT_LEFT + BALL_RADIUS, PLAYER_Y, 100);
    advanceMatch(match, match.playerX, 0.04);
    assert.equal(match.lives, left);
    assert.equal(match.over, left === 0);
  }
  advanceMatch(match, COURT_LEFT, 0.04);
  assert.equal(match.points, 0);
  assert.equal(match.ball.y, PLAYER_Y);
});
