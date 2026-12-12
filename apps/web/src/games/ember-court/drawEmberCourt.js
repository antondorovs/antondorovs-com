import {
  COURT_LEFT, COURT_RIGHT, HEIGHT, MAX_LIVES, OPPONENT_Y, PLAYER_Y, RACKET_WIDTH, WIDTH,
} from './emberCourtEngine.js';

const NET_Y = 108;
const BASELINE_TOP = 27;
const BASELINE_BOTTOM = 193;
const COURT_CENTER = WIDTH / 2;

export function drawEmberCourt(context, match) {
  const rect = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(Math.round(x), Math.round(y), width, height);
  };

  rect('#252832', 0, 0, WIDTH, HEIGHT);
  rect('#352d35', 0, 0, WIDTH, 22);
  rect('#181e29', 0, 198, WIDTH, HEIGHT - 198);
  drawStands(rect);
  drawCourt(rect);
  drawRacket(rect, match.opponentX, OPPONENT_Y, ['#81464a', '#f69088', '#ffc2a5']);
  drawRacket(rect, match.playerX, PLAYER_Y, ['#236267', '#45ddce', '#c2fcdf']);

  if (match.hit) {
    const offset = 2 + match.hit.age * 30;
    rect('#ffb680', match.hit.x - offset, match.hit.y - offset, 2, 2);
    rect('#ffde9b', match.hit.x + offset, match.hit.y - offset, 2, 2);
    rect('#fff4bc', match.hit.x - offset, match.hit.y + offset, 1, 2);
  }

  drawBall(rect, match);
  for (let life = 0; life < MAX_LIVES; life += 1) {
    const x = 110 + life * 13;
    rect('#191b27', x, 7, 9, 9);
    rect(life < match.lives ? '#f6c47c' : '#4c3b44', x + 2, 9, 5, 5);
    if (life < match.lives) rect('#ffebaa', x + 3, 9, 2, 1);
  }
}

function drawStands(rect) {
  const posters = ['#50716f', '#b4735a', '#6a6286'];
  for (const x of [7, 231]) {
    rect('#343d45', x, 24, 18, 165);
    rect('#1d232e', x, 25, 3, 162);
    for (let seat = 0; seat < 7; seat += 1) {
      const y = 30 + seat * 22;
      rect('#52515a', x + 4, y, 13, 4);
      rect('#191f2a', x + 4, y + 6, 13, 3);
      rect(posters[seat % posters.length], x + 7 + (seat % 2) * 4, y - 1, 3, 4);
    }
  }
  for (const x of [31, 220]) {
    rect('#161a25', x, 23, 5, 171);
    for (let y = 29; y < 190; y += 12) {
      rect('#87615e', x + 1, y, 2, 6);
    }
  }
  rect('#534050', 76, 202, 104, 6);
  rect('#7c545a', 80, 203, 96, 2);
}

function drawCourt(rect) {
  const width = COURT_RIGHT - COURT_LEFT;
  rect('#96564d', COURT_LEFT, BASELINE_TOP - 6, width, 178);
  rect('#ac6654', COURT_LEFT, BASELINE_TOP, width, BASELINE_BOTTOM - BASELINE_TOP);
  rect('#a05b4e', COURT_LEFT + 7, BASELINE_TOP + 1, width - 14, NET_Y - BASELINE_TOP);
  rect('#ad6350', COURT_LEFT + 7, NET_Y, width - 14, BASELINE_BOTTOM - NET_Y);
  for (let fleck = 0; fleck < 82; fleck += 1) {
    const x = COURT_LEFT + 3 + (fleck * 67 % (width - 7));
    const y = BASELINE_TOP + 2 + (fleck * 47 % (BASELINE_BOTTOM - BASELINE_TOP - 4));
    rect(fleck % 4 ? '#ce80625a' : '#773f455a', x, y, 1 + fleck % 4, 1);
  }
  for (const x of [COURT_LEFT + 7, COURT_RIGHT - 8]) {
    rect('#f1b582', x, BASELINE_TOP, 1, BASELINE_BOTTOM - BASELINE_TOP);
  }
  for (const y of [BASELINE_TOP, 72, 144, BASELINE_BOTTOM]) {
    rect('#f1b582', COURT_LEFT + 7, y, width - 14, 1);
  }
  rect('#edab7d', COURT_CENTER, 73, 1, 71);
  rect('#64384b', COURT_LEFT - 5, NET_Y + 2, width + 10, 4);
  for (let x = COURT_LEFT - 4; x <= COURT_RIGHT + 4; x += 3) {
    rect('#d6a38a', x, NET_Y, 1, 3);
  }
  rect('#f9cc9b', COURT_LEFT - 5, NET_Y - 1, width + 10, 1);
  for (const x of [COURT_LEFT - 6, COURT_RIGHT + 4]) {
    rect('#3b3446', x, NET_Y - 5, 3, 10);
    rect('#ffd8a1', x, NET_Y - 5, 3, 2);
  }
}

function drawRacket(rect, center, y, [shadow, face, edge]) {
  const x = center - RACKET_WIDTH / 2;
  rect('#713f4c', x - 2, y + 4, RACKET_WIDTH + 5, 4);
  rect(shadow, x - 1, y - 2, RACKET_WIDTH + 2, 6);
  rect(face, x, y - 3, RACKET_WIDTH, 5);
  rect(edge, x + 2, y - 3, RACKET_WIDTH - 4, 1);
  for (let grip = 4; grip < RACKET_WIDTH - 2; grip += 4) {
    rect(shadow, x + grip, y, 1, 2);
  }
}

function drawBall(rect, { ball, serveIn, over }) {
  if (over) return;
  const { x, y, vx, vy } = ball;
  if (serveIn === 0) {
    rect('#ffebb542', x - vx * 0.055 - 1, y - vy * 0.055, 3, 3);
    rect('#ffebb572', x - vx * 0.03 - 1, y - vy * 0.03, 3, 3);
  }
  rect('#694451', x + 1, y + 3, 5, 2);
  rect('#fbda7e', x - 2, y - 2, 5, 5);
  rect('#fff4bd', x - 1, y - 2, 3, 2);
}
