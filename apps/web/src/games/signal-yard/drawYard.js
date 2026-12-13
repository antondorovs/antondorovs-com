import { EXIT_COLUMN, JUNCTIONS, trackAtColumn } from './yardEngine.js';

export const WIDTH = 320;
export const HEIGHT = 154;
const FIRST_COLUMN = 29;
const COLUMN_WIDTH = 24;
const TRACK_Y = [45, 82, 119];
const TERMINALS = ['#59e4d2', '#ffbf65', '#ad9aff'];
const JUNCTION_NUMBERS = [
  ['010', '110', '010', '010', '111'],
  ['111', '001', '111', '100', '111'],
  ['111', '001', '111', '001', '111'],
  ['101', '101', '111', '001', '001'],
];
const columnX = (column) => FIRST_COLUMN + column * COLUMN_WIDTH;
const hash = (x, y) => ((x * 1597334677) ^ (y * 3812015801)) >>> 0;

export function drawYard(context, yard, previous = yard, progress = 1) {
  const box = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(Math.round(x), Math.round(y), width, height);
  };
  box('#151824', 0, 0, WIDTH, HEIGHT);
  for (let y = 26; y < 140; y += 3) {
    for (let x = 8; x < WIDTH - 8; x += 3) {
      if (hash(x, y) % 7 === 0) box('#272b38', x, y, 2, 1);
    }
  }
  box('#22293a', 0, 0, WIDTH, 20);
  box('#343e50', 0, 19, WIDTH, 1);
  box('#22293a', 0, HEIGHT - 10, WIDTH, 10);

  const signalMark = (lane, x, y, color) => {
    if (lane === 0) {
      box(color, x - 2, y - 2, 5, 5);
    } else if (lane === 1) {
      box(color, x - 1, y - 3, 3, 7);
      box(color, x - 3, y - 1, 7, 3);
    } else {
      box(color, x - 3, y - 2, 7, 2);
      box(color, x - 3, y + 1, 7, 2);
    }
  };
  const wire = (left, from, to, active) => {
    for (let k = 0; k < COLUMN_WIDTH; k += 1) {
      const x = left + k;
      const offset = (to - from) * Math.min(1, Math.max(0, (k - 2) / (COLUMN_WIDTH - 5)));
      const y = from + offset;
      if (k % 4 === 0) box('#4e3f42', x, y - 5, 2, 11);
      box(active ? '#a5b1af' : '#77747f', x, y - 3, 1, 2);
      box(active ? '#667e80' : '#4b4e60', x, y + 2, 1, 2);
    }
  };
  for (let column = 1; column <= EXIT_COLUMN; column += 1) {
    for (let lane = 0; lane < TRACK_Y.length; lane += 1) {
      const target = trackAtColumn(lane, column, yard.switches);
      wire(columnX(column - 1), TRACK_Y[lane], TRACK_Y[target], target !== lane);
    }
  }
  JUNCTIONS.forEach(({ column, upperTrack }, index) => {
    const x = columnX(column) - 11;
    const y = (TRACK_Y[upperTrack] + TRACK_Y[upperTrack + 1]) / 2;
    const lamp = yard.switches[index] ? '#8ff4ba' : '#ce996a';
    box('#1d2633', x - 5, y - 6, 11, 13);
    box(lamp, x - 5, y - 6, 11, 1);
    JUNCTION_NUMBERS[index].forEach((line, row) => {
      [...line].forEach((pixel, col) => {
        if (pixel === '1') box(lamp, x - 1 + col, y - 2 + row, 1, 1);
      });
    });
  });
  TRACK_Y.forEach((y, lane) => {
    const color = TERMINALS[lane];
    box('#30384a', 272, y - 12, 37, 23);
    box('#4b5972', 273, y - 12, 34, 2);
    box('#1f2432', 274, y - 9, 31, 16);
    box(color, 275, y + 8, 29, 2);
    signalMark(lane, 290, y, color);
  });

  const drawTrain = (x, y, destination) => {
    const color = TERMINALS[destination];
    box('#10121b', x - 10, y + 4, 20, 4);
    box('#33465b', x - 9, y - 5, 17, 11);
    box(color, x - 10, y - 3, 17, 8);
    box('#243348', x - 7, y - 3, 5, 7);
    box('#303a50', x + 2, y - 2, 4, 6);
    box('#fff0bd', x + 7, y + 1, 2, 2);
    signalMark(destination, x + 1, y - 10, color);
  };
  for (const train of yard.trains) {
    const earlier = previous.trains.find((entry) => entry.id === train.id);
    const x = columnX(earlier ? earlier.column + (train.column - earlier.column) * progress : train.column);
    const y = earlier ? TRACK_Y[earlier.lane] + (TRACK_Y[train.lane] - TRACK_Y[earlier.lane]) * progress : TRACK_Y[train.lane];
    drawTrain(x, y, train.destination);
  }

  const y = TRACK_Y[yard.next.lane];
  box('#343b4b', 5, y - 8, 13, 16);
  signalMark(yard.next.destination, 11, y, TERMINALS[yard.next.destination]);
  for (let i = 0; i < 3; i += 1) {
    box(i < yard.lives ? '#ff807e' : '#414354', 11 + i * 12, 7, 7, 6);
  }
  for (let i = 0; i < Math.min(yard.streak, 10); i += 1) {
    box('#f7ca6e', 62 + i * 7, 10, 5, 3);
  }
}
