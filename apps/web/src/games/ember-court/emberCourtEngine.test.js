import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceMatch, BALL_RADIUS, clampRacket, COURT_LEFT, COURT_RIGHT, createMatch, opponentFor, opponentLevel,
  OPPONENT_COUNT, OPPONENT_Y, playerWidth, PLAYER_Y, RACKET_WIDTH, reflectedX, rivalWidth,
} from './emberCourtEngine.js';
import { createTennisScore, isTiebreak, recordTennisPoint, servingSide, visiblePoints } from './emberCourtScore.js';

const CENTER = 128;
const FIXED_RANDOM = () => .5;
const TICK = 1 / 120;

function winGame(score, side) {
  for (let i = 0; i < 3; i++) assert.equal(recordTennisPoint(score, side), 'point');
  return recordTennisPoint(score, side);
}

function approach(match, line, x, velocity) {
  match.serveIn = 0;
  match.ball = { x, y: line - Math.sign(velocity) * .5, vx: 0, vy: velocity };
}

test('regular games use tennis points, deuce and advantage and alternate the server by game', () => {
  const score = createTennisScore(0);
  for (const [i, label] of [15, 30, 40].entries()) {
    assert.equal(recordTennisPoint(score, 0), 'point');
    assert.equal(visiblePoints(score, 0), label);
    assert.equal(servingSide(score), 0);
    if (i === 2) for (let j = 0; j < 3; j++) recordTennisPoint(score, 1);
  }
  assert.deepEqual(score.points, [3, 3]);
  assert.equal(recordTennisPoint(score, 0), 'point');
  assert.equal(visiblePoints(score, 0), 'ad');
  assert.equal(recordTennisPoint(score, 1), 'point');
  assert.deepEqual(score.points, [3, 3]);
  assert.equal(recordTennisPoint(score, 1), 'point');
  assert.equal(recordTennisPoint(score, 1), 'game');
  assert.deepEqual(score.games, [0, 1]);
  assert.equal(servingSide(score), 1);
});

test('a 3–3 short set has a seven-point tiebreak with the standard service rotation', () => {
  const score = createTennisScore(0);
  for (let j = 0; j < 3; j++) {
    winGame(score, 0);
    winGame(score, 1);
  }
  assert.equal(isTiebreak(score), true);
  for (let i = 0; i < 12; i++) {
    assert.equal(servingSide(score), [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0][i]);
    assert.equal(recordTennisPoint(score, i % 2), 'point');
  }
  assert.equal(visiblePoints(score, 0), 6);
  assert.equal(recordTennisPoint(score, 1), 'point');
  assert.equal(visiblePoints(score, 1), 7);
  assert.equal(recordTennisPoint(score, 1), 'set');
  assert.deepEqual(score.lastSet, [3, 4]);
  assert.deepEqual(score.games, [0, 0]);
  assert.deepEqual(score.sets, [0, 1]);
  assert.equal(servingSide(score), 1);
});

test('a match takes two sets and the run ends only when that match is lost', () => {
  const match = createMatch();
  match.matchesWon = 1;
  match.returns = 6;
  for (let i = 0; i < 32; i++) {
    assert.equal(match.over, false);
    approach(match, PLAYER_Y, COURT_LEFT + BALL_RADIUS, 126);
    advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  }
  assert.equal(match.over, false);
  assert.equal(match.serveIn, 2);
  assert.deepEqual(match.notice, { result: 'match', side: 1 });
  assert.deepEqual(match.score.sets, [0, 2]);
  assert.deepEqual(match.lastMatch, { side: 1, opponent: 2, sets: [0, 2] });
  assert.equal(match.returns, 6);
  advanceMatch(match, CENTER, 1.9, FIXED_RANDOM);
  assert.equal(match.over, false);
  advanceMatch(match, CENTER, .11, FIXED_RANDOM);
  assert.equal(match.over, true);
  const frozen = structuredClone(match);
  advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  assert.deepEqual(match, frozen);
});

test('serves launch in opposite directions and the first return starts a wide-racket opportunity', () => {
  const match = createMatch();
  for (let i = 0; i < 58; i++) advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  assert.ok(match.ball.vy > 0);
  while (match.returns === 0 && match.ball.vy > 0) advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  assert.equal(match.returns, 1);
  assert.deepEqual(match.score.points, [0, 0]);
  assert.equal(match.bonus.kind, 'wide');
  while (match.bonus && match.ball.vy < 0) advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  assert.equal(playerWidth(match), 51);
  assert.equal(match.bonus, null);

  for (let i = 0; i < 4; i++) recordTennisPoint(match.score, 0);
  match.serveIn = TICK;
  advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  assert.ok(match.ball.vy < 0);
  assert.equal(match.ball.y, PLAYER_Y - 5);
});

test('all four targets activate on contact and temporary effects expire', () => {
  for (const kind of ['wide', 'small', 'slow', 'fast']) {
    const match = createMatch();
    match.bonus = { kind, x: CENTER, y: 128, remaining: 7 };
    approach(match, 128, CENTER, 126);
    advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
    assert.equal(match.effect, null, 'only the player shot can collect a target');
    approach(match, 128, CENTER, -126);
    assert.equal(advanceMatch(match, CENTER, TICK, FIXED_RANDOM), 'bonus');
    assert.equal(match.bonus, null);
    assert.equal(match.effect.kind, kind);
    assert.equal(playerWidth(match), kind === 'wide' ? 51 : RACKET_WIDTH);
    assert.equal(rivalWidth(match), kind === 'small' ? 23 : RACKET_WIDTH);
    const y = match.ball.y;
    advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
    const scale = { fast: 1.23, slow: .76 }[kind] ?? 1;
    assert.ok(Math.abs(y - match.ball.y - 126 * TICK * scale) < 1e-9);
    match.effect.remaining = .002;
    advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
    assert.equal(match.effect, null);
  }
});

test('rails reflect the shot and the enlarged racket remains inside the court', () => {
  const match = createMatch();
  match.serveIn = 0;
  match.ball = { x: COURT_LEFT + BALL_RADIUS + .1, y: 100, vx: -90, vy: 90 };
  assert.equal(advanceMatch(match, CENTER, TICK, FIXED_RANDOM), 'rail');
  assert.ok(match.ball.vx > 0);
  match.effect = { kind: 'wide', remaining: 6 };
  for (let i = 0; i < 30; i++) advanceMatch(match, 400, TICK, FIXED_RANDOM);
  assert.equal(match.playerX, COURT_RIGHT - 51 / 2);
});

test('winning a match preserves returns, swaps the opening service and accelerates the next opponent', () => {
  const match = createMatch();
  match.returns = 9;
  for (let i = 0; i < 32; i++) {
    approach(match, OPPONENT_Y, COURT_LEFT + BALL_RADIUS, -126);
    advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  }
  assert.equal(match.matchesWon, 1);
  assert.equal(match.score.winner, 0);
  assert.deepEqual(match.score.sets, [2, 0]);
  assert.deepEqual(match.lastMatch, { side: 0, opponent: 1, sets: [2, 0] });
  while (match.serveIn > 0) advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  assert.equal(match.returns, 9);
  assert.equal(match.ball.vy, -opponentFor(1).serve);
  assert.deepEqual(match.score.sets, [0, 0]);
  assert.deepEqual(match.lastMatch, { side: 0, opponent: 1, sets: [2, 0] });
  assert.equal(createMatch().lastMatch, null);
  assert.notEqual(opponentFor(0).color, opponentFor(6).color);
  assert.equal(opponentFor(30), opponentFor(6));
});

test('a chosen rival serves at its own difficulty and faster rivals advance in order', () => {
  for (let level = 0; level < OPPONENT_COUNT; level++) {
    const match = createMatch(level);
    assert.equal(opponentLevel(match), level);
    match.serveIn = TICK;
    advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
    assert.equal(match.ball.vy, opponentFor(level).serve);
    if (level === 0) continue;
    const usual = opponentFor(level - 1);
    const stronger = opponentFor(level);
    assert.ok(stronger.serve > usual.serve && stronger.limit > usual.limit);
    assert.ok(stronger.speed > usual.speed && stronger.reaction < usual.reaction);
  }
  assert.equal(opponentLevel(createMatch(100)), OPPONENT_COUNT - 1);
});

test('the game, set and match intermissions hold the score before play resumes', () => {
  const match = createMatch(3);
  for (const [rallies, score, gap] of [[4, 'game', 1.35], [12, 'set', 1.75], [16, 'match', 2]]) {
    for (let i = 0; i < rallies; i++) {
      approach(match, OPPONENT_Y, COURT_LEFT + BALL_RADIUS, -126);
      advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
    }
    assert.equal(match.notice.result, score);
    assert.equal(match.serveIn, gap);
    advanceMatch(match, CENTER, gap - .01, FIXED_RANDOM);
    assert.equal(match.ball.vy, 0);
    assert.equal(match.notice.result, score);
    if (score !== 'match') {
      advanceMatch(match, CENTER, .02, FIXED_RANDOM);
      assert.notEqual(match.ball.vy, 0);
      assert.equal(match.notice, null);
    }
  }
  assert.deepEqual(match.lastMatch, { side: 0, opponent: 4, sets: [2, 0] });
  assert.equal(opponentLevel(match), 3);
  assert.equal(advanceMatch(match, CENTER, .02, FIXED_RANDOM), 'nextMatch');
  assert.equal(opponentLevel(match), 4);
});

function aimReturn(match) {
  const { ball } = match;
  if (ball.vy <= 0) return COURT_LEFT;
  const landing = reflectedX(ball.x + ball.vx * (PLAYER_Y - ball.y) / ball.vy);
  const width = playerWidth(match);
  let bestAim = landing;
  let greatestSeparation = -1;
  for (const deflection of [-.95, -.7, -.4, 0, .4, .7, .95]) {
    const aim = clampRacket(landing - deflection * width / 2, width);
    const shot = reflectedX(landing + (landing - aim) / (width / 2) * .94 * (PLAYER_Y - OPPONENT_Y));
    const separation = Math.abs(shot - match.opponentX);
    if (separation > greatestSeparation) {
      greatestSeparation = separation;
      bestAim = aim;
    }
  }
  return bestAim;
}

test('the first opponent and the highest difficulty can both be beaten through normal rallies', () => {
  for (const level of [0, 6]) {
    const match = { ...createMatch(), matchesWon: level };
    let seed = 487;
    const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 120 * 220 && !match.over && match.matchesWon === level; i++) {
      advanceMatch(match, aimReturn(match), TICK, random);
    }
    assert.equal(match.matchesWon, level + 1, JSON.stringify(match.score));
    assert.ok(match.returns > 16);
  }
});
