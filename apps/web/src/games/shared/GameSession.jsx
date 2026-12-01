import { createContext, useContext, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { GameIconButton } from './GameIconButton.jsx';
import playIcon from '../../assets/icons/game-play.svg?raw';
import pauseIcon from '../../assets/icons/game-pause.svg?raw';
import fullscreenIcon from '../../assets/icons/game-fullscreen.svg?raw';
import exitFullscreenIcon from '../../assets/icons/game-exit-fullscreen.svg?raw';
import { getGameModeCopy } from './gameModeCopy.js';
import { SNAKE_SPEEDS } from '../snake/snakeSettings.js';
import { accountErrorText, categoryLabel, getAccountCopy } from '../../modules/account/accountCopy.js';
import { recordCategories } from '../../modules/account/recordCategories.js';
import { useRoundRecord } from '../../modules/account/useRoundRecord.js';
import './GameSession.css';

const GameSessionContext = createContext(null);
export const useGameSession = () => useContext(GameSessionContext);

const physicalKey = (event) => {
  if (/^Key[A-Z]$/.test(event.code)) return event.code.slice(3).toLowerCase();
  if (event.code === 'Space') return ' ';
  return event.key.toLowerCase();
};

// The field stays mounted in every mode so exiting never resets a round.
export function useGamePlay(onPlay, over = false, score = 0, onFinish = onPlay) {
  const { playHandlerRef, finishHandlerRef, setRound } = useGameSession();
  useEffect(() => {
    playHandlerRef.current = onPlay;
    return () => { playHandlerRef.current = null; };
  }, [onPlay, playHandlerRef]);
  useEffect(() => {
    finishHandlerRef.current = onFinish;
    return () => { finishHandlerRef.current = null; };
  }, [onFinish, finishHandlerRef]);
  useEffect(() => { setRound({ over, score, ready: true }); }, [over, score, setRound]);
}

export function useGameKeys(onKey, keys) {
  const { running } = useGameSession();
  useEffect(() => {
    if (!running) return undefined;
    const handleKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = physicalKey(event);
      if (!keys.includes(key)) return;
      if (event.key === ' ' && event.target.closest('button')) return;
      event.preventDefault();
      onKey(key, event);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [running, onKey, keys]);
}

export function GameSession({ title, gameKey, children }) {
  const { contentLanguage } = useLanguage();
  const copy = getGameModeCopy(contentLanguage);
  const [active, setActive] = useState(false);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(true);
  const [{ over: gameOver, score, ready }, setRound] = useState({ over: false, score: 0, ready: false });
  const [finishedRound, setFinishedRound] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [snakeSpeed, setSnakeSpeed] = useState(SNAKE_SPEEDS.normal);
  const [lifeCategory, setLifeCategory] = useState(recordCategories['game-of-life'][0]);
  const [toolbarActions, setToolbarActions] = useState(null);
  const hasSound = gameKey === 'dino' || gameKey === 'flappy-bird' || gameKey === 'tanks';
  const sessionRef = useRef(null);
  const fieldRef = useRef(null);
  const playButtonRef = useRef(null);
  const playHandlerRef = useRef(null);
  const finishHandlerRef = useRef(null);
  const cardButtonRef = useRef(null);
  const fullscreenPending = useRef(false);
  const activeRef = useRef(active);
  activeRef.current = active;
  const roundOver = gameOver || finishedRound;
  const running = active && !paused && !roundOver;
  const playLabel = roundOver ? copy.restart : started ? copy.resume : copy.start;
  const controls = {
    snake: copy.snakeControls,
    dino: copy.dinoControls,
    'flappy-bird': copy.flappyControls,
    'game-of-life': copy.lifeControls,
    tanks: copy.tanksControls,
  }[gameKey];
  const uiLanguage = contentLanguage === 'ru' ? 'ru' : 'en';
  const panelState = roundOver ? 'over' : started ? 'paused' : 'start';
  const showPanel = !running;
  const description = copy.descriptions[gameKey];
  const category = gameKey === 'game-of-life' ? lifeCategory : gameKey === 'snake'
    ? Object.keys(SNAKE_SPEEDS).find((key) => SNAKE_SPEEDS[key] === snakeSpeed) : recordCategories[gameKey][0];
  const record = useRoundRecord(gameKey, category);
  const canPlay = ready && !record.checkingSession;
  const accountCopy = getAccountCopy(contentLanguage);
  const bestLabel = gameKey === 'game-of-life' ? copy.bestGenerations : copy.record;
  const bestScore = record.bestStatus === 'loading' ? '…' : record.best ?? '—';
  const shownBest = record.ranked || record.hasServerRound ? bestScore : Math.max(record.best ?? 0, score);

  const finishRecord = useEffectEvent((finalScore) => record.finish(finalScore));
  useEffect(() => {
    if (roundOver) finishRecord(score);
  }, [roundOver, score]);

  useEffect(() => {
    if (showPanel && canPlay && !document.activeElement?.closest('.site-header, .account-dialog')) {
      cardButtonRef.current?.focus({ preventScroll: true });
    }
  }, [showPanel, panelState, canPlay]);

  useEffect(() => {
    if (!showPanel || !canPlay || panelState !== 'start') return undefined;
    const startOnAnyKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (['Tab', 'Escape'].includes(event.key) || event.target.closest('.site-header, .account-dialog, input, textarea, select, [contenteditable="true"]')) return;
      const button = event.target.closest('button');
      if (button && (event.key === 'Enter' || (event.key === ' ' && button.hasAttribute('aria-pressed')))) return;
      event.preventDefault();
      play(physicalKey(event));
    };
    window.addEventListener('keydown', startOnAnyKey);
    return () => window.removeEventListener('keydown', startOnAnyKey);
  });

  useLayoutEffect(() => {
    if (!active) return undefined;
    const session = sessionRef.current;
    const root = document.documentElement;
    const body = document.body;
    const x = window.scrollX;
    const y = window.scrollY;
    const bodyStyles = Object.fromEntries(['position', 'top', 'left', 'width', 'overflow'].map((key) => [key, body.style[key]]));
    const rootStyles = { overflow: root.style.overflow, overscrollBehavior: root.style.overscrollBehavior };
    Object.assign(body.style, { position: 'fixed', top: `${-y}px`, left: `${-x}px`, width: '100%', overflow: 'hidden' });
    Object.assign(root.style, { overflow: 'hidden', overscrollBehavior: 'none' });
    return () => {
      Object.assign(body.style, bodyStyles);
      Object.assign(root.style, rootStyles);
      window.scrollTo({ left: x, top: y, behavior: 'instant' });
      if (document.fullscreenElement === session) document.exitFullscreen().catch(() => {});
    };
  }, [active]);

  useEffect(() => {
    const onVisibility = () => { if (document.hidden) setPaused(true); };
    const onFullscreen = () => {
      setFullscreen(document.fullscreenElement === sessionRef.current);
      setPaused(true);
    };
    const onHeaderInteraction = (event) => {
      if (event.target.closest?.('.site-header')) setPaused(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('fullscreenchange', onFullscreen);
    document.addEventListener('pointerdown', onHeaderInteraction, true);
    document.addEventListener('focusin', onHeaderInteraction);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('fullscreenchange', onFullscreen);
      document.removeEventListener('pointerdown', onHeaderInteraction, true);
      document.removeEventListener('focusin', onHeaderInteraction);
    };
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const onEscape = (event) => {
      if (event.key !== 'Escape' || event.target.closest?.('.site-header, .account-dialog')) return;
      event.preventDefault();
      setPaused(true);
      if (document.fullscreenElement === sessionRef.current) {
        document.exitFullscreen().catch(() => setFullscreenError(true));
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [active]);

  useEffect(() => {
    if (!running || gameKey !== 'snake') return undefined;
    const pauseOnSpace = (event) => {
      if (physicalKey(event) !== ' ' || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.closest('input, textarea, select, [contenteditable="true"], button')) return;
      event.preventDefault();
      setPaused(true);
    };
    window.addEventListener('keydown', pauseOnSpace, true);
    return () => window.removeEventListener('keydown', pauseOnSpace, true);
  }, [gameKey, running]);

  const play = (initialKey) => {
    if (!canPlay) return;
    if ((!started || roundOver) && gameKey !== 'game-of-life') record.start();
    if (roundOver) {
      if (gameKey === 'game-of-life') record.clear();
      finishHandlerRef.current?.();
      setFinishedRound(false);
      setRound((current) => ({ ...current, over: false, score: 0 }));
    } else {
      playHandlerRef.current?.(initialKey);
    }
    setStarted(true);
    setActive(true);
    setPaused(false);
    setFullscreenError(false);
    fieldRef.current?.focus({ preventScroll: true });
  };
  const togglePause = () => {
    if (running) {
      setPaused(true);
    } else {
      play();
    }
  };
  const finish = () => {
    if (panelState === 'paused') {
      setFinishedRound(true);
      return;
    }
    finishHandlerRef.current?.();
    record.clear();
    setFinishedRound(false);
    setStarted(false);
    setActive(false);
    setPaused(true);
    setRound((current) => ({ ...current, over: false, score: 0 }));
  };
  const toggleFullscreen = async () => {
    setPaused(true);
    setFullscreenError(false);
    if (fullscreenPending.current) return;
    fullscreenPending.current = true;
    try {
      if (document.fullscreenElement === sessionRef.current) {
        await document.exitFullscreen();
      } else {
        setActive(true);
        await sessionRef.current.requestFullscreen();
        if (!activeRef.current || !sessionRef.current?.isConnected) await document.exitFullscreen();
      }
    } catch {
      setFullscreenError(true);
    } finally {
      fullscreenPending.current = false;
    }
  };

  return (
    <section className={`game-session game-session--${gameKey}${fullscreen ? ' game-session--fullscreen' : ''}`}
      ref={sessionRef} aria-label={title} data-active={active} data-paused={!running}>
      <div className="game-session__toolbar">
        <h1 className="game-session__title">{title}</h1>
        {ready && <div className="game-session__hud" aria-live="polite" lang={uiLanguage}>
          <span>{bestLabel}: <strong>{shownBest}</strong></span>
          <span>{gameKey === 'game-of-life' ? copy.generations : copy.score}: <strong>{score}</strong></span>
        </div>}
        <div className="game-session__actions" lang={uiLanguage} ref={hasSound ? setToolbarActions : null}>
          <GameIconButton buttonRef={playButtonRef} onActivate={togglePause} onPause={() => setPaused(true)}
            disabled={!canPlay} label={running ? copy.pause : playLabel} icon={running ? pauseIcon : playIcon} />
          {document.fullscreenEnabled && <GameIconButton
            onActivate={toggleFullscreen} onPause={() => setPaused(true)}
            label={fullscreen ? copy.exitFullscreen : copy.fullscreen} aria-pressed={fullscreen}
            icon={fullscreen ? exitFullscreenIcon : fullscreenIcon} />}
        </div>
      </div>
      {fullscreenError && <p className="game-session__error" role="status" lang={uiLanguage}>{copy.fullscreenError}</p>}
      <div className="game-session__content" ref={fieldRef} tabIndex={-1} aria-label={title}>
        <GameSessionContext.Provider value={{ running, fullscreen, copy, fieldRef, playHandlerRef, finishHandlerRef, setRound, snakeSpeed, toolbarActions,
          setLifeCategory, startRecordRound: record.start }}>
          <div className="game-session__game" inert={!running ? true : undefined}>{children}</div>
        </GameSessionContext.Provider>
        {showPanel && <div className="game-session__overlay">
          <section className="game-session__card" role="dialog"
            aria-labelledby={panelState === 'over' ? undefined : 'game-panel-title'}
            aria-label={panelState === 'over' ? copy.gameOver : undefined}
            aria-describedby={panelState === 'over' ? undefined : 'game-panel-description game-panel-controls'}
            data-state={panelState} lang={uiLanguage}>
            {panelState !== 'over' && <>
              <h2 id="game-panel-title">{title}</h2>
              <p id="game-panel-description">
                {Array.isArray(description)
                  ? description.map((line) => <span className="game-session__description-line" key={line}>{line}</span>)
                  : description}
              </p>
              <div className="game-session__instructions" id="game-panel-controls">
                <h3>{copy.howToPlay}</h3>
                {controls.map((line) => <p key={line}>{line}</p>)}
              </div>
            </>}
            {panelState === 'start' && <div className="game-session__result">
              <p>{bestLabel}: <strong>{bestScore}</strong></p>
              <p className="game-session__start-hint">{record.checkingSession ? accountCopy.loading : copy.startHint}</p>
            </div>}
            {panelState === 'paused' && <div className="game-session__result" role="status">
              <p className="game-session__message">{copy.paused}</p>
              <p>{gameKey === 'game-of-life' ? copy.generations : copy.score}: <strong>{score}</strong></p>
              <p className="game-session__record">{bestLabel}: <strong>{shownBest}</strong></p>
            </div>}
            {panelState === 'over' && <div className="game-session__result" role="status">
              <p className="game-session__message">{copy.gameOver}</p>
              <p>{gameKey === 'game-of-life' ? copy.generations : copy.score}: <strong>{score}</strong></p>
              <p className="game-session__record">{bestLabel}: <strong>{shownBest}</strong></p>
            </div>}
            {record.ranked && <p>{accountCopy.category}: {categoryLabel(accountCopy, category)}</p>}
            {record.bestStatus === 'error' && <div>
              <p role="alert">{accountErrorText(accountCopy, record.bestError)}</p>
              <button type="button" onClick={record.retryBest}>{accountCopy.retry}</button>
            </div>}
            {panelState === 'over' && <RoundSaveStatus record={record} copy={accountCopy} />}
            {gameKey === 'snake' && panelState !== 'over' && (
              <label className="snake-speed">
                {copy.snakeSpeedLabel}
                <select value={snakeSpeed} disabled={record.hasServerRound} onChange={(event) => setSnakeSpeed(Number(event.target.value))}>
                  {Object.entries(SNAKE_SPEEDS).map(([speed, delay]) => (
                    <option key={speed} value={delay}>{copy.snakeSpeeds[speed]}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="game-session__card-actions">
              <button className="game-session__primary" type="button" ref={cardButtonRef} disabled={!canPlay} onClick={() => play()}>{playLabel}</button>
              {panelState !== 'start' && <button type="button" onClick={finish}>{copy.finish}</button>}
            </div>
          </section>
        </div>}
      </div>
    </section>
  );
}

function RoundSaveStatus({ record, copy }) {
  const message = {
    saving: copy.roundSaving,
    saved: copy.roundSaved,
    expired: copy.roundUnavailable,
    error: copy.roundFailed,
    guest: record.ranked ? copy.roundGuest : '',
  }[record.status];
  if (!message) return null;
  return <div>
    <p role={record.status === 'error' || record.status === 'expired' ? 'alert' : 'status'}>
      {message}{record.error && copy.errors[record.error] && ` ${copy.errors[record.error]}`}
    </p>
    {record.status === 'error' && <button type="button" onClick={record.retry}>{copy.retry}</button>}
  </div>;
}
