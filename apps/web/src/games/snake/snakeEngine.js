import {
  SNAKE_SPEEDS, BONUS_DELAY_MS, BONUS_LIFETIME_MS, TRIPLE_BONUS_CHANCE, QUADRUPLE_BONUS_CHANCE,
} from './snakeSettings.js';

const vectors = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const opposite = { left: 'right', right: 'left', up: 'down', down: 'up' };
const same = (a, b) => a.x === b.x && a.y === b.y;

export const SNAKE_FIELD = { left: 1, right: 17, top: 3, bottom: 17 };
const FRUITS = ['apple', 'pear', 'strawberry', 'orange'];
const randomInRange = ([min, max], random) => min + Math.floor(random * (max - min + 1));

function coinMultiplier(roll) {
  if (roll < QUADRUPLE_BONUS_CHANCE) return 4;
  return roll < QUADRUPLE_BONUS_CHANCE + TRIPLE_BONUS_CHANCE ? 3 : 2;
}

function fruitAt(cell, random) {
  if (!cell) return null;
  return { x: cell.x, y: cell.y, kind: FRUITS[Math.floor(random * FRUITS.length)] };
}

function emptyCell(snake, random, occupied = null) {
  const { left, right, top, bottom } = SNAKE_FIELD;
  const empty = [];
  for (let x = left; x <= right; x += 1) {
    for (let y = top; y <= bottom; y += 1) {
      const cell = { x, y };
      if ((!occupied || !same(cell, occupied)) && !snake.some((part) => same(part, cell))) empty.push(cell);
    }
  }
  return empty[Math.floor(random * empty.length)] ?? null;
}

export function createSnake() {
  const snake = [{ x: 9, y: 10 }];
  return {
    snake, food: fruitAt(emptyCell(snake, Math.random()), Math.random()), score: 0, direction: null, nextDirection: null, over: false,
    elapsedMs: 0, bonus: null, boost: null, nextBonusAt: randomInRange(BONUS_DELAY_MS, Math.random()),
  };
}

export function turnSnake(game, direction) {
  if (game.over || !vectors[direction] || direction === game.direction || game.nextDirection || opposite[game.direction] === direction) return game;
  return { ...game, nextDirection: direction };
}

export function sampleSnakeRandom() {
  return {
    food: Math.random(), fruit: Math.random(), bonus: Math.random(), lifetime: Math.random(), multiplier: Math.random(),
  };
}

export function stepSnake(game, tickMs = SNAKE_SPEEDS.normal, random = sampleSnakeRandom()) {
  const direction = game.nextDirection ?? game.direction;
  if (game.over || !direction) return game;
  const [dx, dy] = vectors[direction];
  const { left, right, top, bottom } = SNAKE_FIELD;
  const nextX = game.snake[0].x + dx;
  const nextY = game.snake[0].y + dy;
  const head = {
    x: nextX < left ? right : nextX > right ? left : nextX,
    y: nextY < top ? bottom : nextY > bottom ? top : nextY,
  };
  const elapsedMs = game.elapsedMs + tickMs;
  let { bonus, boost, nextBonusAt } = game;
  if (boost && elapsedMs >= boost.expiresAt) boost = null;
  if (bonus && elapsedMs >= bonus.expiresAt) {
    nextBonusAt = bonus.expiresAt + randomInRange(BONUS_DELAY_MS, random.bonus);
    bonus = null;
  }

  const multiplier = boost?.multiplier ?? 1;
  const eating = game.food && same(head, game.food);
  const body = eating && !boost ? game.snake : game.snake.slice(0, -1);
  if (body.some((part) => same(part, head))) {
    return { ...game, over: true };
  }

  const snake = [head, ...body];
  if (bonus && same(head, bonus)) {
    const { durationMs, expiresAt, multiplier } = bonus;
    boost = { durationMs, expiresAt, multiplier };
    nextBonusAt = expiresAt + randomInRange(BONUS_DELAY_MS, random.bonus);
    bonus = null;
  }

  let food = eating ? fruitAt(emptyCell(snake, random.food, bonus), random.fruit) : game.food;
  if (!food && bonus) {
    // The last free cell is reserved for fruit when the board is nearly full.
    food = fruitAt(bonus, random.fruit);
    bonus = null;
    nextBonusAt = elapsedMs + randomInRange(BONUS_DELAY_MS, random.bonus);
  }
  if (!bonus && food && elapsedMs >= nextBonusAt) {
    const cell = emptyCell(snake, random.bonus, food);
    if (cell) {
      const durationMs = randomInRange(BONUS_LIFETIME_MS, random.lifetime);
      bonus = {
        ...cell, durationMs, expiresAt: elapsedMs + durationMs,
        multiplier: coinMultiplier(random.multiplier),
      };
    } else {
      nextBonusAt = elapsedMs + randomInRange(BONUS_DELAY_MS, random.bonus);
    }
  }

  return {
    snake, food, direction, nextDirection: null, score: game.score + (eating ? multiplier : 0), over: !food,
    elapsedMs, bonus, boost, nextBonusAt,
  };
}

export function swipeDirection(dx, dy) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return null;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
}
