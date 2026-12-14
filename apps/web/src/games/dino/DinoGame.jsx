import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import cactusOne from '../../assets/games/dino/sunset-cactus.png';
import cactusTwo from '../../assets/games/dino/sunset-cactus-cluster.png';
import cactusPear from '../../assets/games/dino/sunset-cactus-pear.png';
import cactusColumn from '../../assets/games/dino/sunset-cactus-column.png';
import dinoRunOne from '../../assets/games/dino/sunset-dino-run-1.png';
import dinoRunTwo from '../../assets/games/dino/sunset-dino-run-2.png';
import dinoJump from '../../assets/games/dino/sunset-dino-jump.png';
import dinoCrouch from '../../assets/games/dino/sunset-dino-crouch.png';
import dinoCrouchTwo from '../../assets/games/dino/sunset-dino-crouch-2.png';
import pterosaurUp from '../../assets/games/dino/sunset-pterosaur-up.png';
import pterosaurDown from '../../assets/games/dino/sunset-pterosaur-down.png';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { createDinoAudio, readDinoMute, saveDinoMute } from './dinoAudio.js';
import { preloadHitMasks, spritesCollide } from './dinoCollision.js';
import {
  DINO_FPS, DINO_FRAME_MS, DINO_MAX_SPEED, DINO_START_SPEED, dinoRunningSpeed, dinoStartingSpeed,
  releaseDinoJump, startDinoJump, stepDinoJump,
} from './dinoPace.js';
import './DinoGame.css';

const JUMP_KEYS = [' ', 'arrowup', 'w'];
const CROUCH_KEYS = ['arrowdown', 's'];
const KEYS = [...JUMP_KEYS, ...CROUCH_KEYS];
const WORLD_EXIT_PADDING = 80;
const MOVING_ANIMATIONS = new Set([
  'dino-obstacle-move', 'dino-rocks-scroll', 'ground-move', 'dino-sky-clock',
  'dino-run', 'dino-crouch-run', 'dino-trail-drift',
]);
const SKY_PANORAMA = { originalWidth: 1600, width: 1920, height: 533, peakTop: 176, sunLeft: 1066, sunRight: 1247, sunY: 320 };
const cacti = [
  { image: cactusOne, variant: 'single' },
  { image: cactusPear, variant: 'pear' },
  { image: cactusColumn, variant: 'column' },
  { image: cactusTwo, variant: 'cluster' },
];
const pterosaurHeights = ['low', 'middle', 'high'];
const dinoFrames = {
  '--dino-run-one': `url(${dinoRunOne})`,
  '--dino-run-two': `url(${dinoRunTwo})`,
  '--dino-jump': `url(${dinoJump})`,
  '--dino-crouch-one': `url(${dinoCrouch})`,
  '--dino-crouch-two': `url(${dinoCrouchTwo})`,
};
const pterosaurFrames = {
  '--dino-pterosaur-up': `url(${pterosaurUp})`,
  '--dino-pterosaur-down': `url(${pterosaurDown})`,
};
const randomItem = (items) => items[Math.floor(Math.random() * items.length)];
let nextObstacleId = 0;

function createCactus() {
  const { image, variant } = randomItem(cacti);
  return {
    id: nextObstacleId += 1,
    className: `dino-game__cactus dino-game__cactus--${variant}`,
    style: { backgroundImage: `url(${image})` },
  };
}

function createObstacle() {
  if (Math.random() >= .15) return createCactus();
  return {
    id: nextObstacleId += 1,
    className: `dino-game__pterosaur dino-game__pterosaur--${randomItem(pterosaurHeights)}`,
    style: pterosaurFrames,
  };
}

export function DinoGame() {
  const dinoRef = useRef(null);
  const stageRef = useRef(null);
  const runFrames = useRef(0);
  const startSpeed = useRef(null);
  const jumpMotion = useRef(null);
  const [score, setScore] = useState(0);
  const [isJumping, setIsJumping] = useState(false);
  const [crouchControls, setCrouchControls] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [round, setRound] = useState(0);
  const [obstacles, setObstacles] = useState(() => [createCactus()]);
  const [muted, setMuted] = useState(readDinoMute);
  const [audio] = useState(createDinoAudio);
  const copy = useSiteCopy();
  const { running, fieldRef, copy: gameCopy } = useGameSession();
  const soundActive = running && !isGameOver && !muted;
  const pose = isJumping ? 'jump' : crouchControls.length > 0 ? 'crouch' : 'run';
  const beginJump = useCallback(() => {
    if (jumpMotion.current) return;
    const openingSpeed = startSpeed.current ?? dinoStartingSpeed(stageRef.current.clientWidth);
    jumpMotion.current = startDinoJump(dinoRunningSpeed(runFrames.current, openingSpeed));
    if (!muted) audio.unlock();
    setIsJumping(true);
  }, [audio, muted]);
  const jump = useCallback(() => {
    if (running && !isGameOver) beginJump();
  }, [beginJump, isGameOver, running]);
  const holdCrouch = useCallback((control, held) => {
    setCrouchControls(current => {
      if (current.includes(control) === held) return current;
      return held ? [...current, control] : current.filter(key => key !== control);
    });
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const positionPanorama = (width, height) => {
      if (width <= 0 || height <= 0) return;
      stage.style.setProperty('--dino-world-duration', `${(width + WORLD_EXIT_PADDING) / (DINO_START_SPEED * DINO_FPS)}s`);
      const scale = Math.max(width / SKY_PANORAMA.originalWidth, height / SKY_PANORAMA.height);
      const tileWidth = SKY_PANORAMA.width * scale;
      const panelHeight = SKY_PANORAMA.height * scale;
      const verticalOffset = Math.max(0, (SKY_PANORAMA.height - SKY_PANORAMA.peakTop) * scale - height + 2);
      const sunRadius = (SKY_PANORAMA.sunRight - SKY_PANORAMA.sunLeft) * scale / 2;
      const sunCenter = Math.min(width * .872, width - sunRadius - 4);
      const sunCenterY = height - panelHeight + verticalOffset + SKY_PANORAMA.sunY * scale;
      const moonRadius = sunRadius * .85;
      const moonCenter = sunCenter + tileWidth;
      // Alternate the sun and moon at the same point in successive panorama tiles.
      const cycleDistance = 2 * tileWidth;
      const sunset = sunCenter + sunRadius;
      const moonrise = moonCenter - moonRadius - width;
      // Wait for the daytime sun disk beneath the smaller moon to clear the edge too.
      const dawn = moonCenter + sunRadius;
      const sunrise = sunCenter + cycleDistance - sunRadius - width;
      stage.style.setProperty('--dino-panorama-width', `${tileWidth}px`);
      stage.style.setProperty('--dino-panorama-height', `${panelHeight}px`);
      stage.style.setProperty('--dino-panorama-drop', `${verticalOffset}px`);
      stage.style.setProperty('--dino-panorama-origin', `${sunCenter - sunRadius - SKY_PANORAMA.sunLeft * scale}px`);
      stage.style.setProperty('--dino-cycle-distance', `${cycleDistance}px`);
      stage.style.setProperty('--dino-sunset-progress', sunset / cycleDistance);
      stage.style.setProperty('--dino-dawn-progress', dawn / cycleDistance);
      stage.style.setProperty('--dino-dusk-fade', Math.min(.01, (moonrise - sunset) / cycleDistance));
      stage.style.setProperty('--dino-dawn-fade', Math.min(.01, (sunrise - dawn) / cycleDistance));
      stage.style.setProperty('--dino-moon-size', `${2 * moonRadius}px`);
      stage.style.setProperty('--dino-moon-left', `${moonCenter - moonRadius}px`);
      stage.style.setProperty('--dino-moon-top', `${sunCenterY - moonRadius}px`);
    };
    positionPanorama(stage.clientWidth, stage.clientHeight);
    const observer = new ResizeObserver(([{ contentRect }]) => positionPanorama(contentRect.width, contentRect.height));
    observer.observe(stage);
    return () => observer.disconnect();
  }, [round]);
  const handleKey = useCallback((key) => {
    if (CROUCH_KEYS.includes(key)) holdCrouch(key, true);
    else jump();
  }, [holdCrouch, jump]);
  useGameKeys(handleKey, KEYS);

  useEffect(() => audio.dispose, [audio]);

  useEffect(() => {
    if (!soundActive) return undefined;
    audio.setActive(true);
    return () => audio.setActive(false);
  }, [audio, soundActive]);

  useEffect(() => {
    if (isJumping) audio.jump();
  }, [audio, isJumping]);

  useEffect(() => {
    preloadHitMasks([
      ...cacti.map(({ image }) => image),
      dinoRunOne, dinoRunTwo, dinoJump, dinoCrouch, dinoCrouchTwo,
      pterosaurUp, pterosaurDown,
    ]);
  }, []);

  useEffect(() => {
    const releaseKey = (event) => {
      const key = event.code === 'Space' ? ' ' : /^Key[SW]$/.test(event.code) ? event.code[3].toLowerCase() : event.key.toLowerCase();
      if (CROUCH_KEYS.includes(key)) holdCrouch(key, false);
      if (JUMP_KEYS.includes(key)) releaseDinoJump(jumpMotion.current);
    };
    const releaseControls = () => setCrouchControls([]);
    window.addEventListener('keyup', releaseKey);
    window.addEventListener('blur', releaseControls);
    return () => {
      window.removeEventListener('keyup', releaseKey);
      window.removeEventListener('blur', releaseControls);
    };
  }, [holdCrouch]);

  useEffect(() => {
    if (!running || isGameOver) return undefined;
    const stage = stageRef.current;
    startSpeed.current ??= dinoStartingSpeed(stage.clientWidth);
    let previousTime;
    let remaining = 0;
    let frame;
    const update = (now) => {
      remaining += Math.min(now - (previousTime ?? now), 50);
      previousTime = now;
      while (remaining >= DINO_FRAME_MS) {
        remaining -= DINO_FRAME_MS;
        runFrames.current += 1;
        if (jumpMotion.current && !stepDinoJump(jumpMotion.current)) {
          jumpMotion.current = null;
          setIsJumping(false);
        }
      }
      const dino = dinoRef.current;
      const lift = -(jumpMotion.current?.height ?? 0);
      dino.style.setProperty('--dino-lift', `${lift}px`);
      const speed = dinoRunningSpeed(runFrames.current, startSpeed.current);
      const rate = speed / DINO_START_SPEED;
      for (const animation of stage.getAnimations({ subtree: true })) {
        if (MOVING_ANIMATIONS.has(animation.animationName)
          && (Math.abs(animation.playbackRate - rate) >= 0.001 || (speed === DINO_MAX_SPEED && animation.playbackRate !== rate))) {
          animation.updatePlaybackRate(rate);
        }
      }
      const dinoRect = dino.getBoundingClientRect();
      const obstacles = stage.querySelectorAll('.dino-game__obstacle');
      const collision = [...obstacles].some(obstacle => spritesCollide(dino, dinoRect, obstacle));
      if (collision) {
        setIsGameOver(true);
      } else {
        frame = requestAnimationFrame(update);
      }
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [running, isGameOver, round]);

  useEffect(() => {
    if (!running || isGameOver) return undefined;
    let timeoutId;
    const scheduleObstacle = () => {
      const delay = 1100 + Math.random() * 800;
      timeoutId = window.setTimeout(() => {
        const obstacle = createObstacle();
        setObstacles((current) => current.length < 3 ? [...current, obstacle] : current);
        scheduleObstacle();
      }, delay);
    };
    scheduleObstacle();
    return () => window.clearTimeout(timeoutId);
  }, [running, isGameOver]);

  const restartGame = useCallback(() => {
    runFrames.current = 0;
    startSpeed.current = null;
    jumpMotion.current = null;
    setScore(0);
    setIsJumping(false);
    setCrouchControls([]);
    setIsGameOver(false);
    setRound((value) => value + 1);
    setObstacles([createCactus()]);
  }, []);
  const startGame = useCallback((initialKey) => {
    if (isGameOver) restartGame();
    if (JUMP_KEYS.includes(initialKey)) beginJump();
    if (CROUCH_KEYS.includes(initialKey)) holdCrouch(initialKey, true);
  }, [beginJump, holdCrouch, isGameOver, restartGame]);
  useGamePlay(startGame, isGameOver, score, restartGame);

  const toggleSound = () => {
    const nextMuted = !muted;
    if (nextMuted) audio.setActive(false);
    saveDinoMute(nextMuted);
    setMuted(nextMuted);
    if (running) fieldRef.current?.focus({ preventScroll: true });
  };

  return (
    <section className="dino-game" aria-label={copy.games.dino.ariaLabel}>
      <GameSoundButton muted={muted} onToggle={toggleSound} />
      <div key={round} ref={stageRef} className={`dino-game__stage ${!running || isGameOver ? 'dino-game__stage--paused' : ''}`}
        tabIndex={0} aria-label={copy.games.dino.ariaLabel}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          jump();
        }}
        onPointerUp={(event) => { if (!event.target.closest('button')) releaseDinoJump(jumpMotion.current); }}
        onPointerCancel={(event) => { if (!event.target.closest('button')) releaseDinoJump(jumpMotion.current); }}>
        <div className="dino-game__scenery" aria-hidden="true">
          <div className="dino-game__panorama">
            <div className="dino-game__day" />
            <div className="dino-game__night" />
            <div className="dino-game__moon" />
          </div>
          <div className="dino-game__terrain">
            <div className="dino-game__rocks" />
            <div className="dino-game__ground" />
          </div>
        </div>
        <div ref={dinoRef} className={`dino-game__dino dino-game__dino--${pose}`}
          style={dinoFrames} />
        <div className="dino-game__trail" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        {obstacles.map((obstacle) => <div key={obstacle.id}
          className={`dino-game__obstacle ${obstacle.className}`}
          style={obstacle.style}
          onAnimationEnd={(event) => {
            if (event.animationName !== 'dino-obstacle-move' || !running || isGameOver) return;
            setScore((current) => current + 1);
            setObstacles((current) => current.filter(({ id }) => id !== obstacle.id));
          }} />)}
        <button type="button" className="dino-game__crouch-control"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.stopPropagation();
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            holdCrouch('touch', true);
          }}
          onLostPointerCapture={() => holdCrouch('touch', false)}
          onKeyDown={(event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return;
            event.preventDefault();
            holdCrouch('button', true);
          }}
          onKeyUp={(event) => {
            if (event.key === ' ' || event.key === 'Enter') holdCrouch('button', false);
          }}
          onBlur={() => holdCrouch('button', false)}>
          {gameCopy.dinoCrouch}
        </button>
      </div>
    </section>
  );
}
