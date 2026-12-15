import assert from 'node:assert/strict';
import test from 'node:test';
import { COLUMNS, ROWS, clearAndSettle, createFoundry, fallInterval, landingRow, stepFoundry } from './prismEngine.js';

const emptyBoard = () => Array.from({ length: ROWS }, () => Array(COLUMNS).fill(0));
const inOrder = () => .999;

test('the board is 10 by 20 and each bag contains the seven distinct tetrominoes', () => {
  let game = createFoundry(inOrder);
  assert.equal(game.board.length, 20);
  assert.ok(game.board.every(row => row.length === 10));
  const shapes = [
    ['1111'],
    ['11', '11'],
    ['010', '111'],
    ['011', '110'],
    ['110', '011'],
    ['100', '111'],
    ['001', '111'],
  ];
  for (let bag = 0; bag < 2; bag++) {
    for (const shape of shapes) {
      const { cells } = game.piece;
      const top = Math.min(...cells.map(([, y]) => y));
      const expected = shape.flatMap((row, y) => [...row].flatMap((filled, x) => filled === '1' ? [[x, y]] : []));
      assert.deepEqual(cells.map(([x, y]) => [x, y - top]), expected);
      game = stepFoundry({ ...game, board: emptyBoard() }, 'drop', inOrder);
    }
  }
});

test('gravity holds steady for eight cleared rows and has a lower speed limit', () => {
  assert.deepEqual([0, 7, 8, 16, 32, 200].map(fallInterval), [950, 950, 890, 830, 710, 300]);
});

test('hard drop locks a piece, awards two points, and consumes the preview', () => {
  const game = createFoundry(inOrder);
  assert.equal(landingRow(game.board, game.piece), ROWS - 2);
  const dropped = stepFoundry(game, 'drop', () => 0.8);
  assert.equal(dropped.score, 2);
  assert.equal(dropped.board.flat().filter(Boolean).length, 4);
  assert.deepEqual(dropped.piece, game.next);
  assert.equal(game.board.flat().filter(Boolean).length, 0);
});

test('rotation keeps the piece on the board against the right wall', () => {
  let game = stepFoundry(createFoundry(inOrder), 'rotate');
  for (let i = 0; i < 10; i += 1) game = stepFoundry(game, 'right');
  const rotated = stepFoundry(game, 'rotate');
  assert.notDeepEqual(rotated.piece.cells, game.piece.cells);
  assert.ok(rotated.piece.cells.every(([x]) => x + rotated.piece.x >= 0 && x + rotated.piece.x < COLUMNS));
  const square = stepFoundry(createFoundry(inOrder), 'drop', inOrder);
  assert.equal(stepFoundry(square, 'rotate'), square);
});

test('reserve stores the initial shape and can swap again after a piece is locked', () => {
  const start = createFoundry(inOrder);
  const moved = stepFoundry(stepFoundry(start, 'rotate'), 'right');
  const reserved = stepFoundry(moved, 'reserve', inOrder);
  assert.deepEqual(reserved.reserve, start.piece);
  assert.equal(reserved.piece, start.next);
  assert.equal(reserved.next.kind, 2);
  assert.deepEqual(reserved.bag, start.bag.slice(1));
  assert.equal(reserved.score, 0);
  assert.equal(reserved.board, start.board);
  assert.equal(stepFoundry(reserved, 'reserve', inOrder), reserved);

  const placed = stepFoundry(reserved, 'drop', inOrder);
  const swapped = stepFoundry(placed, 'reserve', inOrder);
  assert.equal(placed.reservedThisTurn, false);
  assert.deepEqual(swapped.piece, start.piece);
  assert.equal(swapped.reserve.kind, 2);
  assert.equal(swapped.next, placed.next);
  assert.equal(swapped.bag, placed.bag);
  assert.equal(swapped.score, placed.score);
  assert.equal(swapped.reservedThisTurn, true);
});

test('reserve keeps the current piece when the replacement spawn is occupied', () => {
  let game = createFoundry(inOrder);
  for (let i = 0; i < 4; i += 1) game = stepFoundry(game, 'down');
  game.board[0][4] = 1;
  assert.equal(stepFoundry(game, 'reserve', inOrder), game);
});

test('column settlement creates a second scored clear when gaps realign', () => {
  const board = createFoundry().board;
  board[ROWS - 1].fill(1);
  board[ROWS - 2].forEach((_, x) => { board[ROWS - 2 - (x % 2)][x] = 2; });
  const result = clearAndSettle(board);
  assert.deepEqual([result.lines, result.chain, result.bonus], [2, 2, 240]);
  assert.ok(result.board.every(row => row.every(value => value === 0)));
});

test('a blocked spawn ends the run and preserves the final score', () => {
  let game = createFoundry(inOrder);
  let placements = 0;
  while (!game.over && placements < ROWS) {
    game = stepFoundry(game, 'drop', inOrder);
    placements += 1;
  }
  assert.equal(game.over, true);
  assert.equal(game.score, placements * 2);
  assert.equal(stepFoundry(game, 'drop'), game);
});
