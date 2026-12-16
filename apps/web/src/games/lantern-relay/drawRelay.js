import { COLUMNS, MAX_CHARGE, REEFS, ROWS, relayDestinations, relaySweepers } from './relayEngine.js';

const TILE = 23;
const LEFT = 14;
const TOP = 12;
export const WIDTH = LEFT * 2 + COLUMNS * TILE;
export const HEIGHT = TOP + ROWS * TILE + 26;

function origin([x, y]) {
  return [LEFT + x * TILE, TOP + y * TILE];
}

export function drawRelay(context, game) {
  const box = (color, x, y, w, h) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
  box('#10121d', 0, 0, WIDTH, HEIGHT);
  box('#405161', LEFT - 2, TOP - 2, COLUMNS * TILE + 4, ROWS * TILE + 4);
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLUMNS; col += 1) {
      const [x, y] = origin([col, row]);
      const ripple = (row * 19 + col * 7) % 13;
      box((col + row) % 2 ? '#17313c' : '#183541', x, y, TILE, TILE);
      box('#214451', x + 4 + ripple, y + 6, 3, 1);
      box('#132a34', x + 13 - ripple, y + 16, 4, 1);
    }
  }

  for (const reef of REEFS) {
    const [x, y] = origin(reef);
    box('#10262c', x, y, TILE, TILE);
    box('#293d43', x + 2, y + 5, 18, 13);
    box('#3b5052', x + 5, y + 3, 12, 3);
    box('#475f58', x + 6, y + 6, 8, 2);
    box('#1a2a35', x + 4, y + 18, 14, 2);
    box('#557961', x + 4, y + 10, 2, 5);
    box('#355246', x + 16, y + 8, 2, 4);
  }

  const { spark, lantern } = relayDestinations(game);
  const [lanternX, lanternY] = origin(lantern);
  const warm = game.energy ? '#ffcf72' : '#94725a';
  box(game.energy ? '#66514a' : '#31434a', lanternX + 2, lanternY + 2, 19, 19);
  box('#24252e', lanternX + 5, lanternY + 18, 13, 2);
  box(warm, lanternX + 7, lanternY + 6, 9, 12);
  box('#24252e', lanternX + 5, lanternY + 5, 13, 2);
  box('#24252e', lanternX + 10, lanternY + 7, 3, 9);
  box(warm, lanternX + 10, lanternY + 3, 3, 2);

  if (!game.energy) {
    const [x, y] = origin(spark);
    box('#295d5c', x + 3, y + 5, 17, 13);
    box('#48ad89', x + 6, y + 8, 11, 7);
    box('#88f4a1', x + 8, y + 5, 7, 13);
    box('#f0ffd0', x + 10, y + 9, 3, 5);
    box('#9ef2b0', x + 4, y + 3, 2, 2);
    box('#9ef2b0', x + 18, y + 17, 2, 2);
  }

  for (const incoming of relaySweepers(game.turn + 1, game.delivered)) {
    const [x, y] = origin(incoming);
    box('#e28172', x + 2, y + 3, 19, 1);
    box('#e28172', x + 2, y + 19, 19, 1);
    box('#e28172', x + 2, y + 4, 1, 15);
    box('#e28172', x + 20, y + 4, 1, 15);
    box('#e28172', x + 11, y + 10, 1, 3);
    box('#e28172', x + 11, y + 14, 1, 1);
  }
  for (const sweeper of relaySweepers(game.turn, game.delivered)) {
    const [x, y] = origin(sweeper);
    box('#702d49', x + 3, y + 7, 17, 10);
    box('#d45863', x + 5, y + 6, 13, 9);
    box('#ff917b', x + 7, y + 5, 9, 5);
    box('#ffe3ac', x + 8, y + 8, 3, 2);
    box('#ffe3ac', x + 13, y + 8, 3, 2);
    box('#a94859', x + 3, y + 16, 4, 2);
    box('#a94859', x + 16, y + 16, 4, 2);
  }

  const [x, y] = origin(game.player);
  box('#12232d', x + 3, y + 18, 17, 3);
  box('#2c7885', x + 4, y + 10, 15, 8);
  box('#489fac', x + 6, y + 15, 11, 4);
  box('#7ac5bc', x + 7, y + 6, 9, 8);
  box('#c7ecce', x + 8, y + 5, 7, 2);
  box('#123044', x + 8, y + 9, 7, 3);
  box('#ffd881', x + 10, y + 9, 3, 2);
  if (game.energy) {
    box('#5ab690', x + 16, y + 12, 5, 6);
    box('#e4ffbb', x + 17, y + 13, 3, 4);
  }

  for (let i = 0; i < 3; i += 1) {
    const pipX = 18 + i * 13;
    const color = i < game.lives ? '#ee867b' : '#472c3f';
    box(color, pipX, 207, 8, 4);
    box(color, pipX + 2, 205, 4, 8);
  }
  for (let i = 0; i < MAX_CHARGE; i += 1) {
    const color = i < game.energy ? (game.energy < 5 ? '#ffb46e' : '#82e0a7') : '#253d48';
    box(color, WIDTH - 128 + i * 7, 205, 5, 7);
  }
}
