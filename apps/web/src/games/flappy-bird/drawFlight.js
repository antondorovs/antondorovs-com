import { BAMBOO_RIM_HEIGHT, BAMBOO_STEM_INSET, BAMBOO_WIDTH, BIRD_X } from './flappyEngine.js';

export const PICKUP_EFFECT_SECONDS = 0.3;
const SPARKS = [[-12, -8, 2], [11, -10, 3], [7, 11, 2]];

const BIRD_COLORS = {
  d: '#182b29', h: '#ffe88a', y: '#ffca43', a: '#e39029',
  c: '#fff5ce', t: '#c56a28', o: '#f68b36', s: '#745132',
};

// The wing is drawn separately so it moves on each flap.
const BIRD = [
  '............dd......',
  '.........dddhd......',
  '.........dhyydd.....',
  '.......ddhhyhyd.....',
  '......dhyhhyycdd....',
  'dd...dhyhyyydccd....',
  'dyddddhyhyyydcddd...',
  '.dyahhyyyyyycddoodd.',
  '..dyyayyyyyccddoodd.',
  '...dyaayyyyccdaadd..',
  '....dyaayyaccctdd...',
  '.....ddaaaccttd.....',
  '.......ddttsdd......',
  '.........ddd........',
];

const WINGS = {
  raised: ['..dddd.', '.dhhhhd', 'dhchyyd', '.dhhyad', '..dyaad', '...ddd.'],
  lowered: ['..dddd.', '.dhyyad', 'dhyyadd', 'dhyadd.', '.dddd..'],
};

const FEATHER_COLORS = { d: '#263a61', w: '#fffdf3', b: '#a8edff', p: '#8794ef' };
const FEATHER = [
  '......ddd.',
  '.....dwwbd',
  '....dwwwbd',
  '...dwwbwbd',
  '..dwwbwpd.',
  '..dwbwpdd.',
  '.dwbwpd...',
  '.dbwpd....',
  '.dbpd.....',
  '.dbd......',
  'dbd.......',
  'dd........',
];

const HEART_COLORS = { d: '#4d1734', l: '#fff0df', p: '#ff829e', r: '#e94568', s: '#a82754' };
const HEART = [
  '..........',
  '.ddd..ddd.',
  'dplpddpprd',
  'dlpprppprd',
  'dppprrrrrd',
  '.dprrrrrd.',
  '.drrssssd.',
  '..drsssd..',
  '...dssd...',
  '....dd....',
  '..........',
  '..........',
];

export const PICKUP_SPRITE_WIDTH = FEATHER[0].length * 2;
export const PICKUP_SPRITE_HEIGHT = FEATHER.length * 2;

function drawPixels(context, rows, x, y, colors = BIRD_COLORS) {
  for (const [row, pixels] of rows.entries()) {
    for (let column = 0; column < pixels.length; column += 1) {
      const color = colors[pixels[column]];
      if (!color) continue;
      context.fillStyle = color;
      context.fillRect(x + 2 * column, y + 2 * row, 2, 2);
    }
  }
}

export function drawPickupSprite(context, type, x = 0, y = 0) {
  const isHeart = type === 'heart';
  drawPixels(context, isHeart ? HEART : FEATHER, x, y, isHeart ? HEART_COLORS : FEATHER_COLORS);
}

function drawPickupEffects(context, effects, reducedMotion) {
  if (reducedMotion || effects.length === 0) return;
  context.save();

  for (const { type, x, y, age } of effects) {
    const progress = age / PICKUP_EFFECT_SECONDS;
    context.globalAlpha = 0.9 * (1 - progress);
    context.fillStyle = type === 'heart' ? '#ff9fba' : '#d6f5ff';
    for (const [dx, dy, size] of SPARKS) {
      context.fillRect(Math.round(x + dx * progress), Math.round(y + dy * progress), size, size);
    }
  }
  context.restore();
}

function drawBird(context, flight) {
  context.save();
  context.translate(BIRD_X, Math.round(flight.y));
  if (flight.recoveryTime > 0) {
    context.beginPath();
    context.ellipse(0, 0, 23, 19, 0, 0, Math.PI * 2);
    context.lineWidth = 4;
    context.strokeStyle = '#784652';
    context.stroke();
    context.lineWidth = 2;
    context.strokeStyle = '#ffe6a5';
    context.stroke();
  }
  context.rotate(Math.max(-0.28, Math.min(0.9, flight.velocity / 430)));
  drawPixels(context, BIRD, -20, -14);
  if (flight.wingTime > 0.07) drawPixels(context, WINGS.raised, -13, -11);
  else drawPixels(context, WINGS.lowered, -13, 1);
  context.restore();
}

function drawBamboo(context, x, edge, height, upsideDown) {
  context.save();
  context.translate(Math.round(x), Math.round(edge));
  if (upsideDown) context.scale(1, -1);

  const inset = BAMBOO_STEM_INSET;
  const width = BAMBOO_WIDTH;
  context.fillStyle = '#13382b';
  context.fillRect(inset, 0, width - 2 * inset, height);

  context.fillStyle = '#327b37';
  context.fillRect(inset + 2, 0, width - 2 * inset - 4, height);
  context.fillStyle = '#66aa36';
  context.fillRect(15, 0, 29, height);
  context.fillStyle = '#91c747';
  context.fillRect(29, 0, 13, height);
  context.fillStyle = '#c5df63';
  context.fillRect(35, 0, 4, height);

  for (let y = BAMBOO_RIM_HEIGHT + 20; y < height; y += 43) {
    context.fillStyle = '#326632';
    context.fillRect(inset + 2, y, width - 2 * inset - 4, 3);
    context.fillStyle = '#accb54';
    context.fillRect(14, y + 3, 30, 2);
    context.fillStyle = '#257342';
    context.fillRect(9, y + 6, 3, 13);
    context.fillRect(17, y + 13, 2, 12);
    context.fillStyle = '#a4ce50';
    context.fillRect(26, y + 8, 2, 9);
    context.fillRect(32, y + 18, 2, 8);
  }

  context.fillStyle = '#13382b';
  context.fillRect(2, 0, width - 4, BAMBOO_RIM_HEIGHT);
  context.fillRect(0, 2, width, BAMBOO_RIM_HEIGHT - 4);
  context.fillStyle = '#488c42';
  context.fillRect(3, 3, width - 6, BAMBOO_RIM_HEIGHT - 6);
  context.fillStyle = '#8bb847';
  context.fillRect(12, 3, width - 18, BAMBOO_RIM_HEIGHT - 7);
  context.fillStyle = '#d5e981';
  context.fillRect(11, 3, width - 22, 2);
  context.fillRect(36, 5, 4, 4);
  context.restore();
}

export function drawFlight(context, flight, pickupEffects, reducedMotion) {
  const { width, height } = context.canvas;
  context.clearRect(0, 0, width, height);
  for (const { x, top, bottom, pickup } of flight.bamboo) {
    if (x >= width) continue;
    drawBamboo(context, x, top, top, true);
    drawBamboo(context, x, bottom, height - bottom, false);
    if (pickup && !pickup.collected) {
      drawPickupSprite(context, pickup.type,
        Math.round(x + BAMBOO_WIDTH / 2) - PICKUP_SPRITE_WIDTH / 2,
        Math.round(pickup.y) - PICKUP_SPRITE_HEIGHT / 2);
    }
  }
  drawPickupEffects(context, pickupEffects, reducedMotion);
  drawBird(context, flight);
}
