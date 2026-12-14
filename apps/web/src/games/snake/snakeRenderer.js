import { SNAKE_FIELD } from './snakeEngine.js';

const CELL = 32;
const BODY_HALF = CELL / 2;
const BODY_RADIUS = 10.5;
const HEAD_RADIUS = 14;
const HEAD_SCALE = 0.9;
const TAIL_EXTENSION = 4;
const PICKUP_SIZE = 36;
export const BOARD_SIZE = CELL * (SNAKE_FIELD.right + 2);

const FIELD_LEFT = SNAKE_FIELD.left * CELL;
const FIELD_RIGHT = (SNAKE_FIELD.right + 1) * CELL;
const FIELD_TOP = SNAKE_FIELD.top * CELL;
const FIELD_BOTTOM = (SNAKE_FIELD.bottom + 1) * CELL;

const HEAD_ANGLE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

const BODY_COLORS = [
  { shadow: [13, 107, 178], base: [23, 198, 231], light: [102, 234, 248] },
  { shadow: [60, 33, 142], base: [135, 76, 228], light: [177, 123, 245] },
];
const BAND_EDGE = { shadow: [18, 40, 115], base: [29, 65, 161], light: [71, 119, 221] };
const SCALE_TONES = [0.95, 1.035, 1.06, 0.985];

const COIN_COLORS = {
  2: { light: '#a5fbff', mid: '#20dff8', shade: '#138dca', glow: '#53e9fcc0', outline: '#c4ffff', text: '#073451' },
  3: { light: '#ffe1ff', mid: '#db84ff', shade: '#a244df', glow: '#e797ffca', outline: '#fed2ff', text: '#421351' },
  4: { light: '#88abff', mid: '#3a64e7', shade: '#1a369e', glow: '#648bffc4', outline: '#b1c9ff', text: '#f0f5ff' },
};

const FRUIT_STYLES = {
  apple: {
    shape: 'M0 -5 C-5 -9 -13 -8 -15.5 -1.5 C-18 4.5 -13 14.8 -6 16 Q-2.8 16.7 0 15.4 Q3.5 16.8 7 15.5 C13.5 13.4 17.5 5.1 15.5 -1.5 C13.5 -8 5 -9 0 -5 Z',
    colors: ['#ffb174', '#ff6854', '#f93352', '#a8234a'],
    glow: '#ff694c9e',
  },
  pear: {
    shape: 'M0 -12 C5 -12 6 -6 8 -2 C12 3 15 6 13 11 C11 15 6 17 0 17 C-8 17 -13 13 -13 8 C-13 4 -10 0 -7 -3 C-5 -7 -4 -12 0 -12 Z',
    colors: ['#f8ee90', '#cfe34c', '#85bb3f', '#38714e'],
    glow: '#b6e75b94',
  },
  strawberry: {
    shape: 'M0 -8 C-9 -12 -16 -7 -15.5 0 C-14 7 -6 15 0 17 C6 15 14 7 15.5 0 C16 -7 9 -12 0 -8 Z',
    colors: ['#ffb48b', '#ff6680', '#e83463', '#9e184a'],
    glow: '#ff59858c',
  },
  orange: {
    shape: 'M0 -11 C9 -11 15 -6 15 2 C15 11 9 16 0 16 C-9 16 -15 11 -15 2 C-15 -6 -9 -11 0 -11 Z',
    colors: ['#ffe088', '#ffa83f', '#fb7724', '#ba401d'],
    glow: '#ff9f428e',
  },
};

function mixColor(from, to, amount) {
  return from.map((channel, index) => Math.round(channel + (to[index] - channel) * amount));
}

function bodyShade(palette, cross, radius) {
  const height = Math.min(1, Math.max(0, (cross / radius + 1) / 2));
  if (height < 0.46) return mixColor(palette.shadow, palette.base, height / 0.46);
  if (height < 0.78) return mixColor(palette.base, palette.light, (height - 0.46) / 0.32);
  return mixColor(palette.light, palette.base, (height - 0.78) / 0.22 * 0.52);
}

function makeCanvas(size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  return canvas;
}

function pixelate(sprite) {
  const sample = makeCanvas(sprite.width / 2);
  sample.getContext('2d').drawImage(sprite, 0, 0, sample.width, sample.height);
  const output = makeCanvas(sprite.width);
  const context = output.getContext('2d');
  context.imageSmoothingEnabled = false;
  context.drawImage(sample, 0, 0, output.width, output.height);
  return output;
}

function oval(context, x, y, width, height, color, tilt = 0) {
  context.beginPath();
  context.ellipse(x, y, width, height, tilt, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}

function drawEye(context, x, y) {
  const width = 5.25;
  const height = 4.85;
  oval(context, x, y, width + 1.25, height + 1.1, '#aefff8');
  oval(context, x, y, width + 0.55, height + 0.5, '#277bbe');
  const iris = context.createLinearGradient(x, y - height, x, y + height);
  iris.addColorStop(0, '#07132e');
  iris.addColorStop(0.55, '#091937');
  iris.addColorStop(1, '#28a0db');
  oval(context, x, y, width, height, iris);
  oval(context, x + 1.15, y - 1.4, 1.85, 1.65, '#fbffff');
  oval(context, x - 2, y - 0.35, 0.8, 0.8, '#b8faff');
  oval(context, x + 0.6, y + 3, 1.75, 0.65, '#64d9fc', -0.12);
}

function createHead(attached) {
  const canvas = makeCanvas(52);
  const context = canvas.getContext('2d');
  context.translate(canvas.width / 2, canvas.height / 2);
  const anchorX = attached ? -BODY_HALF : 0;
  context.translate(anchorX, 0);
  context.scale(HEAD_SCALE, HEAD_SCALE);
  context.translate(-anchorX, 0);
  const neckRadius = BODY_RADIUS / HEAD_SCALE;

  const outline = new Path2D();
  outline.moveTo(-9, -12.9);
  outline.bezierCurveTo(-3, -HEAD_RADIUS, 5, -HEAD_RADIUS, 10.6, -12.25);
  outline.bezierCurveTo(16.35, -10.35, 20.1, -6, 20.1, 0);
  outline.bezierCurveTo(20.1, 6, 16.35, 10.35, 10.6, 12.25);
  outline.bezierCurveTo(5, HEAD_RADIUS, -3, HEAD_RADIUS, -9, 12.9);
  if (attached) {
    outline.quadraticCurveTo(-14, neckRadius, -18, neckRadius);
    outline.lineTo(-18, -neckRadius);
  } else {
    outline.bezierCurveTo(-15, 12, -19, 8.3, -19, 0);
    outline.bezierCurveTo(-19, -8.3, -15, -12, -9, -12.9);
  }
  outline.closePath();

  const skin = context.createLinearGradient(0, -HEAD_RADIUS, 0, HEAD_RADIUS);
  for (const height of [1, 0.78, 0.46, 0]) {
    const color = bodyShade(BODY_COLORS[0], (height * 2 - 1) * HEAD_RADIUS, HEAD_RADIUS);
    skin.addColorStop(1 - height, `rgb(${color.join(' ')})`);
  }
  context.fillStyle = skin;
  context.fill(outline);
  context.save();
  context.clip(outline);
  if (attached) {
    const neck = context.createLinearGradient(-18, 0, -12, 0);
    neck.addColorStop(0, '#874ce4');
    neck.addColorStop(1, '#874ce400');
    context.fillStyle = neck;
    context.fillRect(-18, -neckRadius, 6, neckRadius * 2);
  }
  const faceLight = context.createRadialGradient(10, 0, 2, 10, 0, 20);
  faceLight.addColorStop(0, '#9efff3ab');
  faceLight.addColorStop(1, '#2ce3ed00');
  context.fillStyle = faceLight;
  context.fillRect(-HEAD_RADIUS, -HEAD_RADIUS, 36, HEAD_RADIUS * 2);
  context.fillStyle = '#96fcf13d';
  context.fillRect(-8, -5, 5, 3);
  context.fillRect(-3, -3, 4, 3);
  context.fillRect(-8, 1, 4, 3);
  context.fillStyle = '#278abe43';
  context.fillRect(-3, 2, 4, 3);
  drawEye(context, 6.4, -6.9);
  drawEye(context, 6.4, 6.9);
  oval(context, 12.7, -8, 1.55, 0.8, '#b6fff77a', 0.4);
  oval(context, 12.7, 8, 1.55, 0.8, '#b6fff77a', -0.4);
  oval(context, 15.05, -2.55, 0.65, 0.68, '#216783');
  oval(context, 15.05, 2.55, 0.65, 0.68, '#216783');
  context.beginPath();
  context.moveTo(13.55, -6.1);
  context.quadraticCurveTo(22.05, 0, 13.55, 6.1);
  context.lineCap = 'round';
  context.lineWidth = 1.85;
  context.strokeStyle = '#10354e';
  context.stroke();
  oval(context, 13.55, -6.1, 0.95, 0.85, '#10354e');
  oval(context, 13.55, 6.1, 0.95, 0.85, '#10354e');
  context.restore();

  context.beginPath();
  context.moveTo(18.5, 0);
  context.lineTo(22.8, 0);
  context.lineTo(25, -1.6);
  context.moveTo(22.8, 0);
  context.lineTo(25, 1.6);
  context.lineCap = 'round';
  context.lineWidth = 1.35;
  context.strokeStyle = '#ff7eae';
  context.stroke();
  return canvas;
}

function createFruit(kind, style) {
  const canvas = makeCanvas(PICKUP_SIZE);
  const context = canvas.getContext('2d');
  context.translate(PICKUP_SIZE / 2, PICKUP_SIZE / 2);

  context.strokeStyle = '#ed9c62';
  context.lineWidth = 2;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(0, -6);
  context.quadraticCurveTo(0, -10, -1.5, -15);
  context.stroke();

  const leaf = context.createLinearGradient(2, -9, 13, -17);
  leaf.addColorStop(0, '#3f9b54');
  leaf.addColorStop(1, '#b6ef67');
  context.fillStyle = leaf;
  context.beginPath();
  context.moveTo(1, -9);
  context.quadraticCurveTo(2.2, -16.8, 14, -16.5);
  context.quadraticCurveTo(11, -8, 1, -9);
  context.fill();

  const peel = context.createRadialGradient(-8, -3, 0, -4, 3, 21);
  const [light, mid, base, shade] = style.colors;
  peel.addColorStop(0, light);
  peel.addColorStop(0.4, mid);
  peel.addColorStop(0.73, base);
  peel.addColorStop(1, shade);
  context.fillStyle = peel;
  context.fill(new Path2D(style.shape));

  if (kind === 'strawberry') {
    context.fillStyle = '#8acb52';
    context.fill(new Path2D('M0 -13 L4 -9 L10 -9 L5 -5 L2 -6 L0 -3 L-3 -6 L-7 -6 L-5 -10 Z'));
    context.fillStyle = '#ffd5a4cf';
    for (const [x, y] of [[-9, -2], [-4, 1], [4, 0], [9, 3], [-8, 5], [0, 6], [4, 9], [-3, 11], [0, 13]]) {
      context.fillRect(x, y, 1.5, 1.8);
    }
  } else {
    const isPear = kind === 'pear';
    oval(context, isPear ? -5.7 : -8.8, isPear ? 2.4 : -2, 4, 2.5, '#fff0c995', -0.9);
    context.fillStyle = '#fff0b34a';
    context.fillRect(isPear ? -8 : -11, 6, 3, 2);
    context.fillRect(isPear ? -6 : -9, 9, 2, 2);
  }
  return pixelate(canvas);
}

function createCoin(multiplier, colors) {
  const sprite = makeCanvas(PICKUP_SIZE);
  const context = sprite.getContext('2d');
  const center = PICKUP_SIZE / 2;
  const surface = context.createRadialGradient(center - 5, center - 7, 0, center, center, center);
  surface.addColorStop(0, colors.light);
  surface.addColorStop(0.55, colors.mid);
  surface.addColorStop(1, colors.shade);
  oval(context, center, center, 15, 15, surface);
  context.strokeStyle = colors.outline;
  context.lineWidth = 1.65;
  context.stroke();

  const coin = pixelate(sprite);
  const label = coin.getContext('2d');
  label.font = 'bold 14px "Inter Variable", sans-serif';
  label.textAlign = 'center';
  label.textBaseline = 'middle';
  label.fillStyle = colors.text;
  label.fillText(`×${multiplier}`, center, center + 0.5);
  return coin;
}

let sprites;

function getSprites() {
  sprites ??= {
    head: createHead(false),
    attachedHead: createHead(true),
    snakeLayer: makeCanvas(BOARD_SIZE),
    fruits: Object.fromEntries(Object.entries(FRUIT_STYLES).map(([kind, style]) => [kind, createFruit(kind, style)])),
    coins: Object.fromEntries(Object.entries(COIN_COLORS).map(([multiplier, style]) => [multiplier, createCoin(multiplier, style)])),
  };
  return sprites;
}

function neighborDirection(from, to) {
  const x = to.x - from.x;
  const y = to.y - from.y;
  return { x: Math.abs(x) > 1 ? -Math.sign(x) : x, y: Math.abs(y) > 1 ? -Math.sign(y) : y };
}

const bodyTiles = new Map();

function getBodyTile(front, back, band, joinsHead) {
  const key = `${front.x},${front.y}:${back?.x},${back?.y}:${band}:${joinsHead}`;
  const cached = bodyTiles.get(key);
  if (cached) return cached;

  const margin = back ? 0 : TAIL_EXTENSION;
  const size = CELL + margin * 2;
  const tile = makeCanvas(size);
  const context = tile.getContext('2d');
  const pixels = context.createImageData(size, size);
  const turn = back ? front.x * back.y - front.y * back.x : 0;
  const cornerX = turn ? (front.x + back.x) * BODY_HALF : 0;
  const cornerY = turn ? (front.y + back.y) * BODY_HALF : 0;

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const x = column + 0.5 - BODY_HALF - margin;
      const y = row + 0.5 - BODY_HALF - margin;
      let along = BODY_HALF - x * front.x - y * front.y;
      let cross = x * front.y - y * front.x;

      // Join both edge midpoints with a quarter circle so the stripe curves with the body.
      if (turn) {
        const dx = x - cornerX;
        const dy = y - cornerY;
        const towardFront = -dx * back.x - dy * back.y;
        const towardBack = -dx * front.x - dy * front.y;
        along = Math.atan2(towardBack, towardFront) * CELL / (Math.PI / 2);
        cross = (Math.hypot(dx, dy) - BODY_HALF) * turn;
      }

      if (along < 0) continue;
      const taper = along / (CELL + TAIL_EXTENSION);
      const narrowing = taper * (0.45 + 0.55 * taper * (2 - taper));
      const radius = back ? BODY_RADIUS : BODY_RADIUS * (1 - narrowing);
      const coverage = Math.min(1, radius + 0.5 - Math.abs(cross));
      if (radius <= 0 || coverage <= 0) continue;

      const seamDistance = Math.min(joinsHead ? CELL : along, back ? CELL - along : CELL);
      const seam = Math.min(1, Math.max(0, 1.8 - seamDistance));
      const base = bodyShade(BODY_COLORS[band], cross, radius);
      const scaleColumn = Math.floor(along / 4);
      const scaleRow = Math.max(0, Math.floor((cross + BODY_RADIUS + (scaleColumn % 2) * 2) / 4));
      const shade = joinsHead && along < 4 ? 1 : SCALE_TONES[(scaleColumn + scaleRow * 3) % SCALE_TONES.length];
      const textured = base.map((channel) => Math.round(channel * shade));
      const color = seam ? mixColor(textured, bodyShade(BAND_EDGE, cross, radius), seam) : textured;
      const offset = (row * size + column) * 4;
      pixels.data.set(color, offset);
      pixels.data[offset + 3] = coverage * 255;
    }
  }

  context.putImageData(pixels, 0, 0);
  bodyTiles.set(key, tile);
  return tile;
}

export function createSnakeBackdrop(cover) {
  const canvas = makeCanvas(BOARD_SIZE);
  const context = canvas.getContext('2d');
  const horizon = 119;

  const floor = context.createLinearGradient(0, 0, 0, BOARD_SIZE);
  floor.addColorStop(0, '#0a123a');
  floor.addColorStop(horizon / BOARD_SIZE, '#111e4e');
  floor.addColorStop(0.58, '#090f31');
  floor.addColorStop(1, '#05091e');
  context.fillStyle = floor;
  context.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

  if (cover) {
    // The right end of the cover contains the mountain ridge and moon, clear of the snake.
    const cropLeft = cover.naturalWidth * 0.58;
    context.drawImage(cover, cropLeft, 0, cover.naturalWidth - cropLeft, cover.naturalHeight * 0.20,
      0, 0, BOARD_SIZE, horizon);
    const fadeStart = horizon - 46;
    const fade = context.createLinearGradient(0, fadeStart, 0, horizon);
    fade.addColorStop(0, '#111e4e00');
    fade.addColorStop(1, '#111e4e');
    context.fillStyle = fade;
    context.fillRect(0, fadeStart, BOARD_SIZE, horizon - fadeStart);
  }

  const glowY = FIELD_TOP + 58;
  const violet = context.createRadialGradient(415, glowY, 0, 415, glowY, 263);
  violet.addColorStop(0, '#7547e52d');
  violet.addColorStop(1, '#7547e500');
  context.fillStyle = violet;
  context.fillRect(0, horizon - 23, BOARD_SIZE, BOARD_SIZE - horizon + 23);

  const neon = context.createLinearGradient(FIELD_LEFT, FIELD_TOP, FIELD_RIGHT, FIELD_BOTTOM);
  neon.addColorStop(0, '#507aff86');
  neon.addColorStop(0.46, '#397cdb68');
  neon.addColorStop(1, '#8259e27f');
  context.strokeStyle = neon;
  context.beginPath();
  for (let x = FIELD_LEFT + CELL; x < FIELD_RIGHT; x += CELL) {
    context.moveTo(x + 0.5, FIELD_TOP);
    context.lineTo(x + 0.5, FIELD_BOTTOM);
  }
  for (let y = FIELD_TOP + CELL; y < FIELD_BOTTOM; y += CELL) {
    context.moveTo(FIELD_LEFT, y + 0.5);
    context.lineTo(FIELD_RIGHT, y + 0.5);
  }
  context.stroke();

  context.strokeStyle = '#5b80fa83';
  context.strokeRect(FIELD_LEFT - 0.5, FIELD_TOP - 0.5, FIELD_RIGHT - FIELD_LEFT + 1, FIELD_BOTTOM - FIELD_TOP + 1);

  for (let index = 0; index < 28; index += 1) {
    const x = FIELD_LEFT + 5 + (index * 113) % (FIELD_RIGHT - FIELD_LEFT - 10);
    const y = FIELD_TOP + 5 + (index * 137) % (FIELD_BOTTOM - FIELD_TOP - 10);
    context.fillStyle = index % 4 === 0 ? '#ca80ff4f' : '#4fbeff48';
    context.fillRect(x, y, 2, 2);
  }
  return canvas;
}

function drawSnake(context, snake, head, direction) {
  for (let index = snake.length - 1; index > 0; index -= 1) {
    const part = snake[index];
    const front = neighborDirection(part, snake[index - 1]);
    const next = snake[index + 1];
    const back = next ? neighborDirection(part, next) : null;
    const tile = getBodyTile(front, back, index % BODY_COLORS.length, index === 1);
    const margin = (tile.width - CELL) / 2;
    context.drawImage(tile, part.x * CELL - margin, part.y * CELL - margin);
  }
  context.save();
  context.translate(snake[0].x * CELL + CELL / 2, snake[0].y * CELL + CELL / 2);
  context.rotate(HEAD_ANGLE[direction ?? 'right']);
  context.drawImage(head, -head.width / 2, -head.height / 2);
  context.restore();
}

function drawFruit(context, sprite, food, glow) {
  const x = (food.x + 0.5) * CELL;
  const y = (food.y + 0.5) * CELL;
  context.save();
  context.translate(x, y + 25);
  context.scale(0.9, -0.48);
  context.globalAlpha = 0.24;
  context.filter = 'blur(2px)';
  context.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
  context.restore();

  context.save();
  context.shadowBlur = 14;
  context.shadowColor = glow;
  context.drawImage(sprite, x - sprite.width / 2, y - sprite.height / 2);
  context.restore();
}

function drawBonus(context, bonus, coin) {
  const x = (bonus.x + 0.5) * CELL;
  const y = (bonus.y + 0.5) * CELL;
  context.save();
  context.shadowBlur = 12;
  context.shadowColor = COIN_COLORS[bonus.multiplier].glow;
  context.drawImage(coin, x - coin.width / 2, y - coin.height / 2);
  context.restore();
}

export function drawSnakeGame(context, backdrop, game) {
  const { head, attachedHead, fruits, coins, snakeLayer } = getSprites();
  const snakeContext = snakeLayer.getContext('2d');
  snakeContext.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);
  drawSnake(snakeContext, game.snake, game.snake.length > 1 ? attachedHead : head, game.direction);

  context.drawImage(backdrop, 0, 0);
  if (game.food) {
    const kind = game.food.kind ?? 'apple';
    drawFruit(context, fruits[kind], game.food, FRUIT_STYLES[kind].glow);
  }
  if (game.bonus) drawBonus(context, game.bonus, coins[game.bonus.multiplier]);
  context.save();
  context.shadowBlur = 8;
  context.shadowColor = '#36baff60';
  context.drawImage(snakeLayer, 0, 0);
  context.restore();
}
