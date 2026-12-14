import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { createTanksAudio, readTanksMute, saveTanksMute } from './tanksAudio.js';
import { createTanksGame, ENEMY_TYPES, MAX_BURST, PLAYER_ARMOR, SIMULATION_STEP, stepTanksGame } from './tanksEngine.js';
import { createTanksRenderer, TILE_SIZE } from './tanksRenderer.js';
import { TanksEnemyHud, TanksPlayerHud } from './TanksHud.jsx';
import { TANKS_STAGES } from './tanksStages.js';
import './TanksGame.css';

const KEY_ACTIONS = new Map([
  ['ArrowUp', 'up'], ['ArrowRight', 'right'], ['ArrowDown', 'down'], ['ArrowLeft', 'left'],
  ['KeyW', 'up'], ['KeyD', 'right'], ['KeyS', 'down'], ['KeyA', 'left'], ['Space', 'fire'],
]);
const INITIAL_CODES = {
  arrowup: 'ArrowUp', arrowright: 'ArrowRight', arrowdown: 'ArrowDown', arrowleft: 'ArrowLeft',
  w: 'KeyW', d: 'KeyD', s: 'KeyS', a: 'KeyA', ' ': 'Space',
};
const BUTTONS = [['up', '↑'], ['left', '←'], ['down', '↓'], ['right', '→'], ['fire', null]];

function press(input, source, action) {
  if (input.held.has(source)) return;
  input.held.set(source, action);
  queueAction(input, action);
}

function queueAction(input, action) {
  if (action === 'fire') input.fire = true;
  else input.direction = action;
}

function takeInput(input) {
  let { direction, fire } = input;
  for (const action of input.held.values()) {
    if (action === 'fire') fire = true;
    else direction = action;
  }
  input.direction = null;
  input.fire = false;
  return { direction, fire };
}

function readRound(game) {
  const { player, bonus } = game;
  return {
    score: game.score, over: game.over, victory: game.victory, lives: game.lives, baseArmor: game.baseArmor,
    armorTier: PLAYER_ARMOR[player?.armorTier ?? 0], armor: player?.armor ?? 0, weapon: player?.weapon ?? 1,
    shield: Math.ceil(game.shield), bonus: bonus?.type, bonusTime: bonus ? Math.ceil(bonus.expiresAt - game.clock) : 0,
    freeze: Math.ceil(game.freeze), stageIndex: game.stageIndex, stageName: game.stage.name,
    activeEnemies: game.enemies.length, remainingEnemies: game.enemies.length + game.enemiesToSpawn,
    stageCleared: game.stageClearedAt !== null,
  };
}

export function TanksGame() {
  const { running, copy } = useGameSession();
  const { contentLanguageTag, copy: siteCopy } = useLanguage();
  const gameRef = useRef(null);
  if (!gameRef.current) gameRef.current = createTanksGame();
  const game = gameRef.current;
  const inputRef = useRef({ held: new Map(), direction: null, fire: false });
  const canvasRef = useRef(null);
  const drawRef = useRef(null);
  const [round, setRound] = useState(() => readRound(game));
  const [muted, setMuted] = useState(readTanksMute);
  const [audio] = useState(() => createTanksAudio(muted));

  const reset = useCallback(() => {
    audio.prepare();
    const newGame = createTanksGame();
    gameRef.current = newGame;
    setRound(readRound(newGame));
    drawRef.current?.(newGame);
  }, [audio]);

  useGamePlay((initialKey) => {
    audio.prepare();
    const code = INITIAL_CODES[initialKey];
    if (KEY_ACTIONS.has(code)) press(inputRef.current, code, KEY_ACTIONS.get(code));
  }, round.over, round.score, reset, round.victory);

  useEffect(() => audio.dispose, [audio]);

  useEffect(() => {
    drawRef.current = createTanksRenderer(canvasRef.current);
    drawRef.current(gameRef.current);
    return () => { drawRef.current = null; };
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const input = inputRef.current;
    const clear = () => {
      input.held.clear();
      input.direction = null;
      input.fire = false;
    };
    const keydown = (event) => {
      const action = KEY_ACTIONS.get(event.code);
      if (!action || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (action === 'fire' && event.target.closest?.('button')) return;
      event.preventDefault();
      press(input, event.code, action);
    };
    const keyup = (event) => input.held.delete(event.code);
    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('blur', clear);
    return () => {
      clear();
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', clear);
    };
  }, [running]);

  useEffect(() => {
    if (!running) return undefined;
    let previous = performance.now();
    let remaining = 0;
    let frame;
    let displayed = readRound(gameRef.current);
    const tick = (now) => {
      const current = gameRef.current;
      const player = current.player;
      const startX = player?.x;
      const startY = player?.y;
      let stepped = false;
      remaining += Math.min((now - previous) / 1000, 0.05);
      previous = now;
      while (remaining >= SIMULATION_STEP && !current.over) {
        stepTanksGame(current, takeInput(inputRef.current));
        for (const sound of current.sounds) audio.play(sound);
        stepped = true;
        remaining -= SIMULATION_STEP;
      }
      drawRef.current?.(current);
      if (stepped) {
        const moving = player === current.player && (player?.x !== startX || player?.y !== startY);
        audio.setMotor(current.over || current.stageClearedAt !== null || !current.player ? 'off' : moving ? 'driving' : 'idle');
      }
      const next = readRound(current);
      if (Object.keys(next).some((key) => next[key] !== displayed[key])) {
        displayed = next;
        setRound(displayed);
      }
      if (!current.over) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      audio.setMotor('off');
    };
  }, [audio, running]);

  function releasePointer(event) {
    inputRef.current.held.delete(event.pointerId);
  }

  function toggleSound() {
    const next = !muted;
    audio.setMuted(next);
    saveTanksMute(next);
    setMuted(next);
  }

  function renderControl([action, glyph]) {
    return (
      <button type="button" key={action} className={`tanks-controls__${action}`} aria-label={action === 'fire' ? copy.tanksFire : copy[action]}
        onPointerDown={(event) => {
          if (!running || event.button !== 0) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          press(inputRef.current, event.pointerId, action);
        }}
        onPointerUp={releasePointer} onPointerCancel={releasePointer} onLostPointerCapture={releasePointer}
        onClick={(event) => { if (running && event.detail === 0) queueAction(inputRef.current, action); }}>
        {glyph ?? copy.tanksFire}
      </button>
    );
  }

  return (
    <section className="tanks-layout" lang={contentLanguageTag}>
      <GameSoundButton muted={muted} onToggle={toggleSound} />
      <TanksPlayerHud round={round} copy={copy} stageName={siteCopy.interface.stages[round.stageIndex]} stageCount={TANKS_STAGES.length}
        armorLimit={ENEMY_TYPES[round.armorTier].armor} livesLimit={game.settings.lives}
        baseLimit={game.settings.baseArmor} weaponLimit={MAX_BURST} />
      <div className="tanks-board">
        <canvas className="tanks-canvas" ref={canvasRef} width={game.width * TILE_SIZE} height={game.height * TILE_SIZE}
          aria-label={copy.tanksBoard} />
        {round.stageCleared && <div className="tanks-stage-callout" role="status">{copy.tanksClear}</div>}
      </div>
      <TanksEnemyHud remaining={round.remainingEnemies} active={round.activeEnemies} label={copy.tanksEnemies} />
      <div className="tanks-controls" role="group" aria-label={copy.howToPlay}>
        <div className="tanks-controls__pad">{BUTTONS.slice(0, 4).map(renderControl)}</div>
        {renderControl(BUTTONS[4])}
      </div>
    </section>
  );
}
