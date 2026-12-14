const POINTS = [0, 15, 30, 40];
const GAMES_PER_SET = 4;
const SETS_PER_MATCH = 2;

export function createTennisScore(firstServer = 1) {
  return { points: [0, 0], games: [0, 0], sets: [0, 0], gameServer: firstServer, lastSet: null, winner: null };
}

export const isTiebreak = ({ games }) => games[0] === GAMES_PER_SET - 1 && games[0] === games[1];

export function servingSide(score) {
  const served = score.points[0] + score.points[1];
  return isTiebreak(score) ? (score.gameServer + Math.ceil(served / 2)) % 2 : score.gameServer;
}

export function visiblePoints(score, side) {
  const points = score.points[side];
  if (isTiebreak(score)) return points;
  return points > 3 ? 'ad' : POINTS[points];
}

export function recordTennisPoint(score, side) {
  if (score.winner !== null) return null;

  const other = 1 - side;
  const tiebreak = isTiebreak(score);
  score.points[side] += 1;
  if (!tiebreak && score.points[side] === 4 && score.points[other] === 4) score.points = [3, 3];
  if (score.points[side] < (tiebreak ? 7 : 4) || score.points[side] - score.points[other] < 2) return 'point';

  score.points = [0, 0];
  score.gameServer = 1 - score.gameServer;
  score.games[side] += 1;
  if (score.games[side] < GAMES_PER_SET) return 'game';

  score.lastSet = score.games;
  score.sets[side] += 1;
  if (score.sets[side] < SETS_PER_MATCH) {
    score.games = [0, 0];
    return 'set';
  }
  score.winner = side;
  return 'match';
}
