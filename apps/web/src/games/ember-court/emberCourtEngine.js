export const WIDTH = 256;
export const HEIGHT = 216;
export const COURT_LEFT = 37;
export const COURT_RIGHT = 219;
export const OPPONENT_Y = 39;
export const PLAYER_Y = 178;
export const BALL_RADIUS = 2;
export const RACKET_WIDTH = 32;
export const MAX_LIVES = 3;

const CENTER = WIDTH / 2;
const SERVE_DELAY = 0.65;
const MAX_SPEED = 160;
const INITIAL_SPEED = 82;
const PLAYER_SPEED = 250;
const MIN_BALL_X = COURT_LEFT + BALL_RADIUS;
const MAX_BALL_X = COURT_RIGHT - BALL_RADIUS;
const RACKET_RADIUS = RACKET_WIDTH / 2;

export const clampRacket = (x) => Math.max(COURT_LEFT + RACKET_RADIUS, Math.min(COURT_RIGHT - RACKET_RADIUS, x));

export function createMatch() {
  return {
    playerX: CENTER,
    opponentX: CENTER,
    ball: { x: CENTER, y: OPPONENT_Y + 4, vx: 0, vy: 0 },
    points: 0,
    returns: 0,
    lives: MAX_LIVES,
    serveIn: SERVE_DELAY,
    hit: null,
    over: false,
  };
}

function moveRacket(x, target, speed, dt) {
  const delta = clampRacket(target) - x;
  return x + Math.sign(delta) * Math.min(Math.abs(delta), speed * dt);
}

function reflectedX(x) {
  const span = MAX_BALL_X - MIN_BALL_X;
  const phase = ((x - MIN_BALL_X) % (2 * span) + 2 * span) % (2 * span);
  return MIN_BALL_X + Math.min(phase, 2 * span - phase);
}

function serve(match, randomness) {
  const opening = match.lives === MAX_LIVES && match.points === 0;
  const angle = (randomness() - 0.5) * (opening ? 14 : 52);
  match.ball = {
    x: match.opponentX,
    y: OPPONENT_Y + 4,
    vx: angle,
    vy: Math.min(MAX_SPEED, INITIAL_SPEED + match.returns * 1.4),
  };
}

function finishRally(match, playerWon) {
  if (playerWon) match.points += 3;
  else match.lives -= 1;
  match.over = match.lives === 0;
  match.serveIn = SERVE_DELAY;
  match.ball.vx = 0;
  match.ball.vy = 0;
}

export function advanceMatch(match, targetX, dt, randomness = Math.random) {
  if (match.over) return;
  match.playerX = moveRacket(match.playerX, targetX, PLAYER_SPEED, dt);
  if (match.hit) {
    match.hit.age += dt;
    if (match.hit.age >= 0.22) match.hit = null;
  }

  const ball = match.ball;
  const opponentTarget = ball.vy < 0
    ? reflectedX(ball.x + ball.vx * (OPPONENT_Y - ball.y) / ball.vy)
    : CENTER;
  const opponentSpeed = Math.min(126, 66 + match.returns * 1.3);
  match.opponentX = moveRacket(match.opponentX, opponentTarget, opponentSpeed, dt);

  if (match.serveIn > 0) {
    ball.x = match.opponentX;
    ball.y = OPPONENT_Y + 4;
    match.serveIn = Math.max(0, match.serveIn - dt);
    if (match.serveIn === 0) serve(match, randomness);
    return;
  }

  const goingToPlayer = ball.vy > 0;
  const racketLine = goingToPlayer ? PLAYER_Y : OPPONENT_Y;
  const crossingTime = (racketLine - ball.y) / ball.vy;
  if (crossingTime >= 0 && crossingTime <= dt) {
    const impactX = reflectedX(ball.x + ball.vx * crossingTime);
    const racketX = goingToPlayer ? match.playerX : match.opponentX;
    const offset = impactX - racketX;
    ball.x = impactX;
    ball.y = racketLine;
    if (Math.abs(offset) > RACKET_RADIUS + BALL_RADIUS) {
      finishRally(match, !goingToPlayer);
      return;
    }
    if (goingToPlayer) {
      match.points += 1;
      match.returns += 1;
    }
    match.hit = { x: impactX, y: racketLine, age: 0 };
    const angle = offset / RACKET_RADIUS;
    const deflection = goingToPlayer ? angle : (randomness() - 0.5) * 1.55;
    ball.vx = Math.min(1, Math.max(-1, deflection)) * (64 + Math.min(43, match.returns * 1.8));
    ball.vy = Math.sign(-ball.vy) * Math.min(MAX_SPEED, Math.abs(ball.vy) + 6);
    return;
  }

  const nextX = ball.x + ball.vx * dt;
  ball.x = reflectedX(nextX);
  if (nextX < MIN_BALL_X || nextX > MAX_BALL_X) ball.vx = -ball.vx;
  ball.y += ball.vy * dt;
}
