import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { useArcadeAudio } from '../shared/useArcadeAudio.js';
import { advanceRace, createRace, HEIGHT, LANE_WIDTH, ROAD_LEFT, steer, WIDTH } from './nightCircuitEngine.js';
import { drawNightCircuit } from './drawNightCircuit.js';
import './NightCircuit.css';

const KEYS = ['arrowleft', 'arrowright', 'a', 'd'];

export function NightCircuit() {
  const canvasRef = useRef(null);
  const raceRef = useRef(null);
  if (!raceRef.current) raceRef.current = createRace();
  const [{ over, score, slowSeconds }, setResult] = useState({ over: false, score: 0, slowSeconds: 0 });
  const { running, copy } = useGameSession();
  const { muted, toggle, play } = useArcadeAudio('night-circuit');

  const changeLane = useCallback((target) => {
    const race = raceRef.current;
    const previous = race.targetLane;
    steer(race, target);
    if (race.targetLane !== previous) play('steer');
  }, [play]);

  const onKey = useCallback((key, event) => {
    if (event?.repeat) return;
    changeLane(raceRef.current.targetLane + (key === 'arrowleft' || key === 'a' ? -1 : 1));
  }, [changeLane]);

  const onPlay = useCallback((key) => {
    if (KEYS.includes(key)) onKey(key);
  }, [onKey]);

  const reset = useCallback(() => {
    const race = createRace();
    raceRef.current = race;
    setResult({ over: false, score: 0, slowSeconds: 0 });
    const context = canvasRef.current.getContext('2d');
    if (context) drawNightCircuit(context, race);
  }, []);

  useGameKeys(onKey, KEYS);
  useGamePlay(onPlay, over, score, reset);

  useEffect(() => {
    const context = canvasRef.current.getContext('2d');
    if (!context) return undefined;
    const race = raceRef.current;
    drawNightCircuit(context, race);
    if (!running || race.over) return undefined;

    let frame;
    let previous;
    const animate = (time) => {
      const elapsed = previous === undefined ? 0 : Math.min((time - previous) / 1000, 0.04);
      previous = time;
      const priorScore = race.score;
      const priorSlow = race.slowFor;
      const hadShield = race.shield;
      advanceRace(race, elapsed);
      drawNightCircuit(context, race);
      if (race.over) play('crash');
      else if (race.slowFor > priorSlow) play('slowdown');
      else if (hadShield && !race.shield) play('shield');
      else if (race.score > priorScore) play(race.score - priorScore >= 5 ? 'battery' : 'pass');
      const slowSeconds = Math.ceil(race.slowFor);
      if (race.over || race.score !== priorScore || slowSeconds !== Math.ceil(priorSlow)) {
        setResult({ over: race.over, score: race.score, slowSeconds });
      }
      if (!race.over) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [play, running]);

  const moveToPointer = (event) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - left) / width * WIDTH;
    changeLane(Math.floor((x - ROAD_LEFT) / LANE_WIDTH));
  };

  return (
    <div className="night-circuit">
      <GameSoundButton muted={muted} onToggle={toggle} />
      <canvas
        className="night-circuit__field"
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        aria-label={copy.nightCircuitBoard}
        onPointerDown={(event) => {
          if (!running || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          moveToPointer(event);
        }}
        onPointerMove={(event) => {
          if (running && event.currentTarget.hasPointerCapture(event.pointerId)) moveToPointer(event);
        }}
      />
      <span className="night-circuit__slow" role="status">
        {slowSeconds > 0 && copy.nightCircuitSlow(slowSeconds)}
      </span>
    </div>
  );
}
