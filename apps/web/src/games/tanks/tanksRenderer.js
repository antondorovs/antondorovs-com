import { BRICK_GRID, PLAYER_ARMOR } from './tanksEngine.js';

export const TILE_SIZE = 24;
const FIELD_COLOR = '#080907';
const FIELD_COLORS = {
  lowland: FIELD_COLOR, ruins: '#100d0a', forest: '#0a1009', foundry: '#0d1113',
  winter: '#0c131b', night: '#10101b',
};
const BRICK_PART = TILE_SIZE / BRICK_GRID;

function box(context, color, x, y, width, height) {
  context.fillStyle = color;
  context.fillRect(x, y, width, height);
}

function drawBrick(context, x, y, mask, background) {
  box(context, '#716761', x, y, 24, 24);
  for (let row = 0; row < BRICK_GRID; row++) {
    const segments = row % 2 ? [[0, 5], [6, 10], [17, 7]] : [[1, 10], [12, 11]];
    for (const [column, width] of segments) {
      const top = y + row * BRICK_PART;
      const left = x + column;
      const face = row % 2 ? '#b14219' : '#c7551d';
      box(context, face, left, top + 1, width, 4);
      box(context, '#e08938', left, top + 1, width, 1);
      box(context, '#692617', left, top + 4, width, 1);
      box(context, '#bd5627', left + 2, top + 3, 2, 1);
    }
  }
  for (let row = 0; row < BRICK_GRID; row++) {
    for (let column = 0; column < BRICK_GRID; column++) {
      if (mask & (1 << (row * BRICK_GRID + column))) continue;
      box(context, background, x + column * BRICK_PART, y + row * BRICK_PART, BRICK_PART, BRICK_PART);
    }
  }
}

function drawConcrete(context, x, y) {
  box(context, '#484847', x, y, 24, 24);
  for (const [column, row] of [[0, 0], [12, 0], [0, 12], [12, 12]]) {
    const left = x + column;
    const top = y + row;
    box(context, '#777775', left, top, 11, 11);
    box(context, '#b7b7b1', left + 1, top + 1, 9, 8);
    box(context, '#eaeae0', left + 2, top + 2, 7, 6);
    box(context, '#faf9ee', left + 2, top + 2, 7, 2);
    box(context, '#8b8b84', left + 2, top + 8, 7, 2);
    box(context, '#565654', left + 9, top + 3, 2, 8);
  }
}

function drawWater(context, x, y, variant) {
  box(context, '#203dbb', x, y, 24, 24);
  for (let row = 0; row < 6; row++) {
    for (let column = 0; column < 3; column++) {
      const shift = (row * 3 + column + variant) % 4;
      const left = x + column * 8 + shift;
      const top = y + row * 4;
      box(context, '#3864df', left, top, 5, 2);
      box(context, '#829fff', left + 1, top + 1, 3, 1);
      box(context, '#b8cfff', left + 3, top + 2, 2, 1);
    }
  }
}

function drawIce(context, x, y, variant) {
  box(context, '#526c80', x, y, 24, 24);
  box(context, '#9abcd0', x, y, 24, 1);
  box(context, '#759bad', x + 1, y + 1, 22, 21);
  box(context, '#cee4e6', x + variant, y + 5, 7, 1);
  box(context, '#cee4e6', x + 7 + variant, y + 6, 4, 1);
  box(context, '#b3d3da', x + 13, y + 16 + variant, 8, 1);
  box(context, '#b3d3da', x + 11, y + 15 + variant, 3, 1);
}

export function drawTanksTerrain(context, game) {
  const background = FIELD_COLORS[game.stage?.theme] ?? FIELD_COLOR;
  box(context, background, 0, 0, game.width * TILE_SIZE, game.height * TILE_SIZE);
  for (let row = 0; row < game.height; row++) {
    for (let column = 0; column < game.width; column++) {
      const x = column * TILE_SIZE;
      const y = row * TILE_SIZE;
      const variant = (column * 17 + row * 13 + column * row * 3) % 5;
      const tile = game.tiles[row][column];
      if (tile === 'K') drawBrick(context, x, y, game.bricks[row][column], background);
      if (tile === '#') drawConcrete(context, x, y);
      if (tile === 'W') drawWater(context, x, y, variant);
      if (tile === 'I') drawIce(context, x, y, variant);
      if (tile === 'F') box(context, '#121c08', x + 1, y + 1, 22, 22);
    }
  }
  for (const { x, y } of game.spawns) {
    const left = x * TILE_SIZE - 9;
    const top = y * TILE_SIZE - 9;
    box(context, '#292c20', left, top, 4, 2);
    box(context, '#292c20', left + 14, top, 4, 2);
    box(context, '#292c20', left, top + 16, 4, 2);
    box(context, '#292c20', left + 14, top + 16, 4, 2);
  }
}

export function drawTanksCanopies(context, game) {
  for (let row = 0; row < game.height; row++) {
    for (let column = 0; column < game.width; column++) {
      if (game.tiles[row][column] !== 'F') continue;
      const x = column * TILE_SIZE;
      const y = row * TILE_SIZE;
      const variant = (row * 3 + column * 7) % 3;
      for (const [left, top] of [[variant, 0], [13, variant], [8, 7], [1, 13], [14 - variant, 14]]) {
        box(context, '#2e5909', x + left, y + top + 2, 10, 7);
        box(context, '#2e5909', x + left + 2, y + top, 7, 10);
        box(context, '#5a9210', x + left + 1, y + top + 2, 8, 5);
        box(context, '#9acb18', x + left + 2, y + top + 1, 5, 3);
        box(context, '#c4df29', x + left + 4, y + top + 2, 3, 2);
        box(context, '#86b416', x + left + 1, y + top + 6, 3, 2);
        box(context, '#add01e', x + left + 6, y + top + 5, 3, 2);
        box(context, '#214106', x + left + 4, y + top + 5, 2, 2);
      }
    }
  }
}

const TANK_ART = {
  light: { width: 8, colors: ['#4c5b60', '#cdd5cf', '#fffce9', '#86979a'] },
  fast: { width: 7, colors: ['#263e64', '#86b7e1', '#f0f5ee', '#5987af'] },
  medium: { width: 9, colors: ['#435f67', '#8abbbe', '#e2eeeb', '#7eaaa8'] },
  heavy: { width: 10, colors: ['#173653', '#c6cdd1', '#e7e9dd', '#95a8b4'] },
};
const PINK_COLORS = ['#83245c', '#ee3984', '#ffcce9', '#cb427e'];
const PLAYER_COLORS = ['#916118', '#f3bf27', '#fff17b', '#d6a938'];

function drawHeavyHull(part, [shadow, face, light, treadColor], damaged) {
  for (const left of [-10, 6]) {
    const inner = left < 0 ? left + 3 : left;
    const outer = left < 0 ? left : left + 1;
    part(face, left, -10, 4, 20);
    part(light, inner, -10, 1, 20);
    for (const top of [-7, -3, 1, 5, 8]) part(shadow, outer, top, 3, 1);
    part(treadColor, outer, -10, 1, 20);
  }

  part(shadow, -6, -8, 12, 16);
  part(treadColor, -6, -5, 1, 12);
  part(treadColor, 5, -5, 1, 12);
  part(face, -6, 1, 12, 6);
  part(face, -4, -1, 8, 3);
  part(face, -5, 7, 10, 1);
  part(light, -6, 6, 12, 1);
  part(treadColor, -4, 8, 8, 1);

  part(treadColor, -1, -9, 2, 8);
  part(light, -1, -8, 1, 8);
  part(face, -2, -2, 4, 5);
  part(damaged ? '#bc6558' : light, -4, 0, 7, 5);
  part(treadColor, -3, 4, 5, 1);
  part(shadow, 0, 1, 1, 3);
}

function drawTank(context, tank, shield) {
  const x = Math.round(tank.x * TILE_SIZE);
  const y = Math.round(tank.y * TILE_SIZE);
  const player = tank.type === 'player';
  const type = player ? PLAYER_ARMOR[tank.armorTier] : tank.type;
  const { width: halfWidth, colors } = TANK_ART[type];
  const palette = player ? PLAYER_COLORS : tank.pink ? PINK_COLORS : colors;
  const [shadow, face, light, treadColor] = palette;
  function part(color, left, top, width, height) {
    if (tank.direction === 'up') box(context, color, x + left, y + top, width, height);
    if (tank.direction === 'right') box(context, color, x - top - height, y + left, height, width);
    if (tank.direction === 'down') box(context, color, x - left - width, y - top - height, width, height);
    if (tank.direction === 'left') box(context, color, x + top, y - left - width, height, width);
  }

  box(context, '#222720', x - 8, y + 1, 17, 8);
  const damaged = tank.armor === 1 && (type === 'heavy' || type === 'medium' || tank.pink);
  if (type === 'heavy') {
    drawHeavyHull(part, palette, damaged);
  } else {
    for (const left of [-halfWidth, halfWidth - 3]) {
      part(shadow, left, -8, 3, 16);
      for (let tread = -7; tread <= 7; tread += 3) part(treadColor, left, tread, 3, 1);
    }
    part(shadow, -halfWidth + 3, -7, (halfWidth - 3) * 2, 14);
    part(face, -halfWidth + 3, -6, (halfWidth - 3) * 2, 10);
    part(light, -halfWidth + 4, -6, (halfWidth - 4) * 2, 1);
    part(damaged ? '#bc6558' : light, -3, -3, 6, 5);
    part(shadow, -2, 2, 4, 2);
    part(light, -1, -10, 2, 8);
    if (type === 'medium') {
      part(face, -4, -5, 8, 2);
      part(shadow, -4, 3, 2, 3);
      part(shadow, 2, 3, 2, 3);
    }
    if (type === 'fast') {
      part(light, -3, 3, 6, 2);
      part(light, -5, -7, 2, 2);
      part(light, 3, -7, 2, 2);
    }
  }
  if (shield) {
    for (const offset of [-10, 9]) {
      box(context, '#94d1cc', x + offset, y - 6, 1, 12);
      box(context, '#94d1cc', x - 6, y + offset, 12, 1);
    }
  }
}

function drawBase(context, { x, y }, armor) {
  const left = (x - 0.5) * TILE_SIZE;
  const top = (y - 0.5) * TILE_SIZE;
  box(context, '#101010', left, top, 24, 24);
  if (armor === 0) {
    box(context, '#623c36', left + 4, top + 17, 16, 5);
    box(context, '#3c2929', left + 8, top + 12, 8, 4);
    return;
  }
  for (const [column, row, width, height, color] of [
    [1, 3, 2, 7, '#a9a9a5'], [3, 5, 3, 8, '#9b9d99'], [5, 8, 3, 8, '#797b77'],
    [7, 10, 3, 8, '#a4a5a0'], [2, 5, 1, 4, '#dad9d2'], [4, 8, 2, 3, '#bfbeb6'],
    [5, 11, 2, 2, '#b34d3a'], [7, 13, 2, 2, '#a34535'],
  ]) {
    box(context, color, left + column, top + row, width, height);
    box(context, color, left + 24 - column - width, top + row, width, height);
  }
  box(context, '#9c9c95', left + 9, top + 10, 6, 9);
  box(context, '#c8c7bc', left + 10, top + 12, 3, 4);
  box(context, '#b6b7b0', left + 10, top + 6, 5, 5);
  box(context, '#222222', left + 13, top + 7, 1, 1);
  box(context, '#c76444', left + 15, top + 8, 2, 1);
  box(context, '#8d8e87', left + 10, top + 19, 4, 2);
  box(context, '#8d8e87', left + 8, top + 21, 8, 2);
}

export function drawTanksActors(context, game) {
  drawBase(context, game.base, game.baseArmor);
  if (game.player) {
    const shield = game.shield > 2 || (game.shield > 0 && Math.floor(game.clock * 8) % 2 === 0);
    drawTank(context, game.player, shield);
  }
  for (const enemy of game.enemies) drawTank(context, enemy);
}

const BONUS_ART = {
  weapon: { frame: '#8299ba', ink: '#ffe986', dark: '#233553', rows: [8, 8, 127, 62, 28, 54, 34] },
  armor: { frame: '#bdc1bc', ink: '#eaf1e8', dark: '#35413d', rows: [62, 65, 93, 65, 93, 65, 62] },
  shield: { frame: '#5499b2', ink: '#acecff', dark: '#1a3f53', rows: [62, 65, 73, 85, 65, 34, 28] },
  wipe: { frame: '#cf7869', ink: '#ffc392', dark: '#582735', rows: [2, 20, 56, 124, 124, 124, 56] },
  repair: { frame: '#e1a25d', ink: '#fff0bb', dark: '#604324', rows: [5, 7, 14, 28, 56, 112, 32] },
  freeze: { frame: '#86b8d4', ink: '#deffff', dark: '#274c63', rows: [42, 28, 8, 127, 8, 28, 42] },
};

function drawBonus(context, bonus, clock) {
  const x = bonus.x * TILE_SIZE;
  const y = bonus.y * TILE_SIZE;
  const { frame, ink, dark, rows } = BONUS_ART[bonus.type];
  const dim = bonus.expiresAt - clock < 3 && Math.floor(clock * 6) % 2 === 0;
  box(context, frame, x - 9, y - 9, 18, 18);
  box(context, dark, x - 7, y - 7, 14, 14);
  for (const [row, bits] of rows.entries()) {
    for (let column = 0; column < 7; column++) {
      if (bits & (64 >> column)) box(context, dim ? frame : ink, x - 7 + column * 2, y - 7 + row * 2, 2, 2);
    }
  }
}

function drawImpact(context, x, y, progress) {
  const spread = Math.round(3 + 5 * progress);
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const left = x + dx * spread - 1;
    const top = y + dy * spread - 1;
    box(context, '#a22f67', left, top, 3, 3);
    box(context, '#efe2e8', left + dx, top + dy, 2, 2);
  }
  const half = progress < 0.5 ? 3 : 2;
  box(context, '#df4738', x - half, y - half, half * 2, half * 2);
  box(context, '#fff4e6', x - 1, y - half - 1, 2, half * 2 + 2);
  box(context, '#fff4e6', x - half - 1, y - 1, half * 2 + 2, 2);
}

function drawBlast(context, x, y, progress) {
  if (progress < 0.25) {
    drawImpact(context, x, y, progress * 4);
    return;
  }
  const dissipating = progress > 0.73;
  const radius = Math.round(dissipating ? 17 - (progress - 0.73) * 19 : 7 + (progress - 0.25) * 21);
  const edge = dissipating ? '#69465c' : '#942965';
  const smoke = dissipating ? '#af8ba3' : '#f0e3e7';
  for (const [dx, dy, size] of [[-0.54, -0.39, 0.41], [0.13, -0.57, 0.47], [0.53, -0.18, 0.41], [0.43, 0.48, 0.46], [-0.25, 0.55, 0.43], [-0.61, 0.16, 0.37]]) {
    const cx = x + Math.round(dx * radius);
    const cy = y + Math.round(dy * radius);
    const half = Math.round(radius * size);
    box(context, edge, cx - half, cy - half + 2, half * 2, half * 2 - 3);
    box(context, edge, cx - half + 2, cy - half, half * 2 - 3, half * 2);
    box(context, smoke, cx - half + 2, cy - half + 2, half * 2 - 5, half * 2 - 5);
    box(context, edge, cx + half - 3, cy + 1, 2, 2);
  }
  const glow = Math.max(2, Math.round(radius * (0.54 - progress * 0.29)));
  box(context, dissipating ? '#a7474b' : '#df392f', x - glow, y - glow, glow * 2, glow * 2);
  box(context, '#ffc6ae', x - 2, y - 1, 4, 2);
  for (const [dx, dy] of [[-1, -0.65], [0.7, -0.9], [1, 0.58], [-0.63, 1]]) {
    box(context, smoke, x + Math.round(dx * (radius + 3)), y + Math.round(dy * (radius + 3)), 2, 2);
  }
}

const SCORE_DIGITS = [
  [7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1],
  [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 2, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7],
];

function drawScore(context, points, x, y, game, progress) {
  const digits = String(points);
  const width = digits.length * 8 - 2;
  const left = Math.max(2, Math.min(game.width * TILE_SIZE - width - 2, x - width / 2));
  const top = Math.max(2, Math.min(game.height * TILE_SIZE - 12, y - 5 - Math.round(progress * 4)));
  for (const [offset, color] of [[1, '#19151b'], [0, '#fff8ec']]) {
    for (let i = 0; i < digits.length; i++) {
      for (const [row, bits] of SCORE_DIGITS[digits[i]].entries()) {
        for (let column = 0; column < 3; column++) {
          if (bits & (4 >> column)) box(context, color, left + i * 8 + column * 2 + offset, top + row * 2 + offset, 2, 2);
        }
      }
    }
  }
}

export function drawTanksEffects(context, game) {
  if (game.bonus) drawBonus(context, game.bonus, game.clock);
  for (const shell of game.shells) {
    const x = Math.round(shell.x * TILE_SIZE);
    const y = Math.round(shell.y * TILE_SIZE);
    box(context, shell.friendly ? '#9acb9a' : '#d48756', x - 1 - Math.max(0, shell.dx * 4), y - 1 - Math.max(0, shell.dy * 4), shell.dx ? 6 : 2, shell.dy ? 6 : 2);
    box(context, '#fff2bf', x - 1, y - 1, 3, 3);
  }
  for (const effect of game.effects) {
    const x = Math.round(effect.x * TILE_SIZE);
    const y = Math.round(effect.y * TILE_SIZE);
    const progress = (game.clock - effect.at) / effect.duration;
    if (progress < 0) continue;
    if (effect.type === 'score') {
      drawScore(context, effect.points, x, y, game, progress);
      continue;
    }
    if (effect.type === 'blast') {
      drawBlast(context, x, y, progress);
      continue;
    }
    if (effect.type === 'spark') {
      drawImpact(context, x, y, progress);
      continue;
    }
    const spread = Math.round(2 + progress * (effect.type === 'upgrade' ? 18 : 8));
    const color = {
      spawn: '#dbab72', brick: '#cb7853', clash: '#fff3cc', upgrade: '#ffe986',
    }[effect.type] ?? (progress < 0.4 ? '#ffd899' : '#dc784d');
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      box(context, color, x + dx * spread, y + dy * spread, 2, 2);
    }
    if (effect.type !== 'spawn' && progress < 0.45) box(context, '#fff1bd', x - 2, y - 2, 4, 4);
  }
}

export function createTanksRenderer(canvas) {
  const context = canvas.getContext('2d');
  const terrain = document.createElement('canvas');
  const canopies = document.createElement('canvas');
  let tiles;
  let version;
  return (game) => {
    if (!context) return;
    if (tiles !== game.tiles) {
      terrain.width = canopies.width = canvas.width;
      terrain.height = canopies.height = canvas.height;
      drawTanksCanopies(canopies.getContext('2d'), game);
    }
    if (tiles !== game.tiles || version !== game.terrainVersion) {
      drawTanksTerrain(terrain.getContext('2d'), game);
      tiles = game.tiles;
      version = game.terrainVersion;
    }
    context.drawImage(terrain, 0, 0);
    drawTanksActors(context, game);
    context.drawImage(canopies, 0, 0);
    drawTanksEffects(context, game);
  };
}
