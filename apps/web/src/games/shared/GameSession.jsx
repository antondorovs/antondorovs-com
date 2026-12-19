import { createContext, useContext, useEffect, useMemo, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { GameIconButton } from './GameIconButton.jsx';
import playIcon from '../../assets/icons/game-play.svg?raw';
import pauseIcon from '../../assets/icons/game-pause.svg?raw';
import fullscreenIcon from '../../assets/icons/game-fullscreen.svg?raw';
import exitFullscreenIcon from '../../assets/icons/game-exit-fullscreen.svg?raw';
import { getGameModeCopy } from './gameModeCopy.js';
import { accountErrorText } from '../../modules/account/accountCopy.js';
import { featuredRecordCategory, lifeFieldSizes, liveRecordGames } from '../../modules/account/recordCategories.js';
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
export function useGamePlay(onPlay, over = false, score = 0, onFinish = onPlay, won = false, resultMessage = null) {
  const { playHandlerRef, finishHandlerRef, setRound } = useGameSession();
  useEffect(() => {
    playHandlerRef.current = onPlay;
    return () => { playHandlerRef.current = null; };
  }, [onPlay, playHandlerRef]);
  useEffect(() => {
    finishHandlerRef.current = onFinish;
    return () => { finishHandlerRef.current = null; };
  }, [onFinish, finishHandlerRef]);
  useEffect(() => { setRound({ over, score, won, ready: true, resultMessage }); }, [over, score, won, resultMessage, setRound]);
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
  const { contentLanguageTag: uiLanguage, copy: siteCopy, accountCopy } = useLanguage();
  const copy = useMemo(() => getGameModeCopy(siteCopy.interface.game), [siteCopy]);
  const [active, setActive] = useState(false);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(true);
  const [{ over: gameOver, score, won, ready, resultMessage }, setRound] = useState({ over: false, score: 0, won: false, ready: false });
  const [finishedRound, setFinishedRound] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [lifeCategory, setLifeCategory] = useState(`${lifeFieldSizes[0]}x${lifeFieldSizes[0]}`);
  const [toolbarActions, setToolbarActions] = useState(null);
  const [startOptionsTarget, setStartOptionsTarget] = useState(null);
  const soundUnlockRef = useRef(null);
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
    'night-circuit': copy.nightCircuitControls,
    'ember-court': copy.emberCourtControls,
    'prism-foundry': copy.prismControls,
    'signal-yard': copy.yardControls,
    'lantern-relay': [copy.snakeControls[0], `Space · ${copy.relayWait}`],
  }[gameKey];
  const panelState = roundOver ? 'over' : started ? 'paused' : 'start';
  const endMessage = resultMessage || (won ? copy.tanksVictory : copy.gameOver);
  const showPanel = !running;
  const description = copy.descriptions[gameKey];
  const category = gameKey === 'game-of-life' ? lifeCategory : featuredRecordCategory[gameKey];
  const record = useRoundRecord(gameKey, category);
  const canPlay = ready && !record.checkingSession;
  const bestLabel = gameKey === 'game-of-life' ? copy.bestGenerations : copy.record;
  const scoreLabel = { 'game-of-life': copy.generations, 'ember-court': copy.emberCourt.returns }[gameKey] ?? copy.score;
  const bestScore = record.bestStatus === 'loading' ? '…' : record.best ?? '—';
  const shownBest = record.ranked || record.hasServerRound ? bestScore : Math.max(record.best ?? 0, score);

  const finishRecord = useEffectEvent((finalScore) => record.finish(finalScore));
  const sampleLiveRecord = useEffectEvent((keepalive = false) => {
    if (started && !roundOver && score > 0) void record.saveProgress(score, keepalive);
  });
  const finishLiveRecordOnExit = useEffectEvent(() => {
    if (started && !roundOver && score > 0) record.finish(score, true);
  });

  useEffect(() => {
    if (!liveRecordGames.has(gameKey)) return undefined;
    const timer = window.setInterval(() => sampleLiveRecord(), 1500);
    const onPageHide = (event) => {
      if (event.persisted) sampleLiveRecord(true);
      else finishLiveRecordOnExit();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', onPageHide);
      finishLiveRecordOnExit();
    };
  }, [gameKey]);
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
    soundUnlockRef.current?.();
    if ((!started || roundOver) && gameKey !== 'game-of-life') record.start();
    if (roundOver) {
      if (gameKey === 'game-of-life') record.clear();
      finishHandlerRef.current?.();
      setFinishedRound(false);
      setRound((current) => ({ ...current, over: false, won: false, score: 0, resultMessage: null }));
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
    setRound((current) => ({ ...current, over: false, won: false, score: 0, resultMessage: null }));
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
          <span>{scoreLabel}: <strong>{score}</strong></span>
        </div>}
        <div className="game-session__actions" lang={uiLanguage} ref={setToolbarActions}>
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
        <GameSessionContext.Provider value={{ running, fullscreen, copy, fieldRef, playHandlerRef, finishHandlerRef, setRound, toolbarActions,
          soundUnlockRef, startOptionsTarget,
          setLifeCategory, startRecordRound: record.start }}>
          <div className="game-session__game" inert={!running ? true : undefined}>{children}</div>
        </GameSessionContext.Provider>
        {showPanel && <div className="game-session__overlay">
          <section className="game-session__card" role="dialog"
            aria-labelledby={panelState === 'over' ? undefined : 'game-panel-title'}
            aria-label={panelState === 'over' ? endMessage : undefined}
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
            {panelState === 'start' && gameKey === 'ember-court' && <div ref={setStartOptionsTarget} />}
            {panelState === 'start' && <div className="game-session__result">
              <p>{bestLabel}: <strong>{bestScore}</strong></p>
              <p className="game-session__start-hint">{record.checkingSession ? accountCopy.loading : copy.startHint}</p>
              {liveRecordGames.has(gameKey) && !record.ranked && !record.checkingSession && (
                <p>{copy.liveRecordGuestHint}</p>
              )}
            </div>}
            {panelState === 'paused' && <div className="game-session__result" role="status">
              <p className="game-session__message">{copy.paused}</p>
              <p>{scoreLabel}: <strong>{score}</strong></p>
              <p className="game-session__record">{bestLabel}: <strong>{shownBest}</strong></p>
            </div>}
            {panelState === 'over' && <div className="game-session__result" role="status">
              <p className="game-session__message">{endMessage}</p>
              <p>{scoreLabel}: <strong>{score}</strong></p>
              <p className="game-session__record">{bestLabel}: <strong>{shownBest}</strong></p>
            </div>}
            {record.bestStatus === 'error' && <div>
              <p role="alert">{accountErrorText(accountCopy, record.bestError)}</p>
              <button type="button" onClick={record.retryBest}>{accountCopy.retry}</button>
            </div>}
            {panelState === 'over' && <RoundSaveStatus record={record} copy={accountCopy} />}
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
