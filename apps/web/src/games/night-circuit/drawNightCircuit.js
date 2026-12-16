import { HEIGHT, LANES, LANE_WIDTH, PLAYER_Y, ROAD_LEFT, WIDTH, trafficX } from './nightCircuitEngine.js';

const ROAD_RIGHT = ROAD_LEFT + LANES * LANE_WIDTH;
const SCENERY_REPEAT = 176;
const BRIDGE_START = 720;
const DOCK_START = 1104;
const SCENERY_LOOP = 1824;
const PLAYER_PAINT = ['#14656b', '#39d4d1', '#befcf0'];
const TRAFFIC_PAINT = [
  ['#883b59', '#ed6482', '#fcb0b9'],
  ['#514381', '#a083ec', '#d4c4ff'],
  ['#855230', '#e39b56', '#ffe2a1'],
  ['#2e5d82', '#66aee9', '#b1e6ff'],
];

const PINES = [
  [18, 5, 19], [56, 18, 29], [34, 46, 23], [61, 77, 15],
  [10, 108, 22], [39, 132, 25], [61, 151, 29],
  [213, 3, 18], [235, 21, 29], [258, 42, 23], [221, 54, 22],
  [240, 93, 27], [264, 113, 25], [218, 126, 21], [248, 149, 31],
];

export function drawNightCircuit(context, race) {
  const rect = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(Math.round(x), Math.round(y), width, height);
  };

  rect('#14212e', 0, 0, WIDTH, HEIGHT);
  rect('#1b2d37', ROAD_LEFT - 29, 0, 24, HEIGHT);
  rect('#1b2d37', ROAD_RIGHT + 5, 0, 24, HEIGHT);
  rect('#252b3d', ROAD_LEFT - 5, 0, ROAD_RIGHT - ROAD_LEFT + 10, HEIGHT);
  rect('#1e2534', ROAD_LEFT, 0, ROAD_RIGHT - ROAD_LEFT, HEIGHT);
  for (let lane = 0; lane < LANES; lane += 2) {
    rect('#212939', ROAD_LEFT + lane * LANE_WIDTH, 0, LANE_WIDTH, HEIGHT);
  }

  drawScenery(rect, race.distance);
  drawRoad(rect, race.distance);
  if (race.slowFor > 0) {
    const offset = Math.floor(race.distance) % 32;
    for (let top = offset - 32; top < HEIGHT; top += 32) {
      rect('#3d96dc2e', ROAD_LEFT - 4, top, 6, 18);
      rect('#3d96dc2e', ROAD_RIGHT - 2, top, 6, 18);
      rect('#85deff', ROAD_LEFT, top + 2, 1, 12);
      rect('#85deff', ROAD_RIGHT - 1, top + 2, 1, 12);
    }
  }

  for (const item of race.traffic) {
    const x = trafficX(item);
    if (item.kind === 'battery') drawBattery(rect, x, item.y);
    else if (item.kind === 'slow') drawClock(rect, x, item.y);
    else drawCar(rect, x, item.y, TRAFFIC_PAINT[item.paint], false);
  }
  if (race.shield) drawShield(rect, race.x, PLAYER_Y);
  drawCar(rect, race.x, PLAYER_Y, race.over ? TRAFFIC_PAINT[0] : PLAYER_PAINT, !race.over);
}

function drawScenery(rect, distance) {
  // The top of the canvas is farther along the route than the bottom.
  const worldTop = Math.floor(distance) + HEIGHT - 1;
  for (let top = 0; top < HEIGHT;) {
    const position = (worldTop - top) % SCENERY_LOOP;
    const start = position >= DOCK_START ? DOCK_START : position >= BRIDGE_START ? BRIDGE_START : 0;
    const bottom = Math.min(HEIGHT, top + position - start + 1);
    const clipped = (color, x, y, width, height) => {
      const visibleTop = Math.max(top, Math.round(y));
      const visibleBottom = Math.min(bottom, Math.round(y) + height);
      if (visibleBottom > visibleTop) rect(color, x, visibleTop, width, visibleBottom - visibleTop);
    };
    if (start === DOCK_START) drawDocks(clipped, distance);
    else if (start === BRIDGE_START) drawBridge(clipped, distance);
    else drawRiverbank(clipped, distance);
    top = bottom;
  }
}

function drawRiverbank(rect, distance) {
  const riverOffset = Math.floor(distance) % 128;
  for (let worldY = -16; worldY < HEIGHT; worldY += 4) {
    const bank = 19 + Math.round(7 * Math.sin((worldY - riverOffset) * Math.PI / 64));
    rect('#263740', 0, worldY, bank + 4, 4);
    rect('#172d42', 0, worldY, bank + 1, 4);
    rect('#214456', 0, worldY, bank - 3, 4);
  }

  const offset = distance % SCENERY_REPEAT;
  for (let y = offset - SCENERY_REPEAT; y < HEIGHT; y += SCENERY_REPEAT) {
    for (let patch = 0; patch < 24; patch += 1) {
      const x = 12 + patch * 41 % 55;
      const height = patch % 3 + 1;
      rect('#2b4650', x, y + patch * 59 % SCENERY_REPEAT, 2 + height, height);
      rect('#2a414a', WIDTH - x, y + patch * 23 % SCENERY_REPEAT, 3 + height, height);
    }
    rect('#315466', 4, y + 29, 12, 1);
    rect('#315466', 1, y + 85, 9, 1);
    rect('#315466', 7, y + 157, 10, 1);

    for (const [x, top, size] of PINES) drawPine(rect, x, y + top, size);
    drawLamp(rect, ROAD_LEFT - 11, y + 31, 1);
    drawLamp(rect, ROAD_RIGHT + 11, y + 83, -1);
    drawLamp(rect, ROAD_LEFT - 11, y + 137, 1);
  }
}

function drawBridge(rect, distance) {
  rect('#13293e', 0, 0, ROAD_LEFT - 5, HEIGHT);
  rect('#13293e', ROAD_RIGHT + 5, 0, WIDTH - ROAD_RIGHT - 5, HEIGHT);
  rect('#204052', ROAD_LEFT - 17, 0, 12, HEIGHT);
  rect('#204052', ROAD_RIGHT + 5, 0, 12, HEIGHT);
  for (const x of [ROAD_LEFT - 9, ROAD_RIGHT + 5]) {
    rect('#63768a', x, 0, 4, HEIGHT);
    rect('#afbdc3', x, 0, 1, HEIGHT);
  }
  const offset = Math.floor(distance) % 72;
  for (let y = offset - 72; y < HEIGHT; y += 72) {
    for (const x of [ROAD_LEFT - 14, ROAD_RIGHT + 5]) {
      rect('#29354b', x, y, 9, 10);
      rect('#7d8b9c', x, y + 1, 9, 2);
      rect('#a3e9f3', x + 3, y + 2, 3, 4);
      rect('#52afcd35', x - 3, y + 6, 15, 9);
    }
    for (let ripple = 0; ripple < 6; ripple += 1) {
      const x = 7 + ripple * 19 % 48;
      const row = y + ripple * 11;
      rect('#2f5267', x, row, 11 + ripple % 4, 1);
      rect('#29465e', WIDTH - x - 11, row + 5, 11, 1);
    }
  }
}

function drawDocks(rect, distance) {
  rect('#2b2939', 0, 0, ROAD_LEFT - 5, HEIGHT);
  rect('#2b2939', ROAD_RIGHT + 5, 0, WIDTH - ROAD_RIGHT - 5, HEIGHT);
  rect('#36374a', ROAD_LEFT - 22, 0, 17, HEIGHT);
  rect('#36374a', ROAD_RIGHT + 5, 0, 17, HEIGHT);
  const offset = Math.floor(distance) % 112;
  for (let y = offset - 112; y < HEIGHT; y += 112) {
    rect('#121827', 9, y + 10, 41, 74);
    rect('#4a5268', 8, y + 8, 39, 70);
    rect('#343d54', 11, y + 13, 32, 61);
    rect('#657181', 8, y + 8, 39, 3);
    for (let panel = 0; panel < 4; panel += 1) {
      rect('#47546a', 11, y + 20 + panel * 13, 32, 2);
    }
    rect('#ffd380', 45, y + 29, 3, 6);
    rect('#f7a74540', 48, y + 26, 9, 13);

    const containerX = ROAD_RIGHT + 26;
    rect('#161927', containerX - 2, y + 8, 47, 77);
    rect('#9d695d', containerX, y + 10, 42, 18);
    rect('#52768b', containerX + 3, y + 36, 39, 17);
    rect('#957653', containerX, y + 62, 42, 17);
    for (let rib = 0; rib < 6; rib += 1) {
      rect('#c08a74', containerX + 3 + rib * 6, y + 11, 1, 15);
      rect('#7da6b0', containerX + 5 + rib * 6, y + 37, 1, 14);
      rect('#c6a068', containerX + 3 + rib * 6, y + 63, 1, 14);
    }
    drawLamp(rect, ROAD_RIGHT + 11, y + 38, -1);
    drawLamp(rect, ROAD_LEFT - 11, y + 92, 1);
  }
}

function drawRoad(rect, distance) {
  const offset = distance % 34;
  for (let y = offset - 34; y < HEIGHT; y += 34) {
    for (let lane = 1; lane < LANES; lane += 1) {
      const x = ROAD_LEFT + lane * LANE_WIDTH;
      rect('#151d2d', x + 1, y + 1, 1, 10);
      rect('#617085', x, y, 1, 10);
      rect('#424e61', x, y + 8, 1, 2);
    }
    for (const x of [ROAD_LEFT - 4, ROAD_RIGHT + 1]) {
      rect('#c06073', x, y + 8, 3, 8);
      rect('#c6b3a5', x, y + 16, 3, 3);
      rect('#584756', x, y + 19, 3, 4);
    }
  }
}

function drawLamp(rect, x, y, side) {
  const center = x + side * 4;
  rect('#d8995930', center - 12, y - 5, 24, 15);
  rect('#d8995928', center - 9, y - 9, 18, 22);
  rect('#0e1a27', x - 2, y + 3, 4, 11);
  rect('#5d656d', x, y + 1, 1, 11);
  rect('#8c6460', x - 3, y - 1, 7, 4);
  rect('#f5ba73', x - 3, y, 7, 2);
  rect('#fff0b6', x - 2, y, 5, 1);
}

function drawPine(rect, x, y, size) {
  const spread = Math.floor(size / 2.8);
  rect('#0e1c29', x - spread + 1, y + size - 6, spread * 2 + 5, 8);
  rect('#624c43', x - 1, y + size - 8, 3, 8);
  rect('#203540', x - spread, y + size - 10, spread * 2 + 1, 5);
  rect('#284952', x - spread + 2, y + size - 15, spread * 2 - 3, 7);
  rect('#30585e', x - spread + 4, y + size - 19, spread * 2 - 7, 7);
  rect('#41716f', x - 1, y, 3, size - 12);
  rect('#547c73', x, y + 2, 1, size - 12);
  rect('#1d3c47', x + 1, y + size - 11, spread - 1, 2);
}

function drawBattery(rect, x, y) {
  rect('#f9bb572f', x - 7, y - 7, 14, 14);
  rect('#563a41', x - 5, y - 4, 10, 9);
  rect('#e2924f', x - 4, y - 3, 8, 7);
  rect('#ffda73', x - 3, y - 4, 6, 7);
  rect('#fff1a9', x - 1, y - 6, 2, 2);
  rect('#a66842', x, y - 2, 2, 3);
  rect('#a66842', x - 1, y, 2, 2);
}

function drawShield(rect, x, y) {
  rect('#40e5e533', x - 10, y - 13, 20, 26);
  rect('#5de3e9', x - 7, y - 13, 14, 1);
  rect('#5de3e9', x - 7, y + 12, 14, 1);
  rect('#5de3e9', x - 10, y - 9, 1, 18);
  rect('#5de3e9', x + 9, y - 9, 1, 18);
}

function drawClock(rect, x, y) {
  rect('#55bdff50', x - 8, y - 8, 16, 16);
  rect('#287cac', x - 5, y - 5, 10, 10);
  rect('#a9edff', x - 4, y - 4, 8, 8);
  rect('#215475', x, y - 3, 1, 4);
  rect('#215475', x, y, 3, 1);
}

function drawCar(rect, x, y, [shadow, body, highlight], player) {
  if (player) {
    rect('#c4f5dc25', x - 8, y - 25, 16, 17);
    rect('#c4f5dc25', x - 5, y - 18, 10, 10);
  }

  rect('#101621', x - 7, y - 6, 14, 16);
  rect('#0c1320', x - 7, y - 5, 3, 5);
  rect('#0c1320', x + 4, y - 5, 3, 5);
  rect('#0c1320', x - 7, y + 4, 3, 5);
  rect('#0c1320', x + 4, y + 4, 3, 5);
  rect(shadow, x - 6, y - 7, 12, 15);
  rect(body, x - 5, y - 8, 10, 16);
  rect(highlight, x - 4, y - 9, 8, 2);
  rect('#26374a', x - 4, y - 4, 8, 4);
  rect('#64808c', x - 3, y - 4, 6, 1);
  rect(shadow, x - 2, y + 2, 4, 4);
  rect(body, x - 1, y + 2, 2, 4);
  rect('#f8edbd', x - 5, y - 7, 2, 2);
  rect('#f8edbd', x + 3, y - 7, 2, 2);
  rect('#ff847e', x - 5, y + 7, 3, 2);
  rect('#ff847e', x + 2, y + 7, 3, 2);
}
