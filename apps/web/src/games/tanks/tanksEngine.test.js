import assert from 'node:assert/strict';
import test from 'node:test';
import { createTanksGame, ENEMY_TYPES, SIMULATION_STEP, stepTanksGame, TANKS_SETTINGS } from './tanksEngine.js';
import { TANKS_STAGES } from './tanksStages.js';

const EMPTY_MAP = [
  'E..E..E',
  '.......',
  '.......',
  'P.....B',
  '.......',
];

function fixture(overrides = {}) {
  return createTanksGame({ map: EMPTY_MAP, random: () => 0.5, ...overrides });
}

function advance(game, seconds, input = {}) {
  for (let elapsed = 0; elapsed < seconds; elapsed += SIMULATION_STEP) stepTanksGame(game, input);
}

function shell(game, x, y, friendly = true) {
  game.shells.push({ x, y, dx: 1, dy: 0, friendly });
}

for (const [tile, drivable, shootThrough] of [
  ['#', false, false],
  ['F', true, true],
  ['W', false, true],
]) {
  test(`terrain ${tile} resolves movement, projectiles and persistence independently`, () => {
    const game = fixture({ map: [...EMPTY_MAP.slice(0, 3), `P${tile}....B`, '.......'] });
    advance(game, 0.6, { direction: 'right' });
    assert.equal(game.player.x >= 1.5, drivable);
    shell(game, 0.5, 3.5);
    advance(game, 0.17);
    assert.equal(game.shells.length, Number(shootThrough));
    assert.equal(game.tiles[3][1], tile);
  });
}

test('four centered shots remove a brick wall strip by strip, opening the route', () => {
  const game = fixture({ map: [...EMPTY_MAP.slice(0, 3), 'PK....B', '.......'] });
  advance(game, 0.6, { direction: 'right' });
  assert.ok(game.player.x < 1);
  for (const [index, expected] of [0xeeee, 0xcccc, 0x8888, 0].entries()) {
    shell(game, 0.5, 3.5);
    advance(game, 0.14);
    assert.equal(game.bricks[3][1], expected);
    assert.equal(game.terrainVersion, index + 1);
    assert.equal(game.tiles[3][1], expected ? 'K' : '.');
    assert.equal(game.shells.length, 0);
  }
  advance(game, 0.6, { direction: 'right' });
  assert.ok(game.player.x > 1.5);
});

test('offset fire leaves the out-of-line row intact while a tank can cross the opened gap', () => {
  const game = fixture({ map: [...EMPTY_MAP.slice(0, 3), 'PK....B', '.......'] });
  for (const expected of [0xeeef, 0xcccf, 0x888f, 0x000f]) {
    shell(game, 0.5, 3.75);
    advance(game, 0.14);
    assert.equal(game.bricks[3][1], expected);
  }
  shell(game, 0.5, 3.75);
  advance(game, 0.14);
  assert.ok(game.shells[0].x > 2);
  assert.equal(game.bricks[3][1], 0x000f);
  game.player.y = 3.75;
  advance(game, 0.6, { direction: 'right' });
  assert.ok(game.player.x > 1.5);
});

test('vertical shots remove the near row of four subcells', () => {
  const game = fixture({ map: ['E..E..E', '.......', '...K...', 'P.....B', '.......'] });
  game.shells.push({ x: 3.5, y: 3.5, dx: 0, dy: -1, friendly: true });
  advance(game, 0.14);
  assert.equal(game.bricks[2][3], 0x0fff);
});

test('an offset strip can hit two adjacent brick tiles at the same depth', () => {
  const game = fixture({ map: ['E..E..E', '.......', '...K...', 'P..K..B', '.......'] });
  shell(game, 2.5, 2.75);
  advance(game, 0.14);
  assert.equal(game.bricks[2][3], 0xeeef);
  assert.equal(game.bricks[3][3], 0xfffe);
});

for (const [type, armor, points, randomType] of [
  ['light', 1, 100, 0], ['fast', 1, 200, 0.4], ['medium', 3, 300, 0.6], ['heavy', 4, 400, 0.9],
]) {
  test(`${type} armour and points`, () => {
    const samples = [0.5, 0.5, 0.5, 0.5, randomType, 0.5];
    const game = fixture({ random: () => samples.shift() ?? randomType });
    game.nextSpawn = 0;
    stepTanksGame(game, {});
    const [enemy] = game.enemies;
    assert.equal(enemy.type, type);
    assert.equal(enemy.armor, armor);
    for (let remaining = armor - 1; remaining >= 0; remaining--) {
      enemy.next = { x: enemy.x, y: enemy.y, direction: 'down' };
      shell(game, enemy.x - 0.4, enemy.y);
      stepTanksGame(game, {});
      assert.equal(enemy.armor, remaining);
      assert.equal(game.score, remaining ? 0 : points);
      assert.equal(game.enemies.length, Number(remaining > 0));
      assert.equal(game.effects.some(({ type }) => type === 'blast'), remaining === 0);
    }
    const blast = game.effects.find(({ type }) => type === 'blast');
    const popup = game.effects.find(({ type }) => type === 'score');
    assert.equal(popup.points, points);
    assert.equal(popup.at, blast.at + blast.duration);
    assert.equal(popup.x, enemy.x);
    assert.equal(popup.y, enemy.y);
    advance(game, 0.5);
    assert.equal(game.effects.some(({ type }) => type === 'blast'), false);
    assert.ok(game.clock >= popup.at && game.effects.includes(popup));
    advance(game, 0.7);
    assert.equal(game.effects.includes(popup), false);
  });
}

test('regular enemy speeds sort from heavy to medium to light to fast, and the player matches light', () => {
  const { heavy, medium, light, fast } = ENEMY_TYPES;
  assert.ok(heavy.speed < medium.speed && medium.speed < light.speed && light.speed < fast.speed);
  assert.equal(TANKS_SETTINGS.playerSpeed, light.speed);
});

test('rare pink variants have two hits of armor and double points for their own type', () => {
  for (const [roll, points] of [[0, 200], [0.4, 400], [0.6, 600], [0.9, 800]]) {
    const rolls = [0.5, 0.5, 0.5, 0.5, roll, 0.03];
    const game = fixture({ random: () => rolls.shift() ?? 0.5 });
    game.nextSpawn = 0;
    stepTanksGame(game, {});
    const [tank] = game.enemies;
    assert.equal(tank.pink, true);
    assert.equal(tank.armor, 2);
    for (let shot = 0; shot < 2; shot++) {
      tank.next = { x: tank.x, y: tank.y, direction: 'down' };
      shell(game, tank.x - 0.4, tank.y);
      stepTanksGame(game, {});
      assert.equal(game.score, shot ? points : 0);
    }
    assert.equal(game.effects.find(({ type }) => type === 'score').points, points);
  }
});

test('pink variants move at 1.75 times the matching speed and fire twice as often', () => {
  const [standard, pink] = [false, true].map((variant) => {
    const game = fixture();
    const enemy = {
      x: 1.5, y: 1.5, type: 'medium', pink: variant, armor: 2, direction: 'right', cooldown: 0,
      next: { x: 2.5, y: 1.5, direction: 'right' },
    };
    game.enemies.push(enemy);
    stepTanksGame(game, {}, 0.05);
    return enemy;
  });
  assert.ok(Math.abs((pink.x - 1.5) / (standard.x - 1.5) - 1.75) < 0.00001);
  assert.equal(pink.cooldown * 2, standard.cooldown);
});

test('pink variants aim directly at the player through a clear lane and respect cover', () => {
  for (const [cover, direction] of [['.', 'left'], ['#', 'down']]) {
    const game = fixture({ map: [...EMPTY_MAP.slice(0, 3), `P.${cover}...B`, '.......'] });
    const enemy = {
      x: 3.5, y: 3.5, type: 'fast', pink: true, armor: 2, direction: 'down', cooldown: 0,
      next: { x: 3.5, y: 3.5, direction: 'down' },
    };
    game.enemies.push(enemy);
    stepTanksGame(game, {});
    assert.equal(enemy.direction, direction);
    assert.equal(game.shells.length, 1);
  }
});

test('spawns choose from the remaining free points and retry after all points are occupied', () => {
  const samples = [0, 0.5, 0.75, 0, 0.8, 0.5];
  const game = fixture({ random: () => samples.shift() ?? 0.5 });
  assert.equal(game.nextSpawn, 2.3);
  Object.assign(game.player, game.spawns[1]);
  game.nextSpawn = 0;
  stepTanksGame(game, {});
  assert.ok(game.nextSpawn > 3.3 && game.nextSpawn < 3.4);
  assert.equal(game.enemies[0].type, 'heavy');
  assert.equal(Math.floor(game.enemies[0].x), Math.floor(game.spawns[0].x));
  assert.equal(Math.floor(game.enemies[0].y), Math.floor(game.spawns[0].y));
  const occupiedTank = { ...game.enemies[0], ...game.spawns[2] };
  game.enemies.push(occupiedTank);
  game.nextSpawn = 0;
  stepTanksGame(game, {});
  assert.equal(game.enemies.length, 2);
  assert.ok(game.nextSpawn > 0);
  game.enemies.pop();
  game.nextSpawn = 0;
  stepTanksGame(game, {});
  assert.equal(game.enemies.length, 2);
  assert.equal(Math.floor(game.enemies[1].x), Math.floor(game.spawns[2].x));
  assert.equal(Math.floor(game.enemies[1].y), Math.floor(game.spawns[2].y));
});

test('capacity skips an attempt and fresh enemies keep spawning after repeated kills', () => {
  const game = fixture({ settings: { ...TANKS_SETTINGS, maxEnemies: 1 }, random: () => 0.2 });
  game.nextSpawn = 0;
  stepTanksGame(game, {});
  for (let kill = 0; kill < 20; kill++) {
    const [enemy] = game.enemies;
    game.nextSpawn = 0;
    stepTanksGame(game, {});
    assert.deepEqual(game.enemies, [enemy]);
    shell(game, enemy.x - 0.4, enemy.y);
    stepTanksGame(game, {});
    assert.equal(game.enemies.length, 0);
    assert.equal(game.score, (kill + 1) * 100);
    game.nextSpawn = 0;
    stepTanksGame(game, {});
    assert.equal(game.enemies.length, 1);
  }
});

test('opponents can patrol and then reach and destroy the base from all 60 campaign spawns', () => {
  for (const [stageIndex, stage] of TANKS_STAGES.entries()) {
    for (const spawnRoll of [0, 0.5, 0.99]) {
      const rolls = [0.5, 0.5, 0.5, spawnRoll, 0, 0.5];
      const game = createTanksGame({
        stageIndex,
        random: () => rolls.shift() ?? 0.5,
        settings: { ...TANKS_SETTINGS, maxEnemies: 1 },
      });
      game.player = null;
      game.respawnIn = Infinity;
      game.nextSpawn = 0;
      stepTanksGame(game, {});
      assert.equal(game.enemies.length, 1);
      game.nextSpawn = Infinity;
      advance(game, 100);
      const route = `${stage.name.en}, spawn ${spawnRoll}`;
      assert.equal(game.baseArmor, 0, route);
      assert.equal(game.over, true, route);
      const x = Math.floor(game.base.x);
      const y = Math.floor(game.base.y);
      assert.ok([game.tiles[y - 1][x], game.tiles[y][x - 1], game.tiles[y][x + 1]].includes('.'), route);
    }
  }
});

test('the bottom edge sits behind the base and intercepts shots from outside the map', () => {
  const game = createTanksGame();
  assert.equal(game.base.y + 0.5, game.height);
  game.shells.push({ x: game.base.x, y: game.height + 0.25, dx: 0, dy: -1, friendly: false });
  advance(game, 0.2);
  assert.equal(game.shells.length, 0);
  assert.equal(game.baseArmor, 5);
});

test('tanks firing face to face cancel both shots without taking damage', () => {
  const game = fixture();
  game.player.direction = 'right';
  const enemy = {
    x: 1.28, y: game.player.y, type: 'heavy', armor: 4, cooldown: 0, direction: 'left',
    next: { x: game.player.x, y: game.player.y, direction: 'left' },
  };
  game.enemies.push(enemy);
  advance(game, 0.12, { fire: true });
  assert.equal(game.shells.length, 0);
  assert.equal(game.lives, 3);
  assert.equal(enemy.armor, 4);
  assert.equal(game.score, 0);
  assert.ok(game.effects.some(({ type }) => type === 'clash'));
});

test('crossing enemy and player shells cancel one for one, even between simulation positions', () => {
  const game = fixture();
  shell(game, 0.75, 2.5);
  shell(game, 1.2, 2.5);
  game.shells.push({ x: 1.45, y: 2.25, dx: 0, dy: 1, friendly: false });
  stepTanksGame(game, {}, 0.1);
  assert.equal(game.shells.length, 1);
  assert.equal(game.shells[0].friendly, true);
  assert.equal(game.shells[0].x, 2.05);
  assert.equal(game.effects.filter(({ type }) => type === 'clash').length, 1);
});

test('solid terrain takes the hit before shells can cross each other', () => {
  const game = fixture({ map: [...EMPTY_MAP.slice(0, 3), 'P.#...B', '.......'] });
  shell(game, 1.25, 3.5);
  game.shells.push({ x: 3.8, y: 3.5, dx: -1, dy: 0, friendly: false });
  stepTanksGame(game, {}, 0.12);
  assert.equal(game.shells.length, 0);
  assert.equal(game.tiles[3][2], '#');
  assert.deepEqual(game.effects.map(({ type }) => type), ['spark', 'spark']);
});

test('player respawns on the start with a temporary shield, then game over stops play', () => {
  const game = fixture({ settings: { ...TANKS_SETTINGS, lives: 2, spawnMin: 60, spawnMax: 60 } });
  shell(game, game.player.x - 0.4, game.player.y, false);
  stepTanksGame(game, {});
  assert.equal(game.lives, 1);
  assert.equal(game.player, null);
  assert.equal(game.over, false);
  advance(game, 0.8);
  assert.equal(game.player.x, game.playerStart.x);
  assert.equal(game.player.y, game.playerStart.y);
  shell(game, game.player.x - 0.4, game.player.y, false);
  stepTanksGame(game, {});
  assert.equal(game.lives, 1);
  advance(game, 2);
  shell(game, game.player.x - 0.4, game.player.y, false);
  stepTanksGame(game, {});
  assert.equal(game.lives, 0);
  assert.equal(game.over, true);
  const clockAtGameOver = game.clock;
  advance(game, 1);
  assert.equal(game.clock, clockAtGameOver);
});

test('the base ignores friendly fire and survives four of five enemy hits', () => {
  const game = fixture();
  shell(game, 5.55, game.base.y);
  advance(game, 0.08);
  assert.equal(game.shells.length, 0);
  assert.equal(game.baseArmor, 5);
  for (let remaining = 4; remaining >= 0; remaining--) {
    shell(game, 5.55, game.base.y, false);
    advance(game, 0.08);
    assert.equal(game.baseArmor, remaining);
    assert.equal(game.over, remaining === 0);
  }
  assert.equal(game.lives, 3);
});

test('a bonus appears on reachable ground, sounds a cue, expires and respawns elsewhere', () => {
  const rolls = [0.5, 0, 0, 0.45, 0.5, 0.99, 0.65];
  const game = fixture({
    map: ['E..#..E', '...#...', '...#...', 'P..#..B', '...#...'],
    settings: { ...TANKS_SETTINGS, bonusDelayMin: 0.25, bonusDelayMax: 0.25 },
    random: () => rolls.shift() ?? 0.5,
  });
  game.clock = game.nextBonus;
  stepTanksGame(game, {});
  const first = game.bonus;
  assert.ok(game.sounds.has('bonus'));
  assert.equal(first.type, 'shield');
  assert.ok(first.x < 3);
  assert.equal(game.tiles[Math.floor(first.y)][Math.floor(first.x)], '.');
  assert.equal(first.expiresAt - game.clock, 14);
  game.clock = first.expiresAt;
  stepTanksGame(game, {});
  assert.equal(game.bonus, null);
  game.clock = game.nextBonus;
  stepTanksGame(game, {});
  assert.equal(game.bonus.type, 'wipe');
  assert.ok(game.bonus.x < 3);
  assert.notDeepEqual([game.bonus.x, game.bonus.y], [first.x, first.y]);
});

function collect(game, type) {
  game.bonus = { x: game.player.x, y: game.player.y, type, expiresAt: game.clock + 1 };
  stepTanksGame(game, {});
}

test('weapon upgrades fire up to three separate, collinear shots and finish before retriggering', () => {
  for (const [upgrades, expected] of [[0, 1], [1, 2], [2, 3], [3, 3]]) {
    const game = fixture();
    game.player.direction = 'right';
    for (let upgrade = 0; upgrade < upgrades; upgrade++) collect(game, 'weapon');
    assert.equal(game.player.weapon, expected);
    assert.equal(game.player.armor, 1);
    stepTanksGame(game, { fire: true });
    assert.equal(game.shells.length, 1);
    assert.ok(game.sounds.has('shot'));
    const firedAt = [game.clock];
    for (let tick = 0; tick < 38; tick++) {
      stepTanksGame(game, {});
      if (game.sounds.has('shot')) firedAt.push(game.clock);
    }
    assert.equal(firedAt.length, expected);
    assert.equal(game.shells.length, expected);
    assert.ok(game.shells.every(({ y, dx, dy }) => y === game.player.y && dx === 1 && dy === 0));
    assert.ok(firedAt.slice(1).every((time, index) => time - firedAt[index] >= TANKS_SETTINGS.burstSpacing));
  }
  const heldFire = fixture();
  collect(heldFire, 'weapon');
  collect(heldFire, 'weapon');
  const firedAt = [];
  for (let tick = 0; tick < 100; tick++) {
    stepTanksGame(heldFire, { fire: true });
    if (heldFire.sounds.has('shot')) firedAt.push(heldFire.clock);
  }
  assert.ok(firedAt[3] - firedAt[2] >= TANKS_SETTINGS.playerCooldown);
});

test('armor advances from light through medium to heavy at the same speed and resets on respawn', () => {
  const game = fixture();
  for (const [tier, armor] of [[1, 3], [2, 4], [2, 4]]) {
    collect(game, 'armor');
    assert.equal(game.player.armorTier, tier);
    assert.equal(game.player.armor, armor);
    assert.equal(game.player.weapon, 1);
  }
  const startX = game.player.x;
  stepTanksGame(game, { direction: 'right' }, 0.1);
  assert.ok(Math.abs(game.player.x - startX - ENEMY_TYPES.light.speed * 0.1) < 0.00001);
  collect(game, 'weapon');
  for (let remaining = 3; remaining >= 0; remaining--) {
    shell(game, game.player.x - 0.4, game.player.y, false);
    stepTanksGame(game, {});
    assert.equal(game.player?.armor ?? 0, remaining);
    assert.equal(game.lives, remaining ? 3 : 2);
  }
  advance(game, 0.8);
  assert.equal(game.player.armorTier, 0);
  assert.equal(game.player.armor, 1);
  assert.equal(game.player.weapon, 1);
});

test('the shield prevents damage for twelve seconds and leaves armor vulnerable after expiry', () => {
  const game = fixture({ settings: { ...TANKS_SETTINGS, spawnMin: 60, spawnMax: 60 } });
  collect(game, 'shield');
  assert.equal(game.shield, 12);
  assert.ok(game.sounds.has('pickup'));
  shell(game, game.player.x - 0.4, game.player.y, false);
  stepTanksGame(game, {});
  assert.ok(game.sounds.has('impact'));
  assert.equal(game.player.armor, 1);
  assert.equal(game.lives, 3);
  advance(game, 12.02);
  assert.equal(game.shield, 0);
  shell(game, game.player.x - 0.4, game.player.y, false);
  stepTanksGame(game, {});
  assert.equal(game.lives, 2);
});

test('the bomb clears the present enemies with individual scores and leaves the base intact', () => {
  const game = fixture();
  game.enemies.push(
    { x: 1.5, y: 1.5, type: 'heavy', armor: 4 },
    { x: 2.5, y: 1.5, type: 'medium', armor: 2, pink: true },
  );
  collect(game, 'wipe');
  assert.equal(game.enemies.length, 0);
  assert.equal(game.score, 1000);
  assert.equal(game.baseArmor, 5);
  assert.equal(game.player.armor, 1);
  assert.deepEqual(game.effects.filter(({ type }) => type === 'score').map(({ points }) => points), [400, 600]);
  assert.ok(game.sounds.has('explosion') && game.sounds.has('pickup'));
});

test('repair restores exactly one base hit and stops at full health', () => {
  const game = fixture();
  game.baseArmor = 2;
  collect(game, 'repair');
  assert.equal(game.baseArmor, 3);
  for (let repair = 0; repair < 3; repair++) collect(game, 'repair');
  assert.equal(game.baseArmor, TANKS_SETTINGS.baseArmor);
});

test('freeze halts enemy movement, firing, and arrivals while the player stays in control', () => {
  const game = fixture();
  game.enemies.push({ x: 2.5, y: 2.5, type: 'light', armor: 1, direction: 'right', next: { x: 3.5, y: 2.5, direction: 'right' }, cooldown: 0.1 });
  collect(game, 'freeze');
  const [enemy] = game.enemies;
  const nextSpawn = game.nextSpawn;
  const startX = game.player.x;
  advance(game, 0.4, { direction: 'right' });
  assert.equal(enemy.x, 2.5);
  assert.equal(enemy.cooldown, 0.1);
  assert.equal(game.nextSpawn, nextSpawn);
  assert.ok(game.player.x > startX);
  advance(game, 6.8);
  assert.ok(enemy.x > 2.5);
  assert.ok(game.shells.some((projectile) => !projectile.friendly));
});

test('ice carries a tank briefly after releasing movement', () => {
  const game = fixture({ map: [...EMPTY_MAP.slice(0, 3), 'PIII..B', '.......'] });
  advance(game, 0.55, { direction: 'right' });
  const position = game.player.x;
  advance(game, 0.1);
  assert.ok(game.player.x > position);
  advance(game, 0.25);
  const resting = game.player.x;
  advance(game, 0.1);
  assert.equal(game.player.x, resting);
});

test('twenty unique campaign layouts have reachable spawns, a defended base, and terrain variety', () => {
  assert.equal(TANKS_STAGES.length, 20);
  assert.equal(new Set(TANKS_STAGES.map(({ map }) => map.join())).size, 20);
  assert.equal(new Set(TANKS_STAGES.map(({ theme }) => theme)).size, 6);
  assert.ok(TANKS_STAGES.filter(({ map }) => map.some((row) => row.includes('I'))).length > 1);
  for (const [index, stage] of TANKS_STAGES.entries()) {
    const map = stage.map;
    assert.equal(map.length, 16, stage.name.en);
    assert.ok(map.every((row) => row.length === 18 && /^[.#KFWIEPB]+$/.test(row)), stage.name.en);
    assert.equal(map.join().match(/P/g)?.length, 1, stage.name.en);
    assert.equal(map.join().match(/B/g)?.length, 1, stage.name.en);
    assert.ok(map[15].includes('KBK'), stage.name.en);
    const game = createTanksGame({ stageIndex: index });
    assert.equal(game.spawns.length, 3, stage.name.en);
    assert.ok(game.patrolPoints.length >= 5, stage.name.en);
    const x = Math.floor(game.base.x);
    const queue = [[x, 15]];
    const seen = new Set([15 * 18 + x]);
    for (let next = 0; next < queue.length; next++) {
      const [column, row] = queue[next];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = column + dx;
        const ny = row + dy;
        const index = ny * 18 + nx;
        if (!map[ny]?.[nx] || '#W'.includes(map[ny][nx]) || seen.has(index)) continue;
        seen.add(index);
        queue.push([nx, ny]);
      }
    }
    for (const spawn of [...game.spawns, game.playerStart]) {
      assert.ok(seen.has(Math.floor(spawn.y) * 18 + Math.floor(spawn.x)), stage.name.en);
    }
  }
});

test('a newly spawned campaign tank patrols the map before switching to the base route', () => {
  const game = createTanksGame({ random: () => 0.35, settings: { ...TANKS_SETTINGS, maxEnemies: 1 } });
  game.nextSpawn = 0;
  stepTanksGame(game, {});
  const [enemy] = game.enemies;
  const { x, y } = enemy;
  assert.ok(enemy.patrol);
  assert.ok(enemy.patrol.y < game.height - 4);
  advance(game, 3);
  assert.ok(Math.abs(enemy.x - x) + Math.abs(enemy.y - y) >= 3);
  assert.equal(game.distances, null);
  advance(game, 12);
  assert.ok(game.distances);
});

test('all twenty stages exhaust their queues on kills, carry results, and reach campaign victory', () => {
  const game = createTanksGame({ random: () => 0.1 });
  collect(game, 'weapon');
  game.lives = 2;
  let kills = 0;
  for (const [index, stage] of TANKS_STAGES.entries()) {
    assert.equal(game.stageIndex, index);
    assert.equal(stage.enemies, 20 + index * 2);
    assert.equal(game.enemiesToSpawn, stage.enemies);
    assert.equal(game.baseArmor, 5);
    assert.equal(game.lives, 2);
    assert.equal(game.player.weapon, 2);
    game.baseArmor = 1;
    for (let remaining = stage.enemies; remaining > 0; remaining--) {
      game.nextSpawn = 0;
      stepTanksGame(game, {});
      assert.equal(game.enemiesToSpawn + game.enemies.length, remaining);
      collect(game, 'wipe');
      kills++;
      assert.equal(game.enemiesToSpawn + game.enemies.length, remaining - 1);
      assert.equal(game.score, kills * 100);
    }
    assert.notEqual(game.stageClearedAt, null);
    assert.equal(game.over, false);
    advance(game, game.settings.stageBreak + 0.01);
  }
  assert.equal(game.over, true);
  assert.equal(game.victory, true);
});

test('new rounds start with a clean board, base, lives, timers and score', () => {
  const damaged = createTanksGame();
  damaged.tiles[3][5] = '.';
  damaged.bricks[3][5] = 0;
  damaged.baseArmor = 0;
  damaged.player.weapon = 3;
  damaged.player.armorTier = 2;
  damaged.lives = 0;
  damaged.score = 7;
  const game = createTanksGame();
  assert.equal(game.tiles[3][5], 'K');
  assert.equal(game.bricks[3][5], 0xffff);
  assert.equal(game.baseArmor, 5);
  assert.equal(game.player.armorTier, 0);
  assert.equal(game.player.weapon, 1);
  assert.equal(game.bonus, null);
  assert.equal(game.lives, 3);
  assert.equal(game.score, 0);
  assert.equal(game.clock, 0);
});
