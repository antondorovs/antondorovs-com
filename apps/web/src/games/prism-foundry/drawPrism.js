import { COLUMNS, ROWS, landingRow } from './prismEngine.js';

export const WIDTH = 204;
export const HEIGHT = 224;
const SIZE = 13;
const LEFT = 13;
const TOP = 21;
const COLORS = [
  ['#347f91', '#5be1d1', '#a4ffe7'],
  ['#5b53a7', '#a18aff', '#d0bdff'],
  ['#8d506e', '#f88eaa', '#ffd0db'],
  ['#996635', '#ffbc68', '#fff0a1'],
  ['#3e7371', '#8bdc80', '#d2ffa6'],
  ['#456ea6', '#78b5ff', '#c5e8ff'],
];

export function drawPrism(context, game) {
  const rect = (color, x, y, w, h) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
  rect('#121925', 0, 0, WIDTH, HEIGHT);
  rect('#1a2638', 5, 7, 123, 210);
  rect('#394b60', LEFT - 3, TOP - 3, COLUMNS * SIZE + 6, ROWS * SIZE + 6);
  rect('#172331', LEFT, TOP, COLUMNS * SIZE, ROWS * SIZE);
  for (let x = 1; x < COLUMNS; x += 1) rect('#253449', LEFT + x * SIZE, TOP, 1, ROWS * SIZE);
  for (let y = 1; y < ROWS; y += 1) rect('#253449', LEFT, TOP + y * SIZE, COLUMNS * SIZE, 1);
  for (let y = 23; y < 202; y += 13) {
    rect('#568d9a', 7, y, 2, 4);
    rect('#31485c', 122, y, 2, 4);
  }

  const block = (x, y, color, ghost = false) => {
    if (ghost) {
      rect('#446078', x + 2, y + 2, SIZE - 3, 1);
      rect('#446078', x + 2, y + SIZE - 2, SIZE - 3, 1);
      rect('#446078', x + 2, y + 2, 1, SIZE - 3);
      rect('#446078', x + SIZE - 2, y + 2, 1, SIZE - 3);
      return;
    }
    const [shadow, base, shine] = COLORS[color - 1];
    rect(shadow, x + 1, y + 1, SIZE - 1, SIZE - 1);
    rect(base, x + 2, y + 2, SIZE - 3, SIZE - 4);
    rect(shine, x + 2, y + 2, SIZE - 4, 2);
    rect('#ffffff42', x + 3, y + 4, 2, 2);
  };

  game.board.forEach((row, y) => row.forEach((color, x) => {
    if (color) block(LEFT + x * SIZE, TOP + y * SIZE, color);
  }));
  if (!game.over) {
    const landing = landingRow(game.board, game.piece);
    for (const [x, y] of game.piece.cells) {
      block(LEFT + (game.piece.x + x) * SIZE, TOP + (landing + y) * SIZE, game.piece.kind + 1, true);
    }
    for (const [x, y] of game.piece.cells) {
      block(LEFT + (game.piece.x + x) * SIZE, TOP + (game.piece.y + y) * SIZE, game.piece.kind + 1);
    }
  }

  rect('#27364a', 136, 27, 59, 58);
  rect('#172531', 139, 30, 53, 52);
  for (const [x, y] of game.next.cells) block(145 + x * SIZE, 37 + y * SIZE, game.next.kind + 1);
  rect('#26354b', 136, 94, 59, 108);
  rect('#172531', 139, 97, 53, 102);
  for (let i = 0; i < 5; i += 1) {
    rect(i < game.chain ? '#ffe6a7' : '#3b5966', 146 + i * 9, 107, 6, 7);
  }
  for (let i = 0; i < 7; i += 1) {
    const x = 144 + (i % 2) * 28;
    const y = 122 + i * 9;
    rect('#304b61', x, y, 14, 2);
    rect('#486d80', x, y, 4 + Math.min(game.lines, 10), 2);
  }
  context.fillStyle = '#b9d6e1';
  context.font = '8px "Inter Variable", sans-serif';
  context.fillText(String(game.lines).padStart(2, '0'), 146, 192);
}
