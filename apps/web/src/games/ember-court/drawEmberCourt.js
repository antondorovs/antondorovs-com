import {
  BALL_RADIUS, BONUS_RADIUS, COURT_LEFT, COURT_RIGHT, HEIGHT, NET_Y, OPPONENT_Y, PLAYER_Y, WIDTH,
  opponentFor, playerWidth, rivalWidth,
} from './emberCourtEngine.js';

const CENTER = WIDTH / 2;
const COURT_WIDTH = COURT_RIGHT - COURT_LEFT;
const PLAYER_COLOR = '#74f0cf';
const LINE_COLOR = '#dbf5f4';
const BONUS_STYLE = {
  wide: { color: '#77f3c9', glyph: '↔' },
  small: { color: '#ffad7b', glyph: '↦' },
  slow: { color: '#9ccaff', glyph: '−' },
  fast: { color: '#fce37d', glyph: '»' },
};

function rounded(ctx, x, y, w, h, radius, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function line(ctx, ax, ay, bx, by, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function drawSurface(ctx) {
  const surround = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  surround.addColorStop(0, '#101c2d');
  surround.addColorStop(1, '#0c2733');
  ctx.fillStyle = surround;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  rounded(ctx, COURT_LEFT - 8, 11, COURT_WIDTH + 16, 194, 10, '#111922', '#3d7580');
  const court = ctx.createLinearGradient(COURT_LEFT, 18, COURT_RIGHT, 199);
  court.addColorStop(0, '#1a728b');
  court.addColorStop(.48, '#22658f');
  court.addColorStop(1, '#18536e');
  rounded(ctx, COURT_LEFT, 17, COURT_WIDTH, 182, 5, court);

  ctx.fillStyle = '#a3eee111';
  ctx.fillRect(COURT_LEFT + 15, 26, COURT_WIDTH - 30, 164);
  ctx.fillStyle = '#081e481a';
  ctx.fillRect(COURT_LEFT + 15, NET_Y, COURT_WIDTH - 30, 82);

  for (let i = 0; i < 96; i++) {
    const x = COURT_LEFT + 3 + (i * 47 % (COURT_WIDTH - 6));
    const y = 20 + (i * 61 % 176);
    line(ctx, x, y, x + 1.4, y - .65, i % 3 ? '#d8ffeb11' : '#09263e23', .45);
  }
  for (const x of [COURT_LEFT + 7, COURT_LEFT + 16, COURT_RIGHT - 16, COURT_RIGHT - 7]) {
    line(ctx, x, 26, x, 190, x === COURT_LEFT + 16 || x === COURT_RIGHT - 16 ? LINE_COLOR : '#b4e3e9a8');
  }
  for (const y of [26, 190]) line(ctx, COURT_LEFT + 7, y, COURT_RIGHT - 7, y, LINE_COLOR);
  for (const y of [77, 139]) line(ctx, COURT_LEFT + 16, y, COURT_RIGHT - 16, y, '#d3f0f1d4');
  line(ctx, CENTER, 77, CENTER, 139, '#d3f0f1d4');
  line(ctx, CENTER, 26, CENTER, 31, LINE_COLOR);
  line(ctx, CENTER, 185, CENTER, 190, LINE_COLOR);

  for (const x of [COURT_LEFT - 13, COURT_RIGHT + 7]) {
    for (let y = 22; y < 196; y += 14) {
      rounded(ctx, x, y, 5, 9, 2, '#244553');
      line(ctx, x + 1.3, y + 2, x + 3.7, y + 2, '#477a833c', .6);
    }
  }

  ctx.fillStyle = '#05172860';
  ctx.fillRect(COURT_LEFT - 3, NET_Y + 1, COURT_WIDTH + 6, 5);
  ctx.fillStyle = '#0d293c9f';
  ctx.fillRect(COURT_LEFT - 3, NET_Y - 2, COURT_WIDTH + 6, 5);
  for (let x = COURT_LEFT; x <= COURT_RIGHT; x += 3) line(ctx, x, NET_Y - 1, x, NET_Y + 3, '#acd6e15c', .45);
  line(ctx, COURT_LEFT - 3, NET_Y - 2, COURT_RIGHT + 3, NET_Y - 2, '#dfedf1', 1.1);
  rounded(ctx, COURT_LEFT - 5.5, NET_Y - 5, 3, 10, 1.5, '#9ed4dd');
  rounded(ctx, COURT_RIGHT + 2.5, NET_Y - 5, 3, 10, 1.5, '#9ed4dd');
}

function racket(ctx, x, y, width, color) {
  const left = x - width / 2;
  rounded(ctx, left - .7, y + 2.9, width + 1.4, 5.6, 2.9, '#05151da1');
  rounded(ctx, left, y - 3.3, width, 6.6, 3.3, color);
  rounded(ctx, left + 3.2, y - 1.8, width - 6.4, 3.6, 1.8, '#122b3b');
  for (let thread = left + 6; thread < left + width - 4; thread += 3) {
    line(ctx, thread, y - 1.4, thread, y + 1.4, color, .52);
  }
  line(ctx, left + 3.8, y - 2.6, left + width - 3.8, y - 2.6, '#ffffffaa', .6);
}

function drawBonus(ctx, bonus) {
  const { x, y, kind, remaining } = bonus;
  const { color, glyph } = BONUS_STYLE[kind];
  ctx.save();
  ctx.globalAlpha = Math.min(1, remaining * 2);
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(x, y, BONUS_RADIUS, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remaining / 7);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x, y, BONUS_RADIUS - 2, 0, Math.PI * 2);
  ctx.fillStyle = '#14263b';
  ctx.fill();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 9px "Inter Variable", sans-serif';
  ctx.fillText(glyph, x, y);
  ctx.restore();
}

function drawBall(ctx, { ball, serveIn, over, effect, score }) {
  if (over || score.winner !== null) return;
  const { x, y, vx, vy } = ball;
  const color = effect?.kind === 'fast' ? BONUS_STYLE.fast.color : effect?.kind === 'slow' ? BONUS_STYLE.slow.color : '#f4ffb3';
  if (!serveIn && vy) {
    const tailX = x - vx * .032;
    const tailY = y - vy * .032;
    const trail = ctx.createLinearGradient(x, y, tailX, tailY);
    trail.addColorStop(0, color);
    trail.addColorStop(1, '#ffffff00');
    line(ctx, x, y, tailX, tailY, trail, 2);
  }
  ctx.beginPath();
  ctx.ellipse(x + 1.2, y + 2, 3.2, 1.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#091a3378';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  line(ctx, x - 1.7, y - 1.1, x + .6, y + 1.6, '#78923e95', .58);
}

export function createCourtPainter(canvas) {
  const ctx = canvas.getContext('2d');
  const surface = document.createElement('canvas');
  const background = surface.getContext('2d');
  if (!ctx || !background) return null;

  return {
    resize(width, height, density) {
      const pixelsX = Math.max(WIDTH, Math.round(width * density));
      const pixelsY = Math.max(HEIGHT, Math.round(height * density));
      if (surface.width === pixelsX && surface.height === pixelsY) return;
      canvas.width = surface.width = pixelsX;
      canvas.height = surface.height = pixelsY;
      const scale = [pixelsX / WIDTH, 0, 0, pixelsY / HEIGHT, 0, 0];
      ctx.setTransform(...scale);
      background.setTransform(...scale);
      drawSurface(background);
    },
    paint(match) {
      ctx.drawImage(surface, 0, 0, WIDTH, HEIGHT);
      const previousOpponent = match.score.winner === 0 ? match.matchesWon - 1 : match.matchesWon;
      const color = opponentFor(previousOpponent).color;
      racket(ctx, match.opponentX, OPPONENT_Y, rivalWidth(match), color);
      racket(ctx, match.playerX, PLAYER_Y, playerWidth(match), PLAYER_COLOR);
      if (match.bonus) drawBonus(ctx, match.bonus);
      if (match.hit) {
        const { x, y, age, player } = match.hit;
        ctx.save();
        ctx.globalAlpha = Math.max(0, .66 - age * 2.65);
        ctx.beginPath();
        ctx.arc(x, y, 3 + age * 46, 0, Math.PI * 2);
        ctx.strokeStyle = player ? PLAYER_COLOR : color;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
      drawBall(ctx, match);
    },
  };
}
