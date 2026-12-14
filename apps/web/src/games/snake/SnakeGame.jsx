import { useCallback, useEffect, useRef, useState } from 'react';
import coverImage from '../../assets/games/previews/snake-unlimited.webp';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { useArcadeAudio } from '../shared/useArcadeAudio.js';
import { createSnake, sampleSnakeRandom, stepSnake, turnSnake, swipeDirection } from './snakeEngine.js';
import { SNAKE_SPEEDS } from './snakeSettings.js';
import { BOARD_SIZE, createSnakeBackdrop, drawSnakeGame } from './snakeRenderer.js';
import './SnakeGame.css';

const KEYS = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'];
const DIRECTIONS = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down' };

export function SnakeGame() {
  const canvasRef = useRef(null);
  const pointerRef = useRef(null);
  const backdropRef = useRef(null);
  const [game, setGame] = useState(createSnake);
  const previousGame = useRef(game);
  const [cover, setCover] = useState(null);
  const { running, copy } = useGameSession();
  const { muted, toggle, play } = useArcadeAudio('snake');
  const siteCopy = useSiteCopy();
  const turn = useCallback((direction) => setGame((current) => turnSnake(current, direction)), []);
  const onKey = useCallback((key) => turn(DIRECTIONS[key]), [turn]);
  useGameKeys(onKey, KEYS);
  const resetGame = useCallback(() => setGame(createSnake()), []);
  useGamePlay((initialKey) => {
    if (game.over) resetGame();
    if (KEYS.includes(initialKey)) turn(DIRECTIONS[initialKey]);
  }, game.over, game.score, resetGame);

  useEffect(() => {
    if (!running || game.over) return undefined;
    const timer = window.setInterval(() => {
      const random = sampleSnakeRandom();
      setGame((current) => stepSnake(current, SNAKE_SPEEDS.normal, random));
    }, SNAKE_SPEEDS.normal);
    return () => window.clearInterval(timer);
  }, [running, game.over]);

  useEffect(() => {
    const before = previousGame.current;
    previousGame.current = game;
    if (game.over && !before.over) play(game.food ? 'crash' : 'win');
    else if (game.boost && !before.boost) play('coin');
    else if (game.score > before.score) play('fruit');
    else if (game.direction && game.direction !== before.direction) play('turn');
  }, [game, play]);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setCover(image);
    image.src = coverImage;
    return () => { image.onload = null; };
  }, []);

  useEffect(() => {
    backdropRef.current = createSnakeBackdrop(cover);
  }, [cover]);

  useEffect(() => {
    const context = canvasRef.current.getContext('2d');
    if (!context) return;
    drawSnakeGame(context, backdropRef.current, game);
  }, [game, cover]);

  useEffect(() => { if (!running) pointerRef.current = null; }, [running]);

  const timedBonus = game.bonus ?? game.boost;
  const bonusRemaining = timedBonus ? timedBonus.expiresAt - game.elapsedMs : 0;

  return (
    <section className="snake-layout">
      <GameSoundButton muted={muted} onToggle={toggle} />
      <div className="snake-layout__board">
        <div className="snake-field">
          {timedBonus && bonusRemaining > 0 && (
            <progress className="snake-bonus-progress" value={bonusRemaining} max={timedBonus.durationMs}
              data-multiplier={timedBonus.multiplier} data-collected={Boolean(game.boost)}
              aria-label={`${game.boost ? copy.snakeBoost : copy.snakeBonus} ×${timedBonus.multiplier}`}
              aria-valuetext={`${Math.ceil(bonusRemaining / 1000)} ${copy.snakeSeconds}`} />
          )}
          <canvas className="snake-game" ref={canvasRef} width={BOARD_SIZE} height={BOARD_SIZE} tabIndex={0}
            aria-label={siteCopy.games.snakeUnlimitedBoardLabel ?? siteCopy.games.snakeBoardLabel}
            onPointerDown={(event) => {
              if (!running || !event.isPrimary || event.button !== 0) return;
              event.currentTarget.focus({ preventScroll: true });
              event.currentTarget.setPointerCapture(event.pointerId);
              pointerRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
            }}
            onPointerMove={(event) => {
              const start = pointerRef.current;
              if (!running || !start || start.id !== event.pointerId) return;
              const direction = swipeDirection(event.clientX - start.x, event.clientY - start.y);
              if (direction) {
                turn(direction);
                pointerRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
              }
            }}
            onPointerUp={() => { pointerRef.current = null; }}
            onPointerCancel={() => { pointerRef.current = null; }}
            onLostPointerCapture={() => { pointerRef.current = null; }} />
        </div>
      </div>
      <div className="snake-directions" role="group" aria-label={copy.controls}>
        {[['up', '↑'], ['left', '←'], ['down', '↓'], ['right', '→']].map(([direction, arrow]) => (
          <button key={direction} className={`snake-directions__${direction}`} type="button" aria-label={copy[direction]}
            onClick={() => { if (running) turn(direction); }}>{arrow}</button>
        ))}
      </div>
    </section>
  );
}
