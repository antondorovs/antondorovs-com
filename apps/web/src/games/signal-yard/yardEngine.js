export const TRACK_COUNT = 3;
export const EXIT_COLUMN = 10;
export const JUNCTIONS = [
  { column: 2, upperTrack: 0 },
  { column: 4, upperTrack: 1 },
  { column: 6, upperTrack: 0 },
  { column: 8, upperTrack: 1 },
];

const MAX_SCORE = 1_000_000;
const startingTrain = { lane: 0, destination: 1 };

function advanceSeed(seed) {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  return (seed ^ (seed << 5)) >>> 0;
}

export function createYard(seed = 1) {
  return {
    seed: (seed >>> 0) || 1,
    switches: JUNCTIONS.map(() => false),
    trains: [],
    next: startingTrain,
    launchIn: 1,
    nextId: 1,
    delivered: 0,
    streak: 0,
    lives: 3,
    score: 0,
    lastArrival: null,
  };
}

export function yardTickLength(yard) {
  return Math.max(300, 740 - yard.delivered * 12);
}

export function switchJunction(yard, index) {
  if (!yard.lives || !Number.isInteger(index) || !JUNCTIONS[index]) return yard;
  const switches = [...yard.switches];
  switches[index] = !switches[index];
  return { ...yard, switches };
}

export function trackAtColumn(lane, column, switches) {
  const index = JUNCTIONS.findIndex((junction) => junction.column === column);
  if (index === -1 || !switches[index]) return lane;
  const { upperTrack } = JUNCTIONS[index];
  if (lane === upperTrack) return upperTrack + 1;
  if (lane === upperTrack + 1) return upperTrack;
  return lane;
}

export function projectedTerminal(train, switches) {
  return JUNCTIONS.reduce((lane, junction) => junction.column > train.column
    ? trackAtColumn(lane, junction.column, switches)
    : lane, train.lane);
}

export function tickYard(yard) {
  if (!yard.lives) return yard;
  const trains = [];
  let { delivered, streak, lives, score, lastArrival, launchIn, nextId, seed, next } = yard;

  for (const train of yard.trains) {
    const column = train.column + 1;
    const lane = trackAtColumn(train.lane, column, yard.switches);
    if (column < EXIT_COLUMN) {
      trains.push({ ...train, column, lane });
    } else if (lane === train.destination) {
      delivered += 1;
      streak += 1;
      const points = 10 + 2 * Math.min(streak - 1, 10);
      score = Math.min(MAX_SCORE, score + points);
      lastArrival = { lane, points };
    } else {
      lives -= 1;
      streak = 0;
      lastArrival = { lane, points: 0 };
    }
  }

  launchIn -= 1;
  if (lives > 0 && launchIn <= 0) {
    trains.push({ ...next, column: 0, id: nextId });
    nextId += 1;
    const laneSeed = advanceSeed(seed);
    seed = advanceSeed(laneSeed);
    next = { lane: laneSeed % TRACK_COUNT, destination: seed % TRACK_COUNT };
    launchIn = Math.max(3, 6 - Math.floor(delivered / 4));
  }

  return { ...yard, trains, delivered, streak, lives, score, lastArrival, launchIn, nextId, seed, next };
}
