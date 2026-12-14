import { createTennisScore, recordTennisPoint, servingSide } from './emberCourtScore.js';

export const WIDTH = 256;
export const HEIGHT = 216;
export const COURT_LEFT = 30;
export const COURT_RIGHT = 226;
export const OPPONENT_Y = 35;
export const PLAYER_Y = 181;
export const NET_Y = 108;
export const BALL_RADIUS = 2.8;
export const BONUS_RADIUS = 9;
export const RACKET_WIDTH = 34;

const CENTER = WIDTH / 2;
const SERVE_DELAY = .48;
const NEXT_MATCH_DELAY = 2.4;
const PLAYER_SPEED = 360;
const MIN_BALL_X = COURT_LEFT + BALL_RADIUS;
const MAX_BALL_X = COURT_RIGHT - BALL_RADIUS;
const BONUS_Y = 128;
const BONUS_LIFETIME = 7;
const BONUS_KINDS = ['wide', 'slow', 'small', 'fast'];
const OPPONENTS = [
  { color: '#ff777e', serve: 126, limit: 166, speed: 34, reaction: .34, error: 29 },
  { color: '#ffa861', serve: 143, limit: 186, speed: 46, reaction: .30, error: 26 },
  { color: '#f1d272', serve: 158, limit: 207, speed: 56, reaction: .27, error: 23 },
  { color: '#71d797', serve: 176, limit: 233, speed: 67, reaction: .23, error: 20 },
  { color: '#6ed7f1', serve: 195, limit: 260, speed: 79, reaction: .20, error: 17 },
  { color: '#829bff', serve: 214, limit: 288, speed: 89, reaction: .17, error: 15 },
  { color: '#c58bff', serve: 230, limit: 315, speed: 97, reaction: .15, error: 13 },
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const opponentFor = (wins) => OPPONENTS[Math.min(wins, OPPONENTS.length - 1)];
export const playerWidth = ({ effect }) => effect?.kind === 'wide' ? 51 : RACKET_WIDTH;
export const rivalWidth = ({ effect }) => effect?.kind === 'small' ? 23 : RACKET_WIDTH;
export const clampRacket = (x, width = RACKET_WIDTH) => clamp(x, COURT_LEFT + width / 2, COURT_RIGHT - width / 2);

export function createMatch() {
  return {
    playerX: CENTER, opponentX: CENTER,
    ball: { x: CENTER, y: OPPONENT_Y + 5, vx: 0, vy: 0 },
    score: createTennisScore(),
    returns: 0, matchesWon: 0,
    lastMatch: null,
    opponentWait: 0, aimOffset: 0,
    bonus: null, bonusesOffered: 0, effect: null,
    serveIn: SERVE_DELAY, hit: null, notice: null, over: false,
  };
}

function moveRacket(x, target, speed, dt, width) {
  const delta = clampRacket(target, width) - x;
  return clampRacket(x + clamp(delta, -speed * dt, speed * dt), width);
}

export function reflectedX(x) {
  const span = MAX_BALL_X - MIN_BALL_X;
  const phase = ((x - MIN_BALL_X) % (2 * span) + 2 * span) % (2 * span);
  return MIN_BALL_X + Math.min(phase, 2 * span - phase);
}

function ballSpeedScale(effect) {
  if (effect?.kind === 'fast') return 1.23;
  return effect?.kind === 'slow' ? .76 : 1;
}

function offerBonus(match, randomness) {
  if (match.bonus || match.effect || (match.returns !== 1 && match.returns % 3 !== 0)) return;
  const { x, vx, vy } = match.ball;
  const landing = reflectedX(x + vx * (BONUS_Y - PLAYER_Y) / vy);
  const kind = BONUS_KINDS[match.bonusesOffered % BONUS_KINDS.length];
  const position = clamp(landing + (randomness() - .5) * 32, MIN_BALL_X + BONUS_RADIUS, MAX_BALL_X - BONUS_RADIUS);
  match.bonus = { x: position, y: BONUS_Y, kind, remaining: BONUS_LIFETIME };
  match.bonusesOffered += 1;
}

function collectBonus(match, x, y) {
  const { ball, bonus } = match;
  if (!bonus || ball.vy >= 0) return false;
  const dx = x - ball.x;
  const dy = y - ball.y;
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return false;
  const contact = clamp(((bonus.x - ball.x) * dx + (bonus.y - ball.y) * dy) / lengthSquared, 0, 1);
  if (Math.hypot(ball.x + dx * contact - bonus.x, ball.y + dy * contact - bonus.y) > BONUS_RADIUS + BALL_RADIUS) return false;

  match.effect = { kind: bonus.kind, remaining: 6 };
  match.bonus = null;
  return true;
}

function startServe(match, rules, randomness) {
  const serving = servingSide(match.score);
  const player = serving === 0;
  const opening = match.returns === 0 && match.score.points[0] === 0 && match.score.points[1] === 0
    && match.score.games[0] === 0 && match.score.games[1] === 0 && match.matchesWon === 0;
  match.ball.x = player ? match.playerX : match.opponentX;
  match.ball.y = player ? PLAYER_Y - 5 : OPPONENT_Y + 5;
  const angle = (randomness() - .5) * (opening ? 15 : 56);
  const aim = (CENTER - match.ball.x) * (player ? .10 : .28);
  match.ball.vx = angle + aim;
  match.ball.vy = player ? -rules.serve : rules.serve;
  match.opponentWait = player ? rules.reaction : 0;
  match.aimOffset = player ? (randomness() * 2 - 1) * rules.error : 0;
  match.notice = null;
}

function finishRally(match, side) {
  const result = recordTennisPoint(match.score, side);
  const completedSet = result === 'set' || result === 'match';
  match.ball.vx = 0;
  match.ball.vy = 0;
  match.bonus = null;
  if (completedSet) match.effect = null;
  match.notice = { result, side };
  match.serveIn = completedSet ? 1.65 : result === 'game' ? .85 : SERVE_DELAY;
  if (result !== 'match') return side === 0 ? result : 'opponentPoint';

  match.lastMatch = { side, opponent: match.matchesWon + 1, sets: match.score.sets.slice() };
  if (side === 1) {
    match.over = true;
    return 'loss';
  }
  match.matchesWon += 1;
  match.serveIn = NEXT_MATCH_DELAY;
  return 'match';
}

export function advanceMatch(match, targetX, dt, randomness = Math.random) {
  if (match.over) return null;
  if (match.effect && (match.effect.remaining -= dt) <= 0) match.effect = null;
  if (match.bonus && (match.bonus.remaining -= dt) <= 0) match.bonus = null;
  if (match.hit && (match.hit.age += dt) >= .26) match.hit = null;

  const awaitingNextMatch = match.score.winner === 0;
  const rules = opponentFor(awaitingNextMatch ? match.matchesWon - 1 : match.matchesWon);
  const width = playerWidth(match);
  const opponentWidth = rivalWidth(match);
  match.playerX = moveRacket(match.playerX, targetX, PLAYER_SPEED, dt, width);

  const ball = match.ball;
  let target = CENTER;
  if (ball.vy < 0) {
    match.opponentWait = Math.max(0, match.opponentWait - dt);
    const landing = reflectedX(ball.x + ball.vx * (OPPONENT_Y - ball.y) / ball.vy);
    target = match.opponentWait > 0 ? match.opponentX : landing + match.aimOffset;
  }
  match.opponentX = moveRacket(match.opponentX, target, rules.speed, dt, opponentWidth);

  if (match.serveIn > 0) {
    match.serveIn = Math.max(0, match.serveIn - dt);
    if (awaitingNextMatch) {
      if (match.serveIn > 0) return null;
      match.score = createTennisScore((1 + match.matchesWon) % 2);
      match.serveIn = SERVE_DELAY;
      match.notice = null;
      return 'nextMatch';
    }

    const player = servingSide(match.score) === 0;
    ball.x = player ? match.playerX : match.opponentX;
    ball.y = player ? PLAYER_Y - 5 : OPPONENT_Y + 5;
    if (match.serveIn > 0) return null;
    startServe(match, rules, randomness);
    return 'serve';
  }

  const distanceTime = dt * ballSpeedScale(match.effect);
  const playerReceives = ball.vy > 0;
  const line = playerReceives ? PLAYER_Y : OPPONENT_Y;
  const crossingTime = (line - ball.y) / ball.vy;
  if (crossingTime >= 0 && crossingTime <= distanceTime) {
    const impactX = reflectedX(ball.x + ball.vx * crossingTime);
    const racketX = playerReceives ? match.playerX : match.opponentX;
    const radius = (playerReceives ? width : opponentWidth) / 2;
    const offset = impactX - racketX;
    ball.x = impactX;
    ball.y = line;
    if (Math.abs(offset) > radius + BALL_RADIUS) return finishRally(match, playerReceives ? 1 : 0);

    if (playerReceives) {
      match.returns += 1;
      match.opponentWait = rules.reaction;
      match.aimOffset = (randomness() * 2 - 1) * rules.error;
    }
    match.hit = { x: impactX, y: line, age: 0, player: playerReceives };
    const speed = Math.min(rules.limit, Math.abs(ball.vy) + 8);
    const angle = playerReceives ? offset / radius : (randomness() - .5) * 1.6;
    ball.vx = clamp(angle, -1, 1) * speed * .94;
    ball.vy = playerReceives ? -speed : speed;
    if (playerReceives) offerBonus(match, randomness);
    return playerReceives ? 'return' : 'hit';
  }

  const nextX = ball.x + ball.vx * distanceTime;
  const nextY = ball.y + ball.vy * distanceTime;
  const foldedX = reflectedX(nextX);
  const collected = collectBonus(match, foldedX, nextY);
  const bounced = nextX < MIN_BALL_X || nextX > MAX_BALL_X;
  ball.x = foldedX;
  ball.y = nextY;
  if (bounced) ball.vx = -ball.vx;
  if (collected) return 'bonus';
  return bounced ? 'rail' : null;
}
