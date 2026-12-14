import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { useArcadeAudio } from '../shared/useArcadeAudio.js';
import { drawYard, HEIGHT, WIDTH } from './drawYard.js';
import { createYard, JUNCTIONS, switchJunction, tickYard, yardTickLength } from './yardEngine.js';
import './SignalYard.css';

const SWITCH_KEYS = ['1', '2', '3', '4'];
const randomYard = () => createYard(Math.floor(Math.random() * 2 ** 32));

export function SignalYard() {
  const canvas = useRef(null);
  const [visibleYard, setVisibleYard] = useState(randomYard);
  const current = useRef(visibleYard);
  const previous = useRef(visibleYard);
  const elapsed = useRef(0);
  const { running, copy } = useGameSession();
  const { muted, toggle, play } = useArcadeAudio('signal-yard');

  const draw = useCallback(() => {
    const context = canvas.current?.getContext('2d');
    if (context) drawYard(context, current.current, previous.current, Math.min(1, elapsed.current / 160));
  }, []);
  const changeSwitch = useCallback((index) => {
    const next = switchJunction(current.current, index);
    if (next === current.current) return;
    current.current = next;
    play('switch');
    setVisibleYard(current.current);
    draw();
  }, [draw, play]);
  const reset = useCallback(() => {
    current.current = randomYard();
    previous.current = current.current;
    elapsed.current = 0;
    setVisibleYard(current.current);
    draw();
  }, [draw]);
  const onKey = useCallback((key, event) => {
    const switchIndex = SWITCH_KEYS.indexOf(key);
    if (switchIndex !== -1 && !event?.repeat) changeSwitch(switchIndex);
  }, [changeSwitch]);
  useGameKeys(onKey, SWITCH_KEYS);
  useGamePlay(onKey, visibleYard.lives === 0, visibleYard.score, reset);

  useEffect(() => {
    draw();
    if (!running) return undefined;
    let frame;
    let previousTime;
    const animate = (time) => {
      if (previousTime !== undefined) elapsed.current += Math.min(time - previousTime, 80);
      previousTime = time;
      const interval = yardTickLength(current.current);
      if (elapsed.current >= interval) {
        elapsed.current -= interval;
        previous.current = current.current;
        current.current = tickYard(current.current);
        const before = previous.current;
        const next = current.current;
        if (next.lives < before.lives) play(next.lives ? 'miss' : 'crash');
        else if (next.delivered > before.delivered) play('dock');
        else if (next.nextId > before.nextId) play('dispatch');
        setVisibleYard(current.current);
      }
      draw();
      if (current.current.lives !== 0) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [draw, play, running]);

  return (
    <div className="signal-yard">
      <GameSoundButton muted={muted} onToggle={toggle} />
      <canvas ref={canvas} className="signal-yard__field" width={WIDTH} height={HEIGHT}
        aria-label={copy.yardBoard} />
      <div className="signal-yard__switches" aria-label={copy.yardSwitches} role="group">
        {JUNCTIONS.map(({ column }, index) => (
          <button key={column} type="button" aria-label={copy.yardSwitch(index + 1)}
            aria-pressed={visibleYard.switches[index]} onClick={() => changeSwitch(index)}>
            {index + 1} <span aria-hidden="true">{visibleYard.switches[index] ? '×' : '‖'}</span>
          </button>
        ))}
      </div>
      <span className="signal-yard__status" role="status">{copy.yardLives(visibleYard.lives)}</span>
    </div>
  );
}
