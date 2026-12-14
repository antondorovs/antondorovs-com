import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import cactusOne from '../../assets/games/dino/sunset-cactus.png';
import cactusBarrel from '../../assets/games/dino/sunset-cactus-barrel.png';
import cactusPipe from '../../assets/games/dino/sunset-cactus-organ-pipe.png';
import hornedOne from '../../assets/games/dino/sunset-horned-1.png';
import hornedTwo from '../../assets/games/dino/sunset-horned-2.png';
import platedOne from '../../assets/games/dino/sunset-plated-1.png';
import platedTwo from '../../assets/games/dino/sunset-plated-2.png';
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
import { createDinoCourse, obstacleTravel, stepDinoCourse } from './dinoCourse.js';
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
  'dino-rocks-scroll', 'ground-move', 'dino-sky-clock',
  'dino-run', 'dino-crouch-run', 'dino-trail-drift', 'dino-walk',
]);
const SKY_PANORAMA = { originalWidth: 1600, width: 1920, height: 533, peakTop: 176, sunLeft: 1066, sunRight: 1247, sunY: 320 };
const cacti = {
  small: [
    { image: cactusPear, variant: 'pear' },
    { image: cactusBarrel, variant: 'barrel' },
  ],
  large: [
    { image: cactusOne, variant: 'single' },
    { image: cactusColumn, variant: 'column' },
    { image: cactusPipe, variant: 'organ-pipe' },
  ],
};
const walkers = [
  { images: [hornedOne, hornedTwo], variant: 'horned' },
  { images: [platedOne, platedTwo], variant: 'plated' },
];
const WALKER_CHANCE = 1 / 6;
const pterosaurHeights = ['low', 'middle', 'high'];
const mobilePterosaurHeights = ['low', 'high'];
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

function obstacleSprites({ kind, count }, touch) {
  if (kind === 'flying') {
    const height = randomItem(touch ? mobilePterosaurHeights : pterosaurHeights);
    return [{ className: `dino-game__pterosaur dino-game__pterosaur--${height}`, style: pterosaurFrames }];
  }
  const walker = kind === 'large' && Math.random() < WALKER_CHANCE ? randomItem(walkers) : null;
  return Array.from({ length: count }, (_, index) => {
    if (index === 0 && walker) {
      const { images, variant } = walker;
      return {
        className: `dino-game__walker dino-game__walker--${variant}`,
        style: { '--dino-walk-one': `url(${images[0]})`, '--dino-walk-two': `url(${images[1]})` },
      };
    }
    const { image, variant } = randomItem(cacti[kind]);
    return { className: `dino-game__cactus dino-game__cactus--${variant}`, style: { backgroundImage: `url(${image})` } };
  });
}

export function DinoGame() {
  const dinoRef = useRef(null);
  const stageRef = useRef(null);
  const courseRef = useRef(null);
  courseRef.current ??= createDinoCourse();
  const activeObstacles = useRef([]);
  const startSpeed = useRef(null);
  const jumpMotion = useRef(null);
  const [score, setScore] = useState(0);
  const [isJumping, setIsJumping] = useState(false);
  const [crouchControls, setCrouchControls] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [round, setRound] = useState(0);
  const [obstacles, setObstacles] = useState([]);
  const [muted, setMuted] = useState(readDinoMute);
  const [audio] = useState(createDinoAudio);
  const copy = useSiteCopy();
  const { running, fieldRef, copy: gameCopy } = useGameSession();
  const soundActive = running && !isGameOver && !muted;
  const pose = isJumping ? 'jump' : crouchControls.length > 0 ? 'crouch' : 'run';
  const beginJump = useCallback(() => {
    if (jumpMotion.current) return;
    const openingSpeed = startSpeed.current ?? dinoStartingSpeed(stageRef.current.clientWidth);
    jumpMotion.current = startDinoJump(dinoRunningSpeed(courseRef.current.frame, openingSpeed));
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

      stage.style.setProperty('--dino-panorama-width', `${tileWidth}px`);
      stage.style.setProperty('--dino-panorama-height', `${panelHeight}px`);
      stage.style.setProperty('--dino-panorama-drop', `${verticalOffset}px`);
      stage.style.setProperty('--dino-panorama-origin', `${sunCenter - sunRadius - SKY_PANORAMA.sunLeft * scale}px`);

      stage.style.setProperty('--dino-moon-size', `${2 * moonRadius}px`);
      stage.style.setProperty('--dino-moon-left', `${sunCenter - moonRadius}px`);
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
      ...Object.values(cacti).flat().map(({ image }) => image),
      ...walkers.flatMap(({ images }) => images),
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
    const course = courseRef.current;
    const touch = window.matchMedia('(any-pointer: coarse)').matches;
    let previousTime;
    let remaining = 0;
    let frame;
    const update = (now) => {
      remaining += Math.min(now - (previousTime ?? now), 50);
      previousTime = now;
      const wasNight = course.night;
      let speed = dinoRunningSpeed(course.frame, startSpeed.current);
      let spawned = false;
      while (remaining >= DINO_FRAME_MS) {
        remaining -= DINO_FRAME_MS;
        speed = dinoRunningSpeed(course.frame + 1, startSpeed.current);
        const obstacle = stepDinoCourse(course, speed);
        if (obstacle) {
          activeObstacles.current = [...activeObstacles.current, { ...obstacle, sprites: obstacleSprites(obstacle, touch) }];
          spawned = true;
        }
        if (jumpMotion.current && !stepDinoJump(jumpMotion.current)) {
          jumpMotion.current = null;
          setIsJumping(false);
        }
      }
      const dino = dinoRef.current;
      const lift = -(jumpMotion.current?.height ?? 0);
      dino.style.setProperty('--dino-lift', `${lift}px`);
      for (const [motion, distance] of Object.entries(course.travel)) {
        stage.style.setProperty(`--dino-travel-${motion}`, `${distance}px`);
      }
      if (wasNight !== course.night) stage.dataset.dinoNight = String(course.night);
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
        return;
      }
      const stageWidth = stage.clientWidth;
      const active = activeObstacles.current;
      const remainingObstacles = active.filter(obstacle => (
        obstacleTravel(obstacle, course) < stageWidth + obstacle.lead + obstacle.width
      ));
      const passed = active.length - remainingObstacles.length;
      if (passed) setScore(current => current + passed);
      if (spawned || passed) {
        activeObstacles.current = remainingObstacles;
        setObstacles(remainingObstacles);
      }
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [running, isGameOver, round]);

  const restartGame = useCallback(() => {
    courseRef.current = createDinoCourse();
    activeObstacles.current = [];
    startSpeed.current = null;
    jumpMotion.current = null;
    setScore(0);
    setIsJumping(false);
    setCrouchControls([]);
    setIsGameOver(false);
    setRound((value) => value + 1);
    setObstacles([]);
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
          </div>
          <div className="dino-game__moon" />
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
        {obstacles.map(({ bornAt, bornFrame, lead, motion, width, sprites }) => (
          <div key={bornFrame} className="dino-game__obstacle-group" aria-hidden="true"
            style={{ width, '--dino-obstacle-origin': `${bornAt + lead}px`, '--dino-obstacle-travel': `var(--dino-travel-${motion}, 0px)` }}>
            {sprites.map(({ className, style }, index) => <div key={index}
              className={`dino-game__obstacle ${className}`} style={style} />)}
          </div>
        ))}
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
