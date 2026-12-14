import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceMatch, BALL_RADIUS, clampRacket, confirmCourtScore, continueCourtMatch, COURT_LEFT, COURT_RIGHT, createMatch,
  opponentFor, opponentLevel, OPPONENT_COUNT, OPPONENT_Y, playerWidth, PLAYER_Y, RACKET_WIDTH, reflectedX,
  rivalWidth, RIVAL_SERVE_DELAY, serveCourtBall, waitingForPlayerServe,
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
  confirmCourtScore(match);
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
  const match = createMatch(1);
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
  assert.equal(serveCourtBall(match, FIXED_RANDOM), false);
  assert.equal(advanceMatch(match, CENTER, .9, FIXED_RANDOM), null);
  assert.equal(match.ball.vy, 0);
  assert.equal(advanceMatch(match, CENTER, RIVAL_SERVE_DELAY - .89, FIXED_RANDOM), 'serve');
  assert.ok(match.ball.vy > 0);
  while (match.returns === 0 && match.ball.vy > 0) advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  assert.equal(match.returns, 1);
  assert.deepEqual(match.score.points, [0, 0]);
  assert.equal(match.bonus.kind, 'wide');
  while (match.bonus && match.ball.vy < 0) advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
  assert.equal(playerWidth(match), 51);
  assert.equal(match.bonus, null);

  for (let i = 0; i < 4; i++) recordTennisPoint(match.score, 0);
  match.ball.vy = 0;
  assert.equal(serveCourtBall(match, FIXED_RANDOM), true);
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

test('a win waits for a rematch or the next rival and both choices preserve returns', () => {
  const match = createMatch(5);
  const winMatch = () => {
    for (let i = 0; i < 32; i++) {
      approach(match, OPPONENT_Y, COURT_LEFT + BALL_RADIUS, -126);
      advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
    }
  };
  match.returns = 9;
  winMatch();
  advanceMatch(match, CENTER, 20, FIXED_RANDOM);
  assert.equal(match.score.winner, 0);
  assert.deepEqual(match.score.sets, [2, 0]);
  assert.deepEqual(match.lastMatch, { side: 0, opponent: 6, sets: [2, 0] });
  assert.equal(continueCourtMatch(match, false), true);
  assert.equal(opponentLevel(match), 5);
  assert.equal(match.returns, 9);
  assert.deepEqual(match.score.sets, [0, 0]);
  assert.equal(waitingForPlayerServe(match), true);
  assert.deepEqual(match.lastMatch, { side: 0, opponent: 6, sets: [2, 0] });
  winMatch();
  assert.equal(continueCourtMatch(match, true), true);
  assert.equal(opponentLevel(match), 6);
  assert.equal(match.returns, 9);
  assert.equal(advanceMatch(match, CENTER, RIVAL_SERVE_DELAY, FIXED_RANDOM), 'serve');
  assert.equal(match.ball.vy, opponentFor(6).serve);
  winMatch();
  assert.equal(continueCourtMatch(match, true), false);
  assert.equal(continueCourtMatch(match, false), true);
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

test('game and set scores wait for confirmation before preparing the next serve', () => {
  const match = createMatch(3);
  for (const [rallies, score] of [[4, 'game'], [12, 'set']]) {
    for (let i = 0; i < rallies; i++) {
      approach(match, OPPONENT_Y, COURT_LEFT + BALL_RADIUS, -126);
      advanceMatch(match, CENTER, TICK, FIXED_RANDOM);
    }
    assert.equal(match.notice.result, score);
    advanceMatch(match, CENTER, 30, FIXED_RANDOM);
    assert.equal(match.ball.vy, 0);
    assert.equal(match.notice.result, score);
    assert.equal(serveCourtBall(match, FIXED_RANDOM), false);
    assert.equal(confirmCourtScore(match), true);
    assert.equal(match.ball.vy, 0);
    assert.equal(match.notice, null);
  }
});

test('the receiving rival follows the player to either edge and can return edge serves at every level', () => {
  for (let level = 0; level < OPPONENT_COUNT; level++) {
    for (const edge of [COURT_LEFT, COURT_RIGHT]) {
      for (const serveAngle of [0, .5, .999]) {
        const match = createMatch(level);
        match.score.gameServer = 0;
        match.score.points = [1, 0];
        advanceMatch(match, edge, 20, FIXED_RANDOM);
        assert.equal(match.playerX, clampRacket(edge));
        assert.equal(match.opponentX, match.playerX);
        assert.equal(match.ball.x, match.playerX);
        assert.equal(match.ball.vy, 0);
        assert.equal(serveCourtBall(match, () => serveAngle), true);
        assert.equal(serveCourtBall(match, () => serveAngle), false);
        while (match.ball.vy < 0) advanceMatch(match, edge, TICK, FIXED_RANDOM);
        assert.ok(match.ball.vy > 0, `Rival ${level + 1}, starting edge ${edge}, serve angle ${serveAngle}`);
        assert.deepEqual(match.score.points, [1, 0]);
      }
    }
  }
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

test('the first and the two hardest rivals can be beaten through normal rallies', () => {
  for (const level of [0, 5, 6]) {
    const match = createMatch(level);
    let seed = 487;
    const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 120 * 400 && match.score.winner === null; i++) {
      confirmCourtScore(match);
      serveCourtBall(match, random);
      advanceMatch(match, aimReturn(match), TICK, random);
    }
    assert.equal(match.score.winner, 0, JSON.stringify(match.score));
    assert.ok(match.returns > 16);
  }
});
