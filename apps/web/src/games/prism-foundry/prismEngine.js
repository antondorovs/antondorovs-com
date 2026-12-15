export const COLUMNS = 10;
export const ROWS = 20;

const PIECES = [
  [[0, 1], [1, 1], [2, 1], [3, 1]], // I
  [[0, 0], [1, 0], [0, 1], [1, 1]], // O
  [[1, 0], [0, 1], [1, 1], [2, 1]], // T
  [[1, 0], [2, 0], [0, 1], [1, 1]], // S
  [[0, 0], [1, 0], [1, 1], [2, 1]], // Z
  [[0, 0], [0, 1], [1, 1], [2, 1]], // J
  [[2, 0], [0, 1], [1, 1], [2, 1]], // L
];

export const fallInterval = (lines) => Math.max(300, 950 - Math.floor(lines / 8) * 60);

function spawn(kind) {
  const cells = PIECES[kind];
  const width = Math.max(...cells.map(([x]) => x)) + 1;
  return { kind, cells, x: Math.floor((COLUMNS - width) / 2), y: kind === 0 ? -1 : 0 };
}

function drawPiece(bag, random) {
  if (bag.length === 0) {
    bag = PIECES.map((_, kind) => kind);
    for (let index = bag.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));
      [bag[index], bag[other]] = [bag[other], bag[index]];
    }
  }
  return [spawn(bag[0]), bag.slice(1)];
}

export function createFoundry(random = Math.random) {
  const [piece, remaining] = drawPiece([], random);
  const [next, bag] = drawPiece(remaining, random);
  return {
    board: Array.from({ length: ROWS }, () => Array(COLUMNS).fill(0)),
    piece, next, bag, reserve: null, reservedThisTurn: false,
    score: 0,
    lines: 0,
    chain: 0,
    over: false,
  };
}

function fits(board, piece) {
  return piece.cells.every(([x, y]) => {
    const column = x + piece.x;
    const row = y + piece.y;
    return row >= 0 && row < ROWS && column >= 0 && column < COLUMNS && !board[row][column];
  });
}

export function landingRow(board, piece) {
  let y = piece.y;
  while (fits(board, { ...piece, y: y + 1 })) y += 1;
  return y;
}

export function clearAndSettle(board) {
  let lines = 0;
  let chain = 0;
  let bonus = 0;
  while (board.some(row => row.every(Boolean))) {
    const remaining = board.filter(row => !row.every(Boolean));
    const removed = ROWS - remaining.length;
    const settled = Array.from({ length: ROWS }, () => Array(COLUMNS).fill(0));
    for (let x = 0; x < COLUMNS; x += 1) {
      let target = ROWS - 1;
      for (let y = remaining.length - 1; y >= 0; y -= 1) {
        if (remaining[y][x]) settled[target--][x] = remaining[y][x];
      }
    }
    chain += 1;
    lines += removed;
    bonus += removed * removed * 80 * chain;
    board = settled;
  }
  return { board, lines, chain, bonus };
}

function settlePiece(game, random) {
  const { piece } = game;
  const board = game.board.map(row => [...row]);
  for (const [x, y] of piece.cells) board[y + piece.y][x + piece.x] = piece.kind + 1;
  const result = clearAndSettle(board);
  const [next, bag] = drawPiece(game.bag, random);
  return {
    ...game, board: result.board, piece: game.next, next, bag, reservedThisTurn: false,
    score: Math.min(1000000, game.score + 2 + result.bonus),
    lines: game.lines + result.lines, chain: result.chain,
    over: !fits(result.board, game.next),
  };
}

function reservePiece(game, random) {
  const incoming = game.reserve ?? game.next;
  if (game.reservedThisTurn || !fits(game.board, incoming)) return game;
  const [next, bag] = game.reserve ? [game.next, game.bag] : drawPiece(game.bag, random);
  return {
    ...game, piece: incoming, next, bag,
    reserve: spawn(game.piece.kind), reservedThisTurn: true,
  };
}

export function stepFoundry(game, action, random = Math.random) {
  if (game.over) return game;
  if (action === 'reserve') return reservePiece(game, random);
  const { board, piece } = game;
  if (action === 'drop') {
    return settlePiece({ ...game, piece: { ...piece, y: landingRow(board, piece) } }, random);
  }
  if (action === 'rotate') {
    if (piece.kind === 1) return game;
    const edge = piece.kind === 0 ? 3 : 2;
    const cells = piece.cells.map(([x, y]) => [edge - y, x]);
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, 1], [0, -1], [0, -2]]) {
      const rotated = { ...piece, cells, x: piece.x + dx, y: piece.y + dy };
      if (fits(board, rotated)) return { ...game, piece: rotated };
    }
    return game;
  }
  const next = {
    ...piece,
    x: piece.x + (action === 'left' ? -1 : action === 'right' ? 1 : 0),
    y: piece.y + (action === 'down' ? 1 : 0),
  };
  if (fits(board, next)) return { ...game, piece: next };
  return action === 'down' ? settlePiece(game, random) : game;
}
