import { useCallback, useEffect, useRef, useState } from 'react';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { useArcadeAudio } from '../shared/useArcadeAudio.js';
import { drawRelay, HEIGHT, WIDTH } from './drawRelay.js';
import { createRelay, stepRelay } from './relayEngine.js';
import './LanternRelay.css';

const KEYS = {
  arrowleft: 'left', a: 'left', arrowup: 'up', w: 'up',
  arrowdown: 'down', s: 'down', arrowright: 'right', d: 'right',
  ' ': 'wait',
};
const GAME_KEYS = Object.keys(KEYS);
const BUTTONS = [['left', '←'], ['up', '↑'], ['down', '↓'], ['right', '→'], ['wait', '⌛']];

export function LanternRelay() {
  const canvas = useRef(null);
  const [game, setGame] = useState(createRelay);
  const current = useRef(game);
  const { copy, fieldRef, running } = useGameSession();
  const { muted, toggle, play } = useArcadeAudio('lantern-relay');
  const move = useCallback((direction) => {
    if (!running) return;
    const next = stepRelay(current.current, direction);
    if (current.current === next) return;
    current.current = next;
    setGame(next);
    if (next.cue) play(next.cue);
  }, [play, running]);
  const onKey = useCallback((key, event) => {
    if (KEYS[key] && !event?.repeat) move(KEYS[key]);
  }, [move]);
  const reset = useCallback(() => {
    current.current = createRelay();
    setGame(current.current);
  }, []);

  useGameKeys(onKey, GAME_KEYS);
  useGamePlay(onKey, !game.lives, game.score, reset);
  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (context) drawRelay(context, game);
  }, [game]);

  return (
    <div className="lantern-relay">
      <GameSoundButton muted={muted} onToggle={toggle} />
      <canvas ref={canvas} className="lantern-relay__field" width={WIDTH} height={HEIGHT}
        aria-label="Lantern Relay" />
      <div className="lantern-relay__buttons" role="group" aria-label={copy.controls}>
        {BUTTONS.map(([direction, icon]) => (
          <button type="button" key={direction}
            aria-label={direction === 'wait' ? copy.relayWait : copy[direction]}
            aria-keyshortcuts={direction === 'wait' ? 'Space' : undefined}
            title={direction === 'wait' ? copy.relayWait : undefined}
            onClick={(event) => {
              move(direction);
              if (event.detail > 0) fieldRef.current?.focus({ preventScroll: true });
            }}>{icon}</button>
        ))}
      </div>
      <span className="lantern-relay__status" role="status">{copy.yardLives(game.lives)} · {copy.relayCharge(game.energy)}</span>
    </div>
  );
}
