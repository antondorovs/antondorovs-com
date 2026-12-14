import { useEffect, useMemo, useState } from 'react';
import { accountRequest } from '../account/accountApi.js';
import {
  adjustWordGoal, dailyLimit, doneToday, legacyWordAttempts, localDay, rateWordRound,
  rememberAttempt, restoreWordRound, startWordRound, supportedWordGoal,
} from '../english/daily.js';

const read = key => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};

function withAttempts(history, attempts) {
  if (!attempts.length) return history;
  const merged = { ...history };
  for (const attempt of attempts) merged[attempt.id] = rememberAttempt(merged, attempt);
  return merged;
}

function load(key, cards, legacy, account, ordered, goal) {
  const saved = read(key);
  const outbox = key + ':attempt:';
  const events = saved ? [] : legacyWordAttempts(cards, legacy);
  let pending = [];
  if (account) {
    try {
      pending = Object.keys(localStorage).filter(item => item.startsWith(outbox)).map(read).filter(Boolean);
    } catch { /* offline mode still works in memory */ }
    const seen = new Set(pending.map(item => item.key));
    pending.push(...events.filter(item => !seen.has(item.key)));
  }
  const history = saved?.history ?? (account ? {} : withAttempts({}, events));
  const day = localDay();
  const restored = restoreWordRound(saved?.round, cards, day);
  return {
    history, pending,
    round: restored ?? (account ? null : startWordRound(cards, history, day, 'daily', ordered, goal)),
  };
}

function statistics(history) {
  const ratings = {};
  const learned = {};
  for (const [id, record] of Object.entries(history)) {
    if (record.firstDone) learned[id] = record.firstDone;
    if (record.last) ratings[record.last.day + ':' + id] = { ...record.last, id };
  }
  return { ratings, learned };
}

export function useWordPractice({ cards, language, profile, legacy, ordered = false }) {
  const { key: profileKey, csrf } = profile;
  const goal = supportedWordGoal(profile.goal) ? profile.goal : dailyLimit;
  const key = 'anton-word-practice:v3:' + language + ':' + profileKey;
  const outbox = key + ':attempt:';
  const [state, setState] = useState(() => load(key, cards, legacy, Boolean(csrf), ordered, goal));
  const [unsaved, setUnsaved] = useState(false);
  const [syncFailed, setSyncFailed] = useState(false);
  const [day, setDay] = useState(localDay);
  const [refresh, setRefresh] = useState(0);
  const [syncedRefresh, setSyncedRefresh] = useState(-1);

  useEffect(() => {
    const updateDay = () => setDay(localDay());
    const sync = () => {
      updateDay();
      setRefresh(value => value + 1);
    };
    window.addEventListener('focus', sync);
    window.addEventListener('online', sync);
    const clock = window.setInterval(updateDay, 15000);
    const retry = syncFailed ? window.setInterval(sync, 30000) : null;
    return () => {
      window.removeEventListener('focus', sync);
      window.removeEventListener('online', sync);
      window.clearInterval(clock);
      window.clearInterval(retry);
    };
  }, [syncFailed]);

  useEffect(() => {
    try {
      for (const attempt of state.pending) {
        localStorage.setItem(outbox + attempt.key, JSON.stringify(attempt));
      }
      localStorage.setItem(key, JSON.stringify({ history: state.history, round: state.round }));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }, [key, outbox, state]);

  const pending = state.pending;
  useEffect(() => {
    if (!csrf) return undefined;
    const full = refresh !== syncedRefresh;
    if (!full && !pending.length) return undefined;
    const controller = new AbortController();
    const attempts = pending.slice(0, 50);
    const timer = window.setTimeout(async () => {
      try {
        const { history } = await accountRequest('languageProgress', {
          csrf, signal: controller.signal, keepalive: attempts.length > 0,
          body: { language, attempts, full },
        });
        if (controller.signal.aborted) return;
        const accepted = new Set(attempts.map(item => item.key));
        for (const id of accepted) {
          try { localStorage.removeItem(outbox + id); } catch { /* a retry is idempotent */ }
        }
        setState(current => {
          const remaining = current.pending.filter(item => !accepted.has(item.key));
          const nextHistory = full ? history : { ...current.history, ...history };
          const round = current.round ?? startWordRound(cards, withAttempts(nextHistory, remaining), localDay(), 'daily', ordered, goal);
          return { history: nextHistory, pending: remaining, round };
        });
        setSyncedRefresh(refresh);
        setSyncFailed(false);
      } catch {
        if (controller.signal.aborted) return;
        setSyncFailed(true);
        setState(current => current.round ? current : {
          ...current, round: startWordRound(cards, withAttempts(current.history, current.pending), localDay(), 'daily', ordered, goal),
        });
      }
    }, full && !pending.length ? 0 : 650);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [cards, csrf, goal, language, ordered, outbox, pending, refresh, syncedRefresh]);

  useEffect(() => {
    setState(current => {
      const currentRound = current.round;
      if (!currentRound) return current;
      const rollover = currentRound.day !== day && !currentRound.pending.length;
      if (!rollover && currentRound.goal === goal) return current;
      const history = withAttempts(current.history, current.pending);
      const round = rollover ? startWordRound(cards, history, day, 'daily', ordered, goal)
        : adjustWordGoal(currentRound, cards, history, day, goal, ordered);
      return round === currentRound ? current : { ...current, round };
    });
  }, [cards, day, goal, ordered]);

  const history = useMemo(() => withAttempts(state.history, pending), [state.history, pending]);
  const round = state.round;
  const today = doneToday(history, day);

  function update(patch) {
    setState(current => current.round === round ? { ...current, round: patch.deck } : current);
  }

  function rate(level) {
    const at = Date.now();
    const studiedOn = localDay(new Date(at));
    const attemptKey = crypto.randomUUID();
    setDay(studiedOn);
    setState(current => {
      if (!round || current.round !== round) return current;
      const id = round.pending[0]?.id;
      const rated = rateWordRound(round, level, studiedOn, history[id]);
      if (rated === round) return current;
      const mastered = !rated.pending.some(item => item.id === id);
      const attempt = { key: attemptKey, id, day: studiedOn, at, level, mastered };
      return csrf ? { ...current, round: rated, pending: [...current.pending, attempt] }
        : { ...current, round: rated, history: { ...current.history, [id]: rememberAttempt(current.history, attempt) } };
    });
  }

  function start(kind) {
    const today = localDay();
    setDay(today);
    setState(current => {
      if (current.round?.pending.length) return current;
      const deck = startWordRound(cards, withAttempts(current.history, current.pending), today, kind, ordered, goal);
      return deck.ids.length ? { ...current, round: deck } : current;
    });
  }

  return {
    round, todayCount: today.length, additional: Math.max(0, Math.min(goal, cards.length - today.length)),
    stats: statistics(history), syncFailed, unsaved, update, rate, start,
  };
}
