import { COLUMNS, ROWS, landingRow } from './prismEngine.js';

const SIZE = 16;
const LEFT = 12;
const TOP = 8;
const BOARD_RIGHT = LEFT + COLUMNS * SIZE;
const PANEL_LEFT = BOARD_RIGHT + 16;
const PANEL_WIDTH = 72;
export const WIDTH = PANEL_LEFT + PANEL_WIDTH + 8;
export const HEIGHT = TOP * 2 + ROWS * SIZE;
const COLORS = [
  ['#346f9d', '#5bc9fa', '#b5ecff'], // I
  ['#a38228', '#f2cf4b', '#fff2a1'], // O
  ['#863892', '#d85bf0', '#f4b6ff'], // T
  ['#407a35', '#71d75a', '#bbf9a6'], // S
  ['#a2373e', '#f45a58', '#ffaaa8'], // Z
  ['#293e91', '#426ae8', '#90a9ff'], // J
  ['#a3592d', '#f69b3c', '#ffd194'], // L
];

export function drawPrism(context, game, reserveLabel) {
  const rect = (color, x, y, w, h) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
  rect('#121925', 0, 0, WIDTH, HEIGHT);
  rect('#1a2638', 4, 3, BOARD_RIGHT + 5, HEIGHT - 6);
  rect('#394b60', LEFT - 3, TOP - 3, COLUMNS * SIZE + 6, ROWS * SIZE + 6);
  rect('#172331', LEFT, TOP, COLUMNS * SIZE, ROWS * SIZE);
  for (let x = 1; x < COLUMNS; x += 1) rect('#253449', LEFT + x * SIZE, TOP, 1, ROWS * SIZE);
  for (let y = 1; y < ROWS; y += 1) rect('#253449', LEFT, TOP + y * SIZE, COLUMNS * SIZE, 1);
  for (let row = 0; row < ROWS; row += 1) {
    const y = TOP + row * SIZE + 3;
    rect('#568d9a', 6, y, 2, 4);
    rect('#31485c', BOARD_RIGHT + 5, y, 2, 4);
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
  const preview = (piece, centerY) => {
    const xs = piece.cells.map(([x]) => x);
    const ys = piece.cells.map(([, y]) => y);
    const xOffset = PANEL_LEFT + (PANEL_WIDTH - (Math.min(...xs) + Math.max(...xs) + 1) * SIZE) / 2;
    const yOffset = centerY - (Math.min(...ys) + Math.max(...ys) + 1) * SIZE / 2;
    for (const [x, y] of piece.cells) block(xOffset + x * SIZE, yOffset + y * SIZE, piece.kind + 1);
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

  rect('#27364a', PANEL_LEFT, 18, PANEL_WIDTH, 64);
  rect('#172531', PANEL_LEFT + 3, 21, PANEL_WIDTH - 6, 58);
  preview(game.next, 50);
  rect('#26354b', PANEL_LEFT, 92, PANEL_WIDTH, 116);
  rect('#172531', PANEL_LEFT + 3, 95, PANEL_WIDTH - 6, 110);
  for (let i = 0; i < 5; i += 1) {
    rect(i < game.chain ? '#ffe6a7' : '#3b5966', PANEL_LEFT + 12 + i * 10, 107, 6, 7);
  }
  for (let i = 0; i < 7; i += 1) {
    const x = PANEL_LEFT + 13 + (i % 2) * 28;
    const y = 122 + i * 9;
    rect('#304b61', x, y, 14, 2);
    rect('#486d80', x, y, 4 + Math.min(game.lines, 10), 2);
  }
  context.fillStyle = '#b9d6e1';
  context.font = '8px "Inter Variable", sans-serif';
  context.fillText(String(game.lines).padStart(2, '0'), PANEL_LEFT + 13, 192);

  rect(game.reservedThisTurn ? '#27364a' : '#486d80', PANEL_LEFT, 220, PANEL_WIDTH, 98);
  rect('#172531', PANEL_LEFT + 3, 223, PANEL_WIDTH - 6, 92);
  if (game.reserve) preview(game.reserve, 281);
  context.fillStyle = '#b9d6e1';
  context.font = '10px sans-serif';
  context.textAlign = 'center';
  context.fillText(reserveLabel, PANEL_LEFT + PANEL_WIDTH / 2, 243, PANEL_WIDTH - 10);
  context.textAlign = 'start';
}
