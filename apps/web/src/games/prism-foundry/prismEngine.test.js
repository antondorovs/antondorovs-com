import assert from 'node:assert/strict';
import test from 'node:test';
import { COLUMNS, ROWS, clearAndSettle, createFoundry, landingRow, stepFoundry } from './prismEngine.js';

test('hard drop locks a piece, awards two points, and consumes the preview', () => {
  const game = createFoundry(() => 0);
  assert.equal(landingRow(game.board, game.piece), ROWS - 2);
  const dropped = stepFoundry(game, 'drop', () => 0.8);
  assert.equal(dropped.score, 2);
  assert.equal(dropped.board.flat().filter(Boolean).length, 2);
  assert.deepEqual(dropped.piece, game.next);
  assert.equal(game.board.flat().filter(Boolean).length, 0);
});

test('rotation keeps the piece on the board against the right wall', () => {
  let game = createFoundry(() => 0);
  for (let i = 0; i < 10; i += 1) game = stepFoundry(game, 'right');
  const rotated = stepFoundry(game, 'rotate');
  assert.notDeepEqual(rotated.piece.cells, game.piece.cells);
  assert.ok(rotated.piece.cells.every(([x]) => x + rotated.piece.x < COLUMNS));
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
  let game = createFoundry(() => 0);
  for (let n = 0; n < 7; n += 1) game = stepFoundry(game, 'drop', () => 0);
  assert.equal(game.over, true);
  assert.equal(game.score, 14);
  assert.equal(stepFoundry(game, 'drop'), game);
});
