import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { useArcadeAudio } from '../shared/useArcadeAudio.js';
import { createFoundry, fallInterval, stepFoundry } from './prismEngine.js';
import { drawPrism, HEIGHT, WIDTH } from './drawPrism.js';
import './PrismFoundry.css';

const ACTIONS = {
  arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
  arrowup: 'rotate', w: 'rotate', arrowdown: 'down', s: 'down', ' ': 'drop',
};
const KEYS = Object.keys(ACTIONS);
const TOUCH = [['left', '←'], ['right', '→'], ['rotate', '↻'], ['down', '↓'], ['drop', '⇊']];

export function PrismFoundry() {
  const canvas = useRef(null);
  const game = useRef(null);
  if (!game.current) game.current = createFoundry();
  const elapsed = useRef(0);
  const [round, setRound] = useState({ score: 0, over: false, lines: 0 });
  const { running, copy } = useGameSession();
  const { muted, toggle, play } = useArcadeAudio('prism-foundry');

  const draw = useCallback(() => {
    const context = canvas.current?.getContext('2d');
    if (context) drawPrism(context, game.current);
  }, []);
  const act = useCallback((action) => {
    const old = game.current;
    const next = stepFoundry(old, action);
    game.current = next;
    const placed = next.board !== old.board;
    if (placed) elapsed.current = 0;
    if (next.over && !old.over) play('crash');
    else if (next.lines > old.lines) play(next.chain > 1 ? 'chain' : 'clear');
    else if (placed) play('place');
    else if (action === 'rotate' && next.piece !== old.piece) play('rotate');
    if (next.score !== old.score || next.over !== old.over) {
      setRound({ score: next.score, over: next.over, lines: next.lines });
    }
    draw();
  }, [draw, play]);
  const reset = useCallback(() => {
    game.current = createFoundry();
    elapsed.current = 0;
    setRound({ score: 0, over: false, lines: 0 });
    draw();
  }, [draw]);

  const key = useCallback((value, event) => {
    const action = ACTIONS[value];
    if (action && (!event?.repeat || (action !== 'drop' && action !== 'rotate'))) act(action);
  }, [act]);
  useGameKeys(key, KEYS);
  useGamePlay(key, round.over, round.score, reset);

  useEffect(() => {
    draw();
    if (!running) return undefined;
    let frame;
    let before;
    const tick = (now) => {
      elapsed.current += before === undefined ? 0 : Math.min(now - before, 100);
      before = now;
      const interval = fallInterval(game.current.lines);
      if (elapsed.current >= interval) {
        elapsed.current %= interval;
        act('down');
      }
      if (!game.current.over) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [act, draw, running]);

  return (
    <div className="prism-foundry" style={{ '--prism-aspect': WIDTH / HEIGHT }}>
      <GameSoundButton muted={muted} onToggle={toggle} />
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-label={copy.prismBoard}
        className="prism-foundry__field" />
      <div className="prism-foundry__buttons" role="group" aria-label={copy.prismTouch}>
        {TOUCH.map(([action, character]) => (
          <button type="button" key={action} aria-label={copy.prismActions[action]}
            onClick={() => act(action)}>{character}</button>
        ))}
      </div>
      <span className="prism-foundry__status" role="status">{copy.prismLines(round.lines)}</span>
    </div>
  );
}
