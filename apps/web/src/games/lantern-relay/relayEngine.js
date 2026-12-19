export const COLUMNS = 13;
export const ROWS = 8;
export const MAX_CHARGE = 16;
export const DIRECTIONS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], wait: [0, 0] };

const HOME = [1, 3];
const SPARKS = [[2, 3], [10, 1], [3, 6], [11, 3], [5, 0]];
const LANTERNS = [[6, 3], [9, 5], [11, 6], [5, 5], [9, 2]];
const TRACKS = [
  [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2]],
  [[7, 4], [8, 4], [9, 4], [10, 4], [11, 4]],
  [[7, 7], [8, 7], [9, 7], [10, 7], [11, 7]],
];
export const REEFS = [[0, 0], [0, 1], [0, 6], [0, 7], [3, 0], [4, 0], [3, 1], [4, 1],
  [4, 4], [5, 4], [4, 5], [7, 1], [7, 2], [8, 0], [8, 1], [8, 5], [8, 6],
  [10, 0], [11, 0], [12, 0], [12, 1], [12, 6], [12, 7], [1, 7], [2, 7], [6, 7]];
const sameTile = ([x, y], [otherX, otherY]) => x === otherX && y === otherY;

export function createRelay() {
  return { player: HOME, turn: 0, delivered: 0, energy: 0, lives: 3, score: 0, cue: null };
}

export function relayDestinations({ delivered }) {
  return { spark: SPARKS[delivered % SPARKS.length], lantern: LANTERNS[delivered % LANTERNS.length] };
}

export function relaySweepers(turn, delivered) {
  const tracks = TRACKS.slice(0, Math.min(TRACKS.length, 1 + Math.floor(delivered / 2)));
  return tracks.map((track, index) => {
    const period = (track.length - 1) * 2;
    const progress = (turn + index * 3) % period;
    return track[Math.min(progress, period - progress)];
  });
}

export function stepRelay(game, direction) {
  const offset = DIRECTIONS[direction];
  if (!game.lives || !offset) return game;
  const player = [game.player[0] + offset[0], game.player[1] + offset[1]];
  const [x, y] = player;
  if (x < 0 || x >= COLUMNS || y < 0 || y >= ROWS || REEFS.some(reef => sameTile(reef, player))) return game;

  const turn = game.turn + 1;
  const activeSweepers = relaySweepers(game.turn, game.delivered);
  const comingSweepers = relaySweepers(turn, game.delivered);
  if ([...activeSweepers, ...comingSweepers].some(sweeper => sameTile(sweeper, player))) {
    return { ...game, player: HOME, energy: 0, lives: game.lives - 1, turn, cue: 'hit' };
  }

  const { spark, lantern } = relayDestinations(game);
  if (game.energy && sameTile(lantern, player)) {
    return {
      ...game, player, turn, delivered: game.delivered + 1, energy: 0,
      score: game.score + 10 + game.energy - 1, cue: 'light',
    };
  }
  if (!game.energy && sameTile(spark, player)) {
    return { ...game, player, turn, energy: MAX_CHARGE, cue: 'gather' };
  }
  const energy = Math.max(0, game.energy - 1);
  const cue = game.energy === 1 ? 'fade' : direction === 'wait' ? 'wait' : null;
  return { ...game, player, turn, energy, cue };
}
