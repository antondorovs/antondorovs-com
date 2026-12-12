import { useEffect, useRef, useState } from 'react';
import { readGameRecord, saveGameRecord } from '../../games/shared/gameRecords.js';
import { useAccount } from './AccountProvider.jsx';
import { accountRequest } from './accountApi.js';
import { liveRecordGames } from './recordCategories.js';

const terminalErrors = ['signedOut', 'sessionChanged', 'passwordRequired', 'roundExpired', 'roundSubmitted', 'invalidScore'];
const newRoundToken = () => Array.from(crypto.getRandomValues(new Uint8Array(32)),
  (byte) => byte.toString(16).padStart(2, '0')).join('');

function acquireRound(round) {
  return accountRequest('roundStart', { csrf: round.csrf, body: {
    game: round.game,
    category: round.game === 'tanks' ? 'solo-v2' : round.category,
    round: round.token,
  } }).then(() => null, (error) => error.message);
}

export function useRoundRecord(game, category) {
  const { user, csrf: accountCsrf, refresh, status: sessionStatus } = useAccount();
  const csrf = category ? accountCsrf : null;
  const activeSession = useRef(csrf);
  activeSession.current = csrf;
  const roundRef = useRef(null);
  const [result, setResult] = useState(null);
  const [hasServerRound, setHasServerRound] = useState(false);
  const [guestBest, setGuestBest] = useState(() => readGameRecord(game));
  const [personal, setPersonal] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const ranked = Boolean(csrf && !user?.mustChangePassword);

  useEffect(() => {
    if (!ranked) return undefined;
    const controller = new AbortController();
    accountRequest('records', { csrf, signal: controller.signal }).then(({ records }) => {
      if (controller.signal.aborted) return;
      setPersonal((previous) => {
        const merged = { ...records[game] };
        if (previous?.csrf === csrf && previous.records) {
          for (const [key, record] of Object.entries(previous.records)) {
            if (!merged[key] || record.score > merged[key].score) merged[key] = record;
          }
        }
        return { csrf, records: merged };
      });
    }).catch((error) => {
      if (controller.signal.aborted) return;
      setPersonal((previous) => ({ csrf, records: previous?.csrf === csrf ? previous.records : null, error: error.message }));
      if (['signedOut', 'sessionChanged'].includes(error.message)) void refresh();
    });
    return () => controller.abort();
  }, [attempt, csrf, game, ranked, refresh]);

  const start = (roundCategory = category) => {
    const round = { game, category: roundCategory, csrf, blocked: Boolean(user?.mustChangePassword) };
    roundRef.current = round;
    setResult(null);
    setHasServerRound(Boolean(csrf));
    if (ranked) {
      round.token = newRoundToken();
      round.started = acquireRound(round);
    }
  };

  const updatePersonal = (round, record) => {
    if (round.csrf !== activeSession.current) return;
    setPersonal((previous) => {
      const records = previous?.csrf === round.csrf ? previous.records : null;
      const current = records?.[round.category];
      return {
        csrf: round.csrf,
        records: { ...records, [round.category]: current?.score > record.score ? current : record },
      };
    });
  };

  const saveProgress = async (score, keepalive = false) => {
    const round = roundRef.current;
    const personalBest = personal?.csrf === round?.csrf ? personal?.records?.[round?.category]?.score : 0;
    if (!liveRecordGames.has(game) || !round?.token || round.csrf !== activeSession.current || round.score !== undefined
      || score <= Math.max(personalBest ?? 0, round.progressSaved ?? 0, round.progressPending ?? 0)
      || (!keepalive && round.progressPending)) return;

    round.progressPending = score;
    try {
      if (await round.started || round.score !== undefined || round.csrf !== activeSession.current) return;
      const { record } = await accountRequest('roundProgress', {
        csrf: round.csrf,
        body: { round: round.token, score },
        keepalive,
      });
      round.progressSaved = Math.max(round.progressSaved ?? 0, score);
      updatePersonal(round, record);
    } catch {
      // The next sample can retry. The final score has its own visible save status.
    } finally {
      if (round.progressPending === score) round.progressPending = 0;
    }
  };

  const save = async (round, { retry = false, keepalive = false } = {}) => {
    if (round.csrf !== activeSession.current) {
      setResult({ round, status: 'expired' });
      return;
    }
    setResult({ round, status: 'saving' });
    try {
      const startError = await round.started;
      if (startError) {
        if (!retry || terminalErrors.includes(startError)) throw new Error(startError);
        round.started = acquireRound(round);
        const retryError = await round.started;
        if (retryError) throw new Error(retryError);
      }
      if (round.csrf !== activeSession.current) throw new Error('sessionChanged');
      const { record } = await accountRequest('roundFinish', {
        csrf: round.csrf,
        body: { round: round.token, score: round.score },
        keepalive,
      });
      updatePersonal(round, record);
      if (roundRef.current === round) setResult({ round, status: 'saved' });
      window.dispatchEvent(new Event('advs-rankings-updated'));
    } catch (error) {
      if (roundRef.current === round) {
        const status = terminalErrors.includes(error.message) ? 'expired' : 'error';
        setResult({ round, status, error: error.message });
      }
      if (['signedOut', 'sessionChanged'].includes(error.message)) void refresh();
    }
  };

  const finish = (score, keepalive = false) => {
    const round = roundRef.current;
    if (!round || round.score !== undefined) return;
    round.score = score;
    if (!round.csrf) {
      const best = saveGameRecord(game, score);
      setGuestBest((previous) => Math.max(previous, best));
      setResult({ round, status: 'guest' });
    } else if (round.blocked) {
      setResult({ round, status: 'expired', error: 'passwordRequired' });
    } else {
      void save(round, { keepalive });
    }
  };

  const clear = () => {
    roundRef.current = null;
    setHasServerRound(false);
    setResult(null);
  };
  const currentPersonal = ranked && personal?.csrf === csrf ? personal : null;
  const status = result?.round.csrf && result.round.csrf !== csrf ? 'expired' : result?.status;

  return {
    start, finish, saveProgress, clear, hasServerRound, ranked, checkingSession: Boolean(category) && sessionStatus === 'loading',
    best: category && user ? currentPersonal?.records?.[category]?.score ?? null : guestBest,
    bestStatus: ranked ? (currentPersonal?.error ? 'error' : currentPersonal ? 'ready' : 'loading') : 'ready',
    bestError: currentPersonal?.error,
    retryBest: () => {
      setPersonal(null);
      setAttempt((previous) => previous + 1);
    },
    status,
    error: result?.error,
    retry: () => { if (status === 'error') void save(result.round, { retry: true }); },
  };
}
