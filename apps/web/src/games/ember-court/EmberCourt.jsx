import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { advanceMatch, clampRacket, createMatch, HEIGHT, WIDTH } from './emberCourtEngine.js';
import { drawEmberCourt } from './drawEmberCourt.js';
import './EmberCourt.css';

const KEYS = ['arrowleft', 'arrowright', 'a', 'd'];
const LEFT = ['arrowleft', 'a'];
const RIGHT = ['arrowright', 'd'];

export function EmberCourt() {
  const canvas = useRef(null);
  const match = useRef(null);
  if (!match.current) match.current = createMatch();
  const held = useRef(new Set());
  const touchTarget = useRef(null);
  const [{ score, over, lives }, setRound] = useState({ score: 0, over: false, lives: match.current.lives });
  const { running, copy } = useGameSession();

  const press = useCallback((key) => held.current.add(key), []);
  const reset = useCallback(() => {
    match.current = createMatch();
    held.current.clear();
    touchTarget.current = null;
    setRound({ score: 0, over: false, lives: match.current.lives });
    const context = canvas.current?.getContext('2d');
    if (context) drawEmberCourt(context, match.current);
  }, []);

  useGameKeys(press, KEYS);
  useGamePlay((initialKey) => { if (KEYS.includes(initialKey)) press(initialKey); }, over, score, reset);

  useEffect(() => {
    const context = canvas.current.getContext('2d');
    if (!context) return undefined;
    drawEmberCourt(context, match.current);
    if (!running) {
      held.current.clear();
      touchTarget.current = null;
      return undefined;
    }

    const release = (event) => {
      const key = event.code === 'KeyA' ? 'a' : event.code === 'KeyD' ? 'd' : event.key.toLowerCase();
      held.current.delete(key);
    };
    const clear = () => {
      held.current.clear();
      touchTarget.current = null;
    };
    window.addEventListener('keyup', release);
    window.addEventListener('blur', clear);

    let frame;
    let previous;
    const loop = (time) => {
      const elapsed = previous === undefined ? 0 : Math.min((time - previous) / 1000, 0.04);
      previous = time;
      const game = match.current;
      const left = LEFT.some(key => held.current.has(key));
      const right = RIGHT.some(key => held.current.has(key));
      let target = touchTarget.current ?? game.playerX;
      if (left !== right) {
        touchTarget.current = null;
        target = clampRacket(left ? 0 : WIDTH);
      }
      const before = game.points;
      const priorLives = game.lives;
      advanceMatch(game, target, elapsed);
      drawEmberCourt(context, game);
      if (game.points !== before || game.lives !== priorLives || game.over) {
        setRound({ score: game.points, over: game.over, lives: game.lives });
      }
      if (!game.over) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', clear);
    };
  }, [running]);

  const aim = (event) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    touchTarget.current = clampRacket((event.clientX - left) / width * WIDTH);
  };

  return (
    <div className="ember-court">
      <canvas
        className="ember-court__field"
        ref={canvas}
        width={WIDTH}
        height={HEIGHT}
        aria-label={copy.emberCourtBoard}
        onPointerDown={(event) => {
          if (!running || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          aim(event);
        }}
        onPointerMove={(event) => {
          if (running && event.currentTarget.hasPointerCapture(event.pointerId)) aim(event);
        }}
      />
      <span className="ember-court__announcement" role="status">{copy.emberCourtLives(lives)}</span>
    </div>
  );
}
