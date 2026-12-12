import test from 'node:test';
import assert from 'node:assert/strict';
import { createSnake, SNAKE_FIELD, stepSnake, turnSnake, swipeDirection } from './snakeEngine.js';
import { BONUS_LIFETIME_MS, BONUS_SPAWN_CHANCE, SNAKE_SPEEDS } from './snakeSettings.js';

const random = { food: 0, fruit: 0, bonusSpawn: 0, bonusCell: 0, lifetime: 0, multiplier: 0.5 };

test('the snake waits for input and moves in the requested direction', () => {
  const initial = createSnake();
  assert.equal(stepSnake(initial), initial);
  assert.deepEqual(stepSnake(turnSnake(initial, 'up')).snake[0], { x: 9, y: 9 });
});

test('rapid inputs cannot reverse into the snake within one tick', () => {
  const moving = { ...createSnake(), direction: 'right' };
  assert.equal(turnSnake(moving, 'left'), moving);
  const queued = turnSnake(moving, 'up');
  assert.equal(turnSnake(queued, 'left'), queued);
  assert.equal(stepSnake(queued).direction, 'up');
});

test('food grows the snake and respawns outside its body', () => {
  const initial = { ...createSnake(), food: { x: 10, y: 10 }, direction: 'right' };
  const next = stepSnake(initial);
  assert.equal(next.snake.length, 2);
  assert.equal(next.score, 1);
  assert.ok(!next.snake.some((part) => part.x === next.food.x && part.y === next.food.y));
});

test('fruit selection varies independently of its position and uses the same scoring rules', () => {
  const initial = {
    ...createSnake(), food: { x: 10, y: 10, kind: 'pear' }, direction: 'right',
  };
  const selection = [0, 0.25, 0.5, 0.75].map((fruit) =>
    stepSnake(initial, SNAKE_SPEEDS.normal, { ...random, fruit }));
  assert.deepEqual(selection.map(({ food }) => food.kind), ['apple', 'pear', 'strawberry', 'orange']);
  for (const { food, score, snake } of selection) {
    assert.deepEqual({ x: food.x, y: food.y }, { x: 1, y: 3 });
    assert.equal(score, 1);
    assert.equal(snake.length, 2);
  }
});

test('the snake wraps through field edges and only its body ends the game', () => {
  assert.deepEqual(stepSnake({ ...createSnake(), snake: [{ x: 17, y: 10 }], direction: 'right' }).snake[0], { x: 1, y: 10 });
  assert.deepEqual(stepSnake({ ...createSnake(), snake: [{ x: 9, y: 3 }], direction: 'up' }).snake[0], { x: 9, y: 17 });
  assert.equal(stepSnake({ ...createSnake(), snake: [{ x: 9, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 11 }], direction: 'right' }).over, true);
});

test('moving into the departing tail is allowed', () => {
  const game = { ...createSnake(), food: { x: 1, y: 3 }, snake: [{ x: 9, y: 10 }, { x: 9, y: 11 }, { x: 10, y: 11 }, { x: 10, y: 10 }], direction: 'right' };
  assert.equal(stepSnake(game).over, false);
});

test('moving without eating fruit never spawns a coin', () => {
  let game = { ...createSnake(), food: { x: 1, y: 3 }, direction: 'right' };
  for (let tick = 0; tick < 500; tick += 1) {
    game = stepSnake(game, SNAKE_SPEEDS.normal, random);
    assert.equal(game.bonus, null);
  }
  assert.equal(game.score, 0);
});

test('fruit can spawn a coin in a free cell for 10–20 seconds', () => {
  const game = {
    ...createSnake(), food: { x: 10, y: 10 }, direction: 'right',
  };
  const [minimum, maximum] = BONUS_LIFETIME_MS;
  const tickMs = SNAKE_SPEEDS.normal;
  const spawn = stepSnake(game, tickMs, { ...random, bonusSpawn: BONUS_SPAWN_CHANCE - 0.001 });
  const longest = stepSnake(game, tickMs, { ...random, lifetime: 0.99999 });
  const noCoin = stepSnake(game, tickMs, { ...random, bonusSpawn: BONUS_SPAWN_CHANCE });
  assert.deepEqual(spawn.bonus, { x: 1, y: 4, durationMs: minimum, expiresAt: tickMs + minimum, multiplier: 2 });
  assert.equal(longest.bonus.durationMs, maximum);
  assert.equal(noCoin.bonus, null);
});

test('a coin on the field blocks another coin and expiration alone does not spawn one', () => {
  const bonus = { x: 1, y: 4, durationMs: 10000, expiresAt: 10000, multiplier: 2 };
  const tickMs = SNAKE_SPEEDS.normal;
  const game = { ...createSnake(), food: { x: 10, y: 10 }, direction: 'right', bonus };
  const whileOnField = stepSnake(game, tickMs, random);
  assert.equal(whileOnField.bonus, bonus);
  const beforeExpiry = { ...whileOnField, elapsedMs: bonus.expiresAt - tickMs };
  const expired = stepSnake(beforeExpiry, tickMs, random);
  assert.equal(expired.bonus, null);
  assert.equal(expired.boost, null);
  const afterExpiry = stepSnake({ ...expired, food: { x: 12, y: 10 } }, tickMs, random);
  assert.ok(afterExpiry.bonus);
});

test('picking up the double coin preserves its deadline regardless of how late it is collected', () => {
  const game = {
    ...createSnake(), direction: 'right', score: 3, food: { x: 11, y: 10 },
    bonus: { x: 10, y: 10, durationMs: 15000, expiresAt: 16000, multiplier: 2 },
  };
  const step = (round) => stepSnake(round, SNAKE_SPEEDS.normal, random);
  const collected = step(game);
  assert.equal(collected.bonus, null);
  assert.equal(collected.score, 3);
  assert.equal(collected.snake.length, 2);
  assert.deepEqual(collected.boost, { durationMs: 15000, expiresAt: 16000, multiplier: 2 });
  const latePickup = step({ ...game, elapsedMs: game.bonus.expiresAt - 1130 });
  assert.equal(latePickup.boost.expiresAt - latePickup.elapsedMs, 1000);
  const missedPickup = step({ ...game, elapsedMs: game.bonus.expiresAt - SNAKE_SPEEDS.normal });
  assert.equal(missedPickup.bonus, null);
  assert.equal(missedPickup.boost, null);
  const doubled = step(collected);
  assert.equal(doubled.score, 5);
  assert.equal(doubled.snake.length, 3);
  assert.equal(doubled.bonus, null);
  const expired = step({
    ...doubled, food: { x: 12, y: 10 }, elapsedMs: doubled.boost.expiresAt - SNAKE_SPEEDS.normal,
  });
  assert.equal(expired.boost, null);
  assert.equal(expired.score, 6);
  assert.equal(expired.snake.length, 4);
  assert.ok(expired.bonus);
});

test('the rare triple coin awards three points per fruit until the original deadline', () => {
  const game = {
    ...createSnake(), food: { x: 10, y: 10, kind: 'strawberry' }, direction: 'right',
  };
  const rare = stepSnake(game, SNAKE_SPEEDS.fast, { ...random, multiplier: 0.10999 });
  const common = stepSnake(game, SNAKE_SPEEDS.fast, { ...random, multiplier: 0.11 });
  assert.equal(rare.bonus.multiplier, 3);
  assert.equal(common.bonus.multiplier, 2);
  const late = { ...rare, score: 0, snake: [{ x: 9, y: 10 }], food: { x: 11, y: 10 }, elapsedMs: rare.bonus.expiresAt - 1000,
    bonus: { ...rare.bonus, x: 10, y: 10 } };
  const collected = stepSnake(late, SNAKE_SPEEDS.fast, random);
  assert.deepEqual(collected.boost, {
    multiplier: 3, expiresAt: rare.bonus.expiresAt, durationMs: rare.bonus.durationMs,
  });
  const boosted = stepSnake(collected, SNAKE_SPEEDS.fast, random);
  assert.equal(boosted.score, 3);
  assert.equal(boosted.snake.length, 3);
  assert.equal(boosted.bonus, null);
});

test('the ×4 coin uses the rarest roll and fruit still grows the snake', () => {
  const game = {
    ...createSnake(), food: { x: 10, y: 10, kind: 'pear' }, direction: 'right',
  };
  const rarest = stepSnake(game, SNAKE_SPEEDS.fast, { ...random, multiplier: 0.00999 });
  const triple = stepSnake(game, SNAKE_SPEEDS.fast, { ...random, multiplier: 0.01 });
  assert.equal(rarest.bonus.multiplier, 4);
  assert.equal(triple.bonus.multiplier, 3);

  const onPath = { ...rarest, score: 0, snake: [{ x: 9, y: 10 }], food: { x: 11, y: 10 }, elapsedMs: rarest.bonus.expiresAt - 240,
    bonus: { ...rarest.bonus, x: 10, y: 10 } };
  const step = (round) => stepSnake(round, SNAKE_SPEEDS.fast, random);
  const collected = step(onPath);
  assert.deepEqual(collected.boost, {
    multiplier: 4, expiresAt: rarest.bonus.expiresAt, durationMs: rarest.bonus.durationMs,
  });
  const boosted = step(collected);
  assert.equal(boosted.score, 4);
  assert.equal(boosted.snake.length, 3);
  assert.equal(boosted.bonus, null);
  const expired = step({ ...boosted, food: { x: 12, y: 10, kind: 'orange' } });
  assert.equal(expired.boost, null);
  assert.equal(expired.score, 5);
  assert.equal(expired.snake.length, 4);
});

test('fruit takes the last free cell from the coin before the board is filled', () => {
  const head = { x: 9, y: 10 };
  const food = { x: 10, y: 10 };
  const bonus = { x: 11, y: 10, expiresAt: 15000, durationMs: 10000, multiplier: 2 };
  const snake = [head];
  const { left, top, right, bottom } = SNAKE_FIELD;
  for (let x = left; x <= right; x += 1) {
    for (let y = top; y <= bottom; y += 1) {
      if (y !== 10 || x < 9 || x > 11) snake.push({ x, y });
    }
  }
  const next = stepSnake({ ...createSnake(), snake, food, bonus, direction: 'right' }, SNAKE_SPEEDS.normal, random);
  assert.equal(next.over, false);
  assert.equal(next.bonus, null);
  assert.deepEqual(next.food, { x: 11, y: 10, kind: 'apple' });
  assert.equal(stepSnake(next).over, true);
});

test('swipes ignore jitter and use the dominant axis', () => {
  assert.equal(swipeDirection(3, -9), null);
  assert.equal(swipeDirection(40, 5), 'right');
  assert.equal(swipeDirection(-40, 5), 'left');
  assert.equal(swipeDirection(5, -40), 'up');
  assert.equal(swipeDirection(5, 40), 'down');
});
