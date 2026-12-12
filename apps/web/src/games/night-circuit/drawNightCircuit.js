import { HEIGHT, LANES, LANE_WIDTH, PLAYER_Y, ROAD_LEFT, WIDTH, laneCenter } from './nightCircuitEngine.js';

const ROAD_RIGHT = ROAD_LEFT + LANES * LANE_WIDTH;
const PLAYER_PAINT = ['#177c83', '#45e5da', '#bcfff2'];
const TRAFFIC_PAINT = [
  ['#943d52', '#ee6881', '#ffacc4'],
  ['#624d9c', '#a082ef', '#cfbdff'],
  ['#936239', '#e8a760', '#ffe4a3'],
];

export function drawNightCircuit(context, race) {
  const rect = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(Math.round(x), Math.round(y), width, height);
  };

  rect('#11172b', 0, 0, WIDTH, HEIGHT);
  rect('#151f35', ROAD_LEFT - 12, 0, ROAD_RIGHT - ROAD_LEFT + 24, HEIGHT);
  rect('#182334', ROAD_LEFT, 0, ROAD_RIGHT - ROAD_LEFT, HEIGHT);
  rect('#202940', ROAD_LEFT + LANE_WIDTH * 2, 0, LANE_WIDTH, HEIGHT);
  rect('#303956', ROAD_LEFT - 3, 0, 3, HEIGHT);
  rect('#303956', ROAD_RIGHT, 0, 3, HEIGHT);

  const trackOffset = race.distance % 32;
  for (let y = trackOffset - 32; y < HEIGHT; y += 32) {
    for (let lane = 1; lane < LANES; lane += 1) {
      rect('#424967', ROAD_LEFT + lane * LANE_WIDTH, y, 1, 10);
    }
    rect('#d26b80', ROAD_LEFT - 3, y + 10, 3, 7);
    rect('#d26b80', ROAD_RIGHT, y + 10, 3, 7);
    rect('#a5a4c5', ROAD_LEFT - 3, y + 17, 3, 4);
    rect('#a5a4c5', ROAD_RIGHT, y + 17, 3, 4);
  }

  const sceneryOffset = race.distance % 92;
  for (let y = sceneryOffset - 92; y < HEIGHT; y += 92) {
    drawLamp(rect, ROAD_LEFT - 10, y + 11, -1);
    drawLamp(rect, ROAD_RIGHT + 10, y + 55, 1);
    drawPine(rect, 13, y + 10, 15);
    drawPine(rect, 31, y + 40, 21);
    drawPine(rect, 17, y + 67, 17);
    drawPine(rect, 204, y + 20, 21);
    drawPine(rect, 215, y + 43, 15);
    drawPine(rect, 195, y + 75, 17);
  }

  for (const item of race.traffic) {
    const x = laneCenter(item.lane);
    if (item.kind === 'battery') {
      rect('#573e39', x - 5, item.y - 5, 10, 10);
      rect('#ffca6c', x - 3, item.y - 3, 6, 6);
      rect('#ffedbb', x - 1, item.y - 5, 2, 2);
      rect('#a66d38', x - 1, item.y - 1, 2, 2);
    } else {
      drawCar(rect, x, item.y, TRAFFIC_PAINT[item.paint]);
    }
  }

  if (race.shield) {
    rect('#214857', race.x - 9, PLAYER_Y - 12, 18, 24);
    rect('#5de3e9', race.x - 7, PLAYER_Y - 12, 14, 1);
    rect('#5de3e9', race.x - 7, PLAYER_Y + 11, 14, 1);
    rect('#5de3e9', race.x - 9, PLAYER_Y - 9, 1, 18);
    rect('#5de3e9', race.x + 8, PLAYER_Y - 9, 1, 18);
  }
  drawCar(rect, race.x, PLAYER_Y, race.over ? TRAFFIC_PAINT[0] : PLAYER_PAINT);
}

function drawLamp(rect, x, y, side) {
  rect('#25283b', x - 8, y - 5, 16, 16);
  rect('#373247', x - 5, y - 3, 10, 8);
  rect('#747095', x + side * 4, y + 2, 2, 11);
  rect('#ffd589', x - 3, y, 7, 2);
  rect('#fff0be', x - 1, y, 3, 1);
}

function drawPine(rect, x, y, size) {
  rect('#101222', x - 7, y + size - 4, 17, 6);
  rect('#263746', x - 1, y + size - 6, 3, 9);
  rect('#1b343e', x - 8, y + size - 10, 17, 6);
  rect('#234650', x - 5, y + size - 15, 11, 7);
  rect('#2b5560', x - 2, y, 5, size - 9);
}

function drawCar(rect, x, y, [shadow, body, highlight]) {
  rect('#101220', x - 7, y - 6, 14, 16);
  rect(shadow, x - 6, y - 7, 12, 15);
  rect(body, x - 4, y - 9, 8, 18);
  rect(highlight, x - 4, y - 8, 8, 3);
  rect('#253747', x - 4, y - 4, 8, 4);
  rect('#4c6378', x - 3, y - 4, 6, 1);
  rect(shadow, x - 4, y + 4, 8, 2);
  rect('#ff8486', x - 5, y + 7, 3, 2);
  rect('#ff8486', x + 2, y + 7, 3, 2);
}
