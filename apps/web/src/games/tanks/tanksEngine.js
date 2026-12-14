import { TANKS_STAGES } from './tanksStages.js';

export const DIRECTIONS = {
  up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0],
};

export const ENEMY_TYPES = {
  light: { speed: 2.75, armor: 1, points: 1 },
  fast: { speed: 3.3, armor: 1, points: 2 },
  medium: { speed: 2.05, armor: 3, points: 3 },
  heavy: { speed: 1.35, armor: 4, points: 4 },
};

const PINK_TANK = { armor: 2, speedMultiplier: 1.75, fireMultiplier: 2, pointsMultiplier: 2 };

export const PLAYER_ARMOR = ['light', 'medium', 'heavy'];
export const MAX_BURST = 3;

export const TANKS_SETTINGS = {
  lives: 3,
  baseArmor: 5,
  spawnMin: 2.3,
  spawnMax: 3.7,
  maxEnemies: 4,
  pinkChance: 0.06,
  bonusDelayMin: 8,
  bonusDelayMax: 15,
  bonusLifetime: 14,
  bonusShield: 12,
  bonusFreeze: 7,
  respawnDelay: 0.7,
  respawnShield: 1.8,
  playerSpeed: ENEMY_TYPES.light.speed,
  playerCooldown: 0.32,
  burstSpacing: 0.13,
  stageBreak: 2,
};

export const SIMULATION_STEP = 1 / 120;
export const BRICK_GRID = 4;

const FULL_BRICK = (1 << (BRICK_GRID * BRICK_GRID)) - 1;
const TANK_RADIUS = 0.34;
const CENTER_TOLERANCE = 0.0001;
const SHELL_SPEED = 13;
const SHELL_DIAMETER = 0.125;
const BLOCKS_DRIVING = new Set(['K', '#', 'W', 'B']);
const BLOCKS_ENEMY_ROUTE = new Set(['#', 'W']);
const ENEMY_KEYS = Object.keys(ENEMY_TYPES);
const CARDINAL_STEPS = Object.values(DIRECTIONS);
const PINK_AIM_RANGE = 7;
const BLAST_DURATION = 0.46;
const SCORE_DISPLAY_DURATION = 0.65;
const BONUS_TYPES = ['weapon', 'armor', 'shield', 'wipe', 'repair', 'freeze'];
const EFFECT_SOUNDS = { spark: 'impact', brick: 'brick', clash: 'clash', blast: 'explosion' };

function between(min, max, random) {
  return min + (max - min) * random();
}

function pick(options, random) {
  return options[Math.floor(random() * options.length)];
}

function tileAt(game, x, y) {
  return game.tiles[y]?.[x] ?? '#';
}

function makeTank(position, direction, type) {
  return { ...position, direction, type, cooldown: 0 };
}

function makePlayer(position) {
  return {
    ...makeTank(position, 'up', 'player'),
    armor: ENEMY_TYPES.light.armor, armorTier: 0, weapon: 1, burstRemaining: 0,
  };
}

export function createTanksGame({ map, stageIndex = 0, settings = TANKS_SETTINGS, random = Math.random } = {}) {
  const stage = map ? null : TANKS_STAGES[stageIndex];
  const spawns = [];
  const patrolPoints = [];
  let base;
  let playerStart;
  const tiles = (map ?? stage.map).map((row, y) => Array.from(row, (tile, x) => {
    const position = { x: x + 0.5, y: y + 0.5 };
    if (tile === 'P') playerStart = position;
    if (tile === 'B') base = position;
    if (tile === 'E') spawns.push(position);
    if (stage && x % 4 === 2 && y >= 2 && y <= 11 && y % 3 === 2 && !BLOCKS_DRIVING.has(tile)) {
      patrolPoints.push({ x, y });
    }
    return tile === 'E' || tile === 'P' ? '.' : tile;
  }));

  return {
    width: tiles[0].length, height: tiles.length, tiles, base, playerStart, spawns, settings, random, patrolPoints,
    bricks: tiles.map((row) => row.map((tile) => tile === 'K' ? FULL_BRICK : 0)),
    baseArmor: settings.baseArmor,
    player: makePlayer(playerStart), lives: settings.lives, score: 0,
    enemies: [], shells: [], effects: [], sounds: new Set(), clock: 0, shield: 0, freeze: 0, respawnIn: 0,
    nextSpawn: between(settings.spawnMin, settings.spawnMax, random),
    bonus: null, nextBonus: between(settings.bonusDelayMin, settings.bonusDelayMax, random),
    stage, stageIndex, enemiesToSpawn: stage?.enemies, stageClearedAt: null, victory: false,
    over: false, terrainVersion: 0, distances: null,
  };
}

function overlapsTank(x, y, tank) {
  return Math.abs(x - tank.x) < TANK_RADIUS * 2 && Math.abs(y - tank.y) < TANK_RADIUS * 2;
}

function occupied(game, x, y, moving) {
  return (game.player && game.player !== moving && overlapsTank(x, y, game.player))
    || game.enemies.some((tank) => tank !== moving && overlapsTank(x, y, tank));
}

function brickBlocksTank(mask, column, row, x, y) {
  const minRow = Math.max(0, Math.floor((y - TANK_RADIUS - row) * BRICK_GRID));
  const maxRow = Math.min(BRICK_GRID - 1, Math.floor((y + TANK_RADIUS - row) * BRICK_GRID));
  const minColumn = Math.max(0, Math.floor((x - TANK_RADIUS - column) * BRICK_GRID));
  const maxColumn = Math.min(BRICK_GRID - 1, Math.floor((x + TANK_RADIUS - column) * BRICK_GRID));
  for (let partRow = minRow; partRow <= maxRow; partRow++) {
    for (let partColumn = minColumn; partColumn <= maxColumn; partColumn++) {
      if (mask & (1 << (partRow * BRICK_GRID + partColumn))) return true;
    }
  }
  return false;
}

function canDrive(game, tank, x, y) {
  for (let row = Math.floor(y - TANK_RADIUS); row <= Math.floor(y + TANK_RADIUS); row++) {
    for (let column = Math.floor(x - TANK_RADIUS); column <= Math.floor(x + TANK_RADIUS); column++) {
      const tile = tileAt(game, column, row);
      if (tile === 'K') {
        if (brickBlocksTank(game.bricks[row][column], column, row, x, y)) return false;
      } else if (BLOCKS_DRIVING.has(tile)) return false;
    }
  }
  return !occupied(game, x, y, tank);
}

function movePlayer(game, direction, seconds) {
  const tank = game.player;
  const [dx, dy] = DIRECTIONS[direction];
  tank.direction = direction;
  const distance = game.settings.playerSpeed * seconds;
  const x = tank.x + dx * distance;
  const y = tank.y + dy * distance;
  // A small lane correction makes turns at one-tile passages forgiving.
  const laneX = Math.floor(x) + 0.5;
  const laneY = Math.floor(y) + 0.5;
  const alignedX = dy && Math.abs(laneX - x) < 0.23 ? laneX : x;
  const alignedY = dx && Math.abs(laneY - y) < 0.23 ? laneY : y;
  if (canDrive(game, tank, alignedX, alignedY)) {
    tank.x = alignedX;
    tank.y = alignedY;
  } else if (canDrive(game, tank, x, y)) {
    tank.x = x;
    tank.y = y;
  }
}

function findBonusSpots(game) {
  const x = Math.floor(game.player.x);
  const y = Math.floor(game.player.y);
  const queue = [{ x, y }];
  const visited = new Set([y * game.width + x]);
  const spots = [];

  for (let index = 0; index < queue.length; index++) {
    const cell = queue[index];
    for (const [dx, dy] of CARDINAL_STEPS) {
      const column = cell.x + dx;
      const row = cell.y + dy;
      const tile = tileAt(game, column, row);
      const key = row * game.width + column;
      if (BLOCKS_DRIVING.has(tile) || visited.has(key)) continue;
      visited.add(key);
      queue.push({ x: column, y: row });
      const spot = { x: column + 0.5, y: row + 0.5 };
      if (tile === '.' && !occupied(game, spot.x, spot.y)) spots.push(spot);
    }
  }
  return spots;
}

function scheduleBonus(game) {
  game.bonus = null;
  game.nextBonus = game.clock + between(game.settings.bonusDelayMin, game.settings.bonusDelayMax, game.random);
}

function collectBonus(game, { x, y, type }) {
  const { player } = game;
  switch (type) {
    case 'weapon':
      player.weapon = Math.min(player.weapon + 1, MAX_BURST);
      break;
    case 'armor':
      player.armorTier = Math.min(player.armorTier + 1, PLAYER_ARMOR.length - 1);
      player.armor = ENEMY_TYPES[PLAYER_ARMOR[player.armorTier]].armor;
      break;
    case 'shield':
      game.shield = Math.max(game.shield, game.settings.bonusShield);
      break;
    case 'wipe':
      for (const enemy of [...game.enemies]) destroyEnemy(game, enemy);
      break;
    case 'repair':
      game.baseArmor = Math.min(game.baseArmor + 1, game.settings.baseArmor);
      break;
    case 'freeze':
      game.freeze = Math.max(game.freeze, game.settings.bonusFreeze);
      break;
  }
  effectAt(game, x, y, 'upgrade', 0.42);
  game.sounds.add('pickup');
  scheduleBonus(game);
}

function stepBonus(game) {
  if (game.bonus) {
    const { x, y, expiresAt } = game.bonus;
    if (game.clock >= expiresAt) {
      scheduleBonus(game);
    } else if (game.player && overlapsTank(x, y, game.player)) {
      collectBonus(game, game.bonus);
    }
    return;
  }
  if (!game.player || game.clock < game.nextBonus) return;
  const spots = findBonusSpots(game);
  if (spots.length) {
    const available = BONUS_TYPES.filter((type) => type !== 'repair' || game.baseArmor < game.settings.baseArmor);
    game.bonus = {
      ...pick(spots, game.random), type: pick(available, game.random),
      expiresAt: game.clock + game.settings.bonusLifetime,
    };
    game.sounds.add('bonus');
  } else {
    scheduleBonus(game);
  }
}

function spawnEnemy(game) {
  if (game.enemiesToSpawn === 0) return;
  const pace = 1 - game.stageIndex * 0.012;
  game.nextSpawn += between(game.settings.spawnMin, game.settings.spawnMax, game.random) * pace;
  if (game.enemies.length >= game.settings.maxEnemies) return;
  const freeSpawns = game.spawns.filter(({ x, y }) => !occupied(game, x, y));
  if (!freeSpawns.length) return;

  const spawn = pick(freeSpawns, game.random);
  const type = pick(ENEMY_KEYS, game.random);
  const pink = game.random() < game.settings.pinkChance;
  const enemy = makeTank(spawn, 'down', type);
  game.enemies.push({
    ...enemy, pink, armor: pink ? PINK_TANK.armor : ENEMY_TYPES[type].armor, next: null,
    cooldown: pink ? 1 / PINK_TANK.fireMultiplier : 1,
    patrolUntil: game.clock + 7 + spawn.x % 5,
  });
  if (game.stage) game.enemiesToSpawn--;
  game.effects.push({ ...spawn, type: 'spawn', at: game.clock, duration: 0.35 });
}

function routeCost(tile) {
  return tile === 'K' ? 4 : 1;
}

function routeDistances(game, destination) {
  const distances = game.tiles.map((row) => row.map(() => Infinity));
  distances[destination.y][destination.x] = 0;
  const queue = [destination];
  for (let index = 0; index < queue.length; index++) {
    const { x, y } = queue[index];
    // Charge for entering the tile from each neighbor.
    const distance = distances[y][x] + routeCost(tileAt(game, x, y));
    for (const [dx, dy] of CARDINAL_STEPS) {
      const column = x + dx;
      const row = y + dy;
      if (BLOCKS_ENEMY_ROUTE.has(tileAt(game, column, row)) || distance >= distances[row][column]) continue;
      distances[row][column] = distance;
      queue.push({ x: column, y: row });
    }
  }
  return distances;
}

function enemyDistances(game, enemy, x, y) {
  if (game.patrolPoints.length && game.clock < enemy.patrolUntil) {
    if (!enemy.patrol || (enemy.patrol.x === x && enemy.patrol.y === y)) {
      const nearby = game.patrolPoints.filter((point) => {
        const distance = Math.abs(point.x - x) + Math.abs(point.y - y);
        return distance >= 4 && distance <= 11;
      });
      if (nearby.length) {
        enemy.patrol = pick(nearby, game.random);
        enemy.patrolDistances = null;
      }
    }
    if (enemy.patrol) {
      if (!enemy.patrolDistances || enemy.patrolVersion !== game.terrainVersion) {
        enemy.patrolDistances = routeDistances(game, enemy.patrol);
        enemy.patrolVersion = game.terrainVersion;
      }
      if (Number.isFinite(enemy.patrolDistances[y][x])) return enemy.patrolDistances;
    }
  }
  game.distances ??= routeDistances(game, { x: Math.floor(game.base.x), y: Math.floor(game.base.y) });
  return game.distances;
}

function chooseEnemyMove(game, enemy) {
  const x = Math.floor(enemy.x);
  const y = Math.floor(enemy.y);
  const distances = enemyDistances(game, enemy, x, y);
  const currentDistance = distances[y][x];
  const choices = [];
  const detours = [];
  for (const [direction, [dx, dy]] of Object.entries(DIRECTIONS)) {
    const nextX = x + dx;
    const nextY = y + dy;
    const tile = tileAt(game, nextX, nextY);
    if (tile === 'B') {
      if (distances === game.distances) {
        enemy.direction = direction;
        return;
      }
      continue;
    }
    if (BLOCKS_ENEMY_ROUTE.has(tile) || occupied(game, nextX + 0.5, nextY + 0.5, enemy)) continue;
    const distance = distances[nextY][nextX];
    const choice = { x: nextX + 0.5, y: nextY + 0.5, direction, tile, distance: distance + routeCost(tile) };
    if (distance < currentDistance) {
      choices.push(choice);
    }
    if (tile !== 'K' && Number.isFinite(distance)) detours.push(choice);
  }
  const moves = choices.length ? choices : detours;
  if (moves.length) {
    const best = Math.min(...moves.map(({ distance }) => distance));
    const choice = pick(moves.filter(({ distance }) => distance === best), game.random);
    if (choice.tile === 'K') enemy.direction = choice.direction;
    else enemy.next = { ...choice, origin: { x: enemy.x, y: enemy.y } };
  }
}

function makeShell(tank, direction) {
  const [dx, dy] = DIRECTIONS[direction];
  return { x: tank.x, y: tank.y, dx, dy, friendly: tank.type === 'player' };
}

function stepPlayerWeapon(game, fire, seconds) {
  const { player, settings } = game;
  player.cooldown = Math.max(0, player.cooldown - seconds);
  if (player.cooldown > CENTER_TOLERANCE) return;
  if (fire && !player.burstRemaining) player.burstRemaining = player.weapon;
  if (!player.burstRemaining) return;
  game.shells.push(makeShell(player, player.direction));
  game.sounds.add('shot');
  player.burstRemaining--;
  player.cooldown = player.burstRemaining ? settings.burstSpacing : settings.playerCooldown;
}

function aimAtPlayer(game, enemy) {
  const { player } = game;
  if (!player) return null;
  for (const direction of Object.keys(DIRECTIONS)) {
    const shell = makeShell(enemy, direction);
    if (hitDistance(shell, player.x, player.y, TANK_RADIUS, PINK_AIM_RANGE) === Infinity) continue;
    if (findSurfaceImpact(game, shell, PINK_AIM_RANGE)?.target === player) return direction;
  }
  return null;
}

function stepEnemy(game, enemy, seconds) {
  if (!enemy.next) chooseEnemyMove(game, enemy);
  if (enemy.next) {
    const { x, y, direction } = enemy.next;
    const [dx, dy] = DIRECTIONS[direction];
    enemy.direction = direction;
    const distance = Math.abs(enemy.x - x) + Math.abs(enemy.y - y);
    const speed = ENEMY_TYPES[enemy.type].speed * (enemy.pink ? PINK_TANK.speedMultiplier : 1);
    const movement = Math.min(distance, speed * seconds);
    if (canDrive(game, enemy, enemy.x + dx * movement, enemy.y + dy * movement)) {
      enemy.blockedFor = 0;
      enemy.x += dx * movement;
      enemy.y += dy * movement;
      if (distance - movement < CENTER_TOLERANCE) {
        enemy.x = x;
        enemy.y = y;
        enemy.next = null;
      }
    } else if (enemy.next.origin) {
      enemy.blockedFor = (enemy.blockedFor ?? 0) + seconds;
      if (enemy.blockedFor >= 0.45) {
        const reverse = Object.keys(DIRECTIONS).find((key) => DIRECTIONS[key][0] === -dx && DIRECTIONS[key][1] === -dy);
        enemy.next = { ...enemy.next.origin, direction: reverse };
      }
    }
  }

  enemy.cooldown -= seconds;
  if (enemy.cooldown <= 0) {
    if (enemy.pink) enemy.direction = aimAtPlayer(game, enemy) ?? enemy.direction;
    game.shells.push(makeShell(enemy, enemy.direction));
    game.sounds.add('enemyShot');
    enemy.cooldown = between(1.55, 3.15, game.random) / (enemy.pink ? PINK_TANK.fireMultiplier : 1);
  }
}

function effectAt(game, x, y, type, duration) {
  game.effects.push({ x, y, type, at: game.clock, duration });
  const sound = EFFECT_SOUNDS[type];
  if (sound) game.sounds.add(sound);
}

function destroyEnemy(game, target) {
  const points = ENEMY_TYPES[target.type].points * (target.pink ? PINK_TANK.pointsMultiplier : 1);
  game.score += points;
  game.enemies.splice(game.enemies.indexOf(target), 1);
  game.effects.push({
    x: target.x, y: target.y, type: 'score', points,
    at: game.clock + BLAST_DURATION, duration: SCORE_DISPLAY_DURATION,
  });
  effectAt(game, target.x, target.y, 'blast', BLAST_DURATION);
}

function hitTank(game, target, shell) {
  const { friendly, x, y } = shell;
  if (!friendly && game.shield > 0) {
    effectAt(game, x, y, 'spark', 0.16);
    return;
  }
  target.armor--;
  if (target.armor > 0) {
    effectAt(game, x, y, 'spark', 0.18);
    return;
  }
  if (friendly) {
    destroyEnemy(game, target);
    return;
  }
  game.lives--;
  game.player = null;
  game.over = game.lives === 0;
  game.respawnIn = game.settings.respawnDelay;
  effectAt(game, target.x, target.y, 'blast', BLAST_DURATION);
}

// Trace each cardinal shot to the nearest surface within this simulation step.
function hitDistance(shell, x, y, radius, length) {
  const offset = shell.dx ? x - shell.x : y - shell.y;
  const across = shell.dx ? y - shell.y : x - shell.x;
  const forward = offset * (shell.dx || shell.dy);
  if (Math.abs(across) > radius || forward + radius < 0) return Infinity;
  const distance = Math.max(0, forward - radius);
  return distance <= length ? distance : Infinity;
}

function findBrickImpact(game, shell, x, y, firstLane, length) {
  const mask = game.bricks[y][x];
  const direction = shell.dx || shell.dy;
  const along = shell.dx ? shell.x : shell.y;
  const origin = shell.dx ? x : y;
  const crossOrigin = (shell.dx ? y : x) * BRICK_GRID;
  const first = Math.max(0, firstLane - crossOrigin);
  const last = Math.min(BRICK_GRID, firstLane + BRICK_GRID - crossOrigin);
  for (let depth = 0; depth < BRICK_GRID; depth++) {
    const index = direction > 0 ? depth : BRICK_GRID - 1 - depth;
    const nearEdge = origin + (index + (direction < 0 ? 1 : 0)) / BRICK_GRID;
    const forward = (nearEdge - along) * direction;
    if (forward + 1 / BRICK_GRID <= 0) continue;
    if (forward > length) break;
    let hitMask = 0;
    for (let cross = first; cross < last; cross++) {
      const bit = shell.dx ? cross * BRICK_GRID + index : index * BRICK_GRID + cross;
      hitMask |= mask & (1 << bit);
    }
    if (hitMask) return { distance: Math.max(0, forward), x, y, hitMask };
  }
  return null;
}

function findSurfaceImpact(game, shell, length) {
  const endX = shell.x + shell.dx * length;
  const endY = shell.y + shell.dy * length;
  const lateral = shell.dx ? shell.y : shell.x;
  const firstLane = Math.round(lateral * BRICK_GRID - BRICK_GRID / 2);
  const firstTile = Math.floor(firstLane / BRICK_GRID);
  const lastTile = Math.floor((firstLane + BRICK_GRID - 1) / BRICK_GRID);
  const startX = shell.dx ? Math.floor(Math.min(shell.x, endX)) : firstTile;
  const stopX = shell.dx ? Math.floor(Math.max(shell.x, endX)) : lastTile;
  const startY = shell.dx ? firstTile : Math.floor(Math.min(shell.y, endY));
  const stopY = shell.dx ? lastTile : Math.floor(Math.max(shell.y, endY));
  let impact;
  for (let y = startY; y <= stopY; y++) {
    for (let x = startX; x <= stopX; x++) {
      const tile = tileAt(game, x, y);
      if (tile === 'K') {
        const brick = findBrickImpact(game, shell, x, y, firstLane, length);
        if (brick && brick.distance < (impact?.distance ?? Infinity)) {
          impact = { shell, distance: brick.distance, bricks: [brick] };
        } else if (brick && brick.distance === impact?.distance && impact.bricks) {
          impact.bricks.push(brick);
        }
        continue;
      }
      if (tile !== '#' && tile !== 'B') continue;
      if ((shell.dx ? y : x) !== Math.floor(lateral)) continue;
      const distance = hitDistance(shell, x + 0.5, y + 0.5, 0.5, length);
      if (distance !== Infinity && (distance < (impact?.distance ?? Infinity) || (impact.bricks && distance === impact.distance))) {
        impact = { shell, distance, tile };
      }
    }
  }

  const targets = shell.friendly ? game.enemies : game.player ? [game.player] : [];
  for (const target of targets) {
    const distance = hitDistance(shell, target.x, target.y, TANK_RADIUS, length);
    if (distance < (impact?.distance ?? Infinity)) impact = { shell, distance, target };
  }
  return impact;
}

function shellCollisionDistance(shell, other, length) {
  let start = 0;
  let end = length;
  // Track the interval in which the two moving hitboxes overlap on each axis.
  for (const [offset, velocity] of [
    [shell.x - other.x, shell.dx - other.dx],
    [shell.y - other.y, shell.dy - other.dy],
  ]) {
    if (velocity === 0) {
      if (Math.abs(offset) > SHELL_DIAMETER) return Infinity;
      continue;
    }
    const enter = (-SHELL_DIAMETER - offset) / velocity;
    const exit = (SHELL_DIAMETER - offset) / velocity;
    start = Math.max(start, Math.min(enter, exit));
    end = Math.min(end, Math.max(enter, exit));
    if (start > end) return Infinity;
  }
  return start;
}

function firstShellImpact(game, length) {
  let first;
  for (const shell of game.shells) {
    const impact = findSurfaceImpact(game, shell, length);
    if (impact && impact.distance < (first?.distance ?? Infinity)) first = impact;
  }
  for (const [index, shell] of game.shells.entries()) {
    for (let next = index + 1; next < game.shells.length; next++) {
      const other = game.shells[next];
      if (shell.friendly === other.friendly) continue;
      const distance = shellCollisionDistance(shell, other, length);
      if (distance < (first?.distance ?? Infinity)) first = { shell, other, distance };
    }
  }
  return first;
}

function resolveShellImpact(game, { shell, other, target, bricks, tile }) {
  if (other) {
    effectAt(game, (shell.x + other.x) / 2, (shell.y + other.y) / 2, 'clash', 0.17);
    return;
  }
  if (target) {
    hitTank(game, target, shell);
    return;
  }
  if (bricks) {
    for (const { x, y, hitMask } of bricks) {
      game.bricks[y][x] &= ~hitMask;
      if (game.bricks[y][x] === 0) {
        game.tiles[y][x] = '.';
        game.distances = null;
      }
    }
    game.terrainVersion++;
    effectAt(game, shell.x, shell.y, 'brick', 0.23);
    return;
  }
  if (tile === 'B' && !shell.friendly) {
    game.baseArmor--;
    if (game.baseArmor === 0) {
      game.over = true;
      effectAt(game, game.base.x, game.base.y, 'blast', BLAST_DURATION);
      return;
    }
  }
  effectAt(game, shell.x, shell.y, 'spark', 0.23);
}

function moveShells(game, seconds) {
  let remaining = SHELL_SPEED * seconds;
  // Advance the whole volley in time order so a wall or tank can intercept a shot first.
  while (game.shells.length && !game.over) {
    const impact = firstShellImpact(game, remaining);
    const distance = impact?.distance ?? remaining;
    for (const shell of game.shells) {
      shell.x += shell.dx * distance;
      shell.y += shell.dy * distance;
    }
    if (!impact) return;
    resolveShellImpact(game, impact);
    game.shells = game.shells.filter((shell) => shell !== impact.shell && shell !== impact.other);
    remaining -= distance;
  }
}

export function stepTanksGame(game, input, seconds = SIMULATION_STEP) {
  game.sounds.clear();
  if (game.over) return;
  game.clock += seconds;
  game.effects = game.effects.filter((effect) => game.clock - effect.at < effect.duration);
  if (game.stageClearedAt !== null) {
    if (game.clock - game.stageClearedAt >= game.settings.stageBreak) advanceStage(game);
    return;
  }
  game.shield = Math.max(0, game.shield - seconds);
  game.freeze = Math.max(0, game.freeze - seconds);
  if (!game.player) {
    game.respawnIn -= seconds;
    const { x, y } = game.playerStart;
    if (game.respawnIn <= 0 && !occupied(game, x, y)) {
      game.player = makePlayer(game.playerStart);
      game.shield = game.settings.respawnShield;
      game.sounds.add('respawn');
    }
  }
  if (game.player) {
    const player = game.player;
    const ice = tileAt(game, Math.floor(player.x), Math.floor(player.y)) === 'I';
    player.coast = input.direction && ice ? 0.24 : Math.max(0, (player.coast ?? 0) - seconds);
    if (input.direction || (ice && player.coast)) movePlayer(game, input.direction || player.direction, seconds);
  }
  stepBonus(game);
  if (game.player) stepPlayerWeapon(game, input.fire, seconds);
  if (!game.freeze) {
    game.nextSpawn -= seconds;
    if (game.nextSpawn <= 0) spawnEnemy(game);
    for (const enemy of game.enemies) stepEnemy(game, enemy, seconds);
  }
  moveShells(game, seconds);
  if (!game.over && game.stage && game.enemiesToSpawn === 0 && !game.enemies.length) {
    game.stageClearedAt = game.clock;
    game.sounds.add('stage');
    game.shells = [];
    game.bonus = null;
  }
}

function advanceStage(game) {
  const stageIndex = game.stageIndex + 1;
  if (stageIndex === TANKS_STAGES.length) {
    game.victory = true;
    game.over = true;
    game.sounds.add('victory');
    return;
  }
  const next = createTanksGame({ stageIndex, settings: game.settings, random: game.random });
  if (game.player) {
    const { armorTier, armor, weapon } = game.player;
    Object.assign(next.player, { armorTier, armor, weapon });
  }
  next.lives = game.lives;
  next.score = game.score;
  next.shield = game.settings.respawnShield;
  Object.assign(game, next);
}
