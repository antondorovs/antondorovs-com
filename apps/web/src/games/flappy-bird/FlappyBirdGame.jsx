import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { drawFlight, PICKUP_EFFECT_SECONDS, PICKUP_SPRITE_HEIGHT, PICKUP_SPRITE_WIDTH } from './drawFlight.js';
import { FlappyFeathers, FlappyLives } from './FlappyPickupHud.jsx';
import { FlappyScenery } from './FlappyScenery.jsx';
import { createFlappyAudio, readFlappyMute, saveFlappyMute } from './flappyAudio.js';
import {
  createFlight, FIELD_HEIGHT, flap, FLIGHT_REGIONS, getFlightRegionIndex, getStartingBambooX, stepFlight,
} from './flappyEngine.js';
import './FlappyBirdGame.css';

const FLAP_KEYS = [' ', 'arrowup', 'w'];
const STEP = 1 / 120;
const EMPTY_FEATHER_PROGRESS = { streak: 0, merging: false };
const PICKUP_DISPLAY_SIZE = {
  '--pickup-icon-width': `calc(${PICKUP_SPRITE_WIDTH} * 100cqh / ${FIELD_HEIGHT})`,
  '--pickup-icon-height': `calc(${PICKUP_SPRITE_HEIGHT} * 100cqh / ${FIELD_HEIGHT})`,
};

export function FlappyBirdGame() {
  const canvasRef = useRef(null);
  const flightRef = useRef(null);
  const pickupEffectsRef = useRef([]);
  const reducedMotionRef = useRef(false);
  const widthRef = useRef(640);
  const [score, setScore] = useState(0);
  const [passedPairs, setPassedPairs] = useState(0);
  const [over, setOver] = useState(false);
  const [spareLives, setSpareLives] = useState(0);
  const [feathers, setFeathers] = useState(EMPTY_FEATHER_PROGRESS);
  const [muted, setMuted] = useState(readFlappyMute);
  const [audio] = useState(() => createFlappyAudio(muted));
  const { running, copy, fieldRef } = useGameSession();
  const regionIndex = getFlightRegionIndex(passedPairs);
  const { id: regionId } = FLIGHT_REGIONS[regionIndex];
  const nextRegion = FLIGHT_REGIONS[regionIndex + 1];

  if (!flightRef.current) flightRef.current = createFlight();

  const paint = useCallback(() => {
    const context = canvasRef.current?.getContext('2d');
    if (context) drawFlight(context, flightRef.current, pickupEffectsRef.current, reducedMotionRef.current);
  }, []);

  const reset = useCallback(() => {
    audio.prepare();
    flightRef.current = createFlight(widthRef.current);
    pickupEffectsRef.current.length = 0;
    setScore(0);
    setPassedPairs(0);
    setOver(false);
    setSpareLives(0);
    setFeathers(EMPTY_FEATHER_PROGRESS);
    paint();
  }, [audio, paint]);
  useGamePlay(audio.prepare, over, score, reset);
  useEffect(() => audio.dispose, [audio]);
  useEffect(() => {
    audio.setAmbienceRegion(running ? regionId : null);
  }, [audio, regionId, running]);

  const lift = useCallback(() => {
    if (running && !flightRef.current.over) {
      audio.prepare();
      flap(flightRef.current);
      audio.play('flap');
    }
  }, [audio, running]);
  const handleKey = useCallback((key, event) => {
    if (!event.repeat) lift();
  }, [lift]);
  useGameKeys(handleKey, FLAP_KEYS);

  useLayoutEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      reducedMotionRef.current = preference.matches;
      paint();
    };
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, [paint]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      widthRef.current = Math.round(width * FIELD_HEIGHT / height);
      if (canvas.width !== widthRef.current) canvas.width = widthRef.current;
      if (!flightRef.current.started) flightRef.current.bamboo[0].x = getStartingBambooX(widthRef.current);
      paint();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return () => observer.disconnect();
  }, [paint]);

  useEffect(() => {
    if (!running) return undefined;

    const flight = flightRef.current;
    const effects = pickupEffectsRef.current;
    if (!flight.started) {
      flap(flight);
      audio.play('flap');
    }
    let frame;
    let previousTime;
    let remaining = 0;

    const onFlightEvent = (type, position) => {
      audio.play(type);
      if (position) effects.push({ type, ...position, age: 0 });
    };

    const update = (time) => {
      remaining += Math.min((time - (previousTime ?? time)) / 1000, 0.05);
      previousTime = time;
      const previousScore = flight.score;
      const previousPasses = flight.passedPairs;
      const previousStreak = flight.featherStreak;
      const wasMerging = flight.featherMergeTime > 0;
      const previousSpareLives = flight.spareLives;

      while (remaining >= STEP && !flight.over) {
        for (const effect of effects) effect.age += STEP;
        while (effects[0]?.age >= PICKUP_EFFECT_SECONDS) effects.shift();
        stepFlight(flight, STEP, widthRef.current, undefined, onFlightEvent);
        remaining -= STEP;
      }

      if (flight.over) effects.length = 0;
      paint();
      if (flight.score !== previousScore) setScore(flight.score);
      if (flight.passedPairs !== previousPasses) {
        audio.play('pass');
        setPassedPairs(flight.passedPairs);
      }
      if (flight.spareLives !== previousSpareLives) setSpareLives(flight.spareLives);
      const merging = flight.featherMergeTime > 0;
      if (merging && !wasMerging) audio.play('streak');
      if (flight.featherStreak !== previousStreak || merging !== wasMerging) {
        setFeathers({ streak: flight.featherStreak, merging });
      }
      if (flight.over) {
        audio.play('crash');
        setOver(true);
      }
      else frame = requestAnimationFrame(update);
    };

    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [audio, paint, running]);

  const toggleSound = () => {
    const nextMuted = !muted;
    audio.setMuted(nextMuted);
    saveFlappyMute(nextMuted);
    setMuted(nextMuted);
    if (running) fieldRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="flappy-bird" style={PICKUP_DISPLAY_SIZE}>
      <GameSoundButton muted={muted} onToggle={toggleSound} />
      <FlappyScenery region={regionId} running={running} />
      <canvas className="flappy-bird__field" ref={canvasRef} width={640} height={FIELD_HEIGHT}
        tabIndex={0} aria-label={copy.flappyControls.join('. ')}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.focus({ preventScroll: true });
          lift();
        }} />
      {running && <FlappyLives count={spareLives} label={copy.flappySpareLife} />}
      <div className="flappy-bird__hud">
        <FlappyFeathers streak={feathers.streak} merging={feathers.merging} running={running}
          label={copy.flappyFeathers} seriesCompleteLabel={copy.flappySeriesComplete} />
        {running && <div className="flappy-bird__journey" role="group" aria-label={copy.flappyPassages}>
          <span role="status">{copy.flappyRegions[regionId]}</span>
          <strong>{passedPairs}{nextRegion && `/${nextRegion.startsAt}`}</strong>
        </div>}
      </div>
    </div>
  );
}
