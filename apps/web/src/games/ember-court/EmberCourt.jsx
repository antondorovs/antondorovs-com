import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGameKeys, useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { GameSoundButton } from '../shared/GameSoundButton.jsx';
import { createCourtAudio, readCourtMute, saveCourtMute } from './emberCourtAudio.js';
import { advanceMatch, createMatch, HEIGHT, opponentFor, WIDTH } from './emberCourtEngine.js';
import { isTiebreak, servingSide, visiblePoints } from './emberCourtScore.js';
import { createCourtPainter } from './drawEmberCourt.js';
import './EmberCourt.css';

const KEYS = ['arrowleft', 'arrowright', 'a', 'd'];
const LEFT = ['arrowleft', 'a'];
const RIGHT = ['arrowright', 'd'];
const STEP = 1 / 120;
const quietEvents = new Set(['hit', 'rail']);

function matchStatus(match) {
  const { score, returns, matchesWon, over, notice, effect, bonus, lastMatch } = match;
  return {
    returns, matchesWon, over, notice, lastMatch,
    points: [visiblePoints(score, 0), visiblePoints(score, 1)],
    games: score.games,
    sets: score.sets.slice(),
    lastSet: score.lastSet,
    server: score.winner === null ? servingSide(score) : null,
    tiebreak: isTiebreak(score),
    opponent: score.winner === 0 ? matchesWon : matchesWon + 1,
    effect: effect ? { kind: effect.kind, seconds: Math.ceil(effect.remaining) } : null,
    offered: bonus?.kind,
  };
}

function Scoreboard({ status, text }) {
  const { notice, opponent, server, points, games, sets, lastSet, tiebreak, effect, offered } = status;
  const deuce = !tiebreak && points[0] === 40 && points[1] === 40;
  let message = text.serving(server);
  if (tiebreak || deuce) message = `${tiebreak ? text.tiebreak : text.deuce} · ${message}`;
  if (notice?.result === 'game') message = notice.side === 0 ? text.gameWon : text.gameLost;
  if (notice?.result === 'set' && lastSet) message = text.setResult(notice.side, lastSet.join('–'));
  if (notice?.result === 'match') message = text.matchResult(notice.side, sets.join('–'));

  return (
    <div className="ember-court__score" style={{ '--ember-opponent': opponentFor(opponent - 1).color }}>
      <table aria-label={text.board}>
        <thead>
          <tr><td /><th scope="col">{text.sets}</th><th scope="col">{text.games}</th><th scope="col">{text.points}</th></tr>
        </thead>
        <tbody>
          {[text.player, text.opponent(opponent)].map((side, index) => (
            <tr key={index} className={index ? 'ember-court__opponent' : 'ember-court__player'}>
              <th scope="row">
                <span className="ember-court__side-dot" data-serving={server === index} aria-hidden="true" />
                {side}
              </th>
              <td>{sets[index]}</td>
              <td>{games[index]}</td>
              <td>{points[index] === 'ad' ? text.advantage : points[index]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ember-court__status">
        <span role="status">{message}</span>
        {(effect || offered) && <span className="ember-court__bonus">
          {text.bonuses[effect?.kind ?? offered]}{effect && ` · ${effect.seconds}${text.seconds}`}
        </span>}
      </div>
    </div>
  );
}

export function EmberCourt() {
  const canvas = useRef(null);
  const painter = useRef(null);
  const match = useRef(null);
  match.current ??= createMatch();
  const held = useRef(new Set());
  const pointer = useRef(null);
  const [status, setStatus] = useState(() => matchStatus(match.current));
  const [muted, setMuted] = useState(readCourtMute);
  const muteRef = useRef(muted);
  const [audio] = useState(createCourtAudio);
  const { running, copy, fieldRef } = useGameSession();

  const press = useCallback(key => held.current.add(key), []);
  const reset = useCallback(() => {
    match.current = createMatch();
    held.current.clear();
    pointer.current = null;
    audio.stop();
    setStatus(matchStatus(match.current));
    painter.current?.paint(match.current);
  }, [audio]);
  const play = useCallback(key => {
    if (!muteRef.current) audio.unlock();
    if (KEYS.includes(key)) press(key);
  }, [audio, press]);
  useGameKeys(press, KEYS);
  const lastMatch = status.lastMatch;
  const resultMessage = lastMatch
    ? `${copy.emberCourt.matchResult(lastMatch.side, lastMatch.sets.join('–'))} · ${copy.emberCourt.opponent(lastMatch.opponent)}`
    : null;
  useGamePlay(play, status.over, status.returns, reset, false, resultMessage);

  useLayoutEffect(() => {
    const court = canvas.current;
    const view = createCourtPainter(court);
    if (!view) return undefined;
    painter.current = view;
    const resize = () => {
      const { width, height } = court.getBoundingClientRect();
      if (!width || !height) return;
      view.resize(width, height, Math.min(window.devicePixelRatio || 1, 2.5));
      view.paint(match.current);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(court);
    return () => {
      painter.current = null;
      observer.disconnect();
    };
  }, []);

  useEffect(() => audio.dispose, [audio]);

  useEffect(() => {
    const clear = () => {
      held.current.clear();
      pointer.current = null;
    };
    if (!running) {
      clear();
      // Let the final match cue finish when the result overlay opens.
      if (!match.current.over) audio.stop();
      return undefined;
    }
    if (!muteRef.current) audio.unlock();

    const release = (event) => {
      const key = /^Key[AD]$/.test(event.code) ? event.code.slice(3).toLowerCase() : event.key.toLowerCase();
      held.current.delete(key);
    };
    window.addEventListener('keyup', release);
    window.addEventListener('blur', clear);

    let frame;
    let previous;
    let accumulator = 0;
    const loop = (time) => {
      if (previous !== undefined) accumulator += Math.min((time - previous) / 1000, .05);
      previous = time;
      const game = match.current;
      const left = LEFT.some(key => held.current.has(key));
      const right = RIGHT.some(key => held.current.has(key));
      let target = pointer.current ?? game.playerX;
      if (left !== right) {
        pointer.current = null;
        target = left ? 0 : WIDTH;
      }
      let changed = false;
      const bonusBefore = game.bonus;
      const secondsBefore = Math.ceil(game.effect?.remaining ?? 0);
      while (accumulator >= STEP && !game.over) {
        const event = advanceMatch(game, target, STEP);
        if (event && !muteRef.current) audio.play(event);
        if (event && !quietEvents.has(event)) changed = true;
        accumulator -= STEP;
      }
      painter.current?.paint(game);
      if (changed || bonusBefore !== game.bonus || secondsBefore !== Math.ceil(game.effect?.remaining ?? 0)) {
        setStatus(matchStatus(game));
      }
      if (!game.over) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', clear);
    };
  }, [audio, running]);

  const aim = (event) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    pointer.current = (event.clientX - left) * WIDTH / width;
  };
  const toggleSound = () => {
    muteRef.current = !muteRef.current;
    setMuted(muteRef.current);
    saveCourtMute(muteRef.current);
    if (muteRef.current) audio.stop();
    else audio.unlock();
    if (running) fieldRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="ember-court">
      <GameSoundButton muted={muted} onToggle={toggleSound} />
      <div className="ember-court__layout">
        <Scoreboard status={status} text={copy.emberCourt} />
        <canvas ref={canvas} className="ember-court__field" width={WIDTH} height={HEIGHT} aria-label={copy.emberCourtBoard}
          onPointerDown={(event) => {
            if (!running || !event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            aim(event);
          }}
          onPointerMove={(event) => {
            if (running && event.currentTarget.hasPointerCapture(event.pointerId)) aim(event);
          }}
        />
      </div>
    </div>
  );
}
