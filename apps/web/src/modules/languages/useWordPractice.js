import { useEffect, useMemo, useState } from 'react';
import { accountRequest } from '../account/accountApi.js';
import {
  dailyLimit, doneToday, legacyWordAttempts, localDay, rateWordRound,
  rememberAttempt, supportedWordGoal,
} from '../english/daily.js';
import {
  acknowledgeNotice, beginWords, cutoff, expired, nextMidnight, prepareWord, resumeWords, waitingToStart, wordDeadline,
} from './resumeWords.js';
import { readPractice, usePracticeSession } from './usePracticeSession.js';

function statistics(history) {
  const ratings = {};
  const learned = {};
  for (const [id, record] of Object.entries(history)) {
    if (record.firstDone) learned[id] = record.firstDone;
    if (record.last) ratings[record.last.day + ':' + id] = { ...record.last, id };
  }
  return { ratings, learned };
}

function oldAttempts(prefix, events) {
  const pending = new Map(events.map(event => [event.key, event]));
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      const attempt = readPractice(key);
      if (attempt?.key) pending.set(attempt.key, attempt);
    }
  } catch { /* Storage may be disabled. */ }
  return [...pending.values()];
}

export function useWordPractice({ cards, language, profile, legacy, choices, ordered = false }) {
  const goal = supportedWordGoal(profile.goal) ? profile.goal : dailyLimit;
  const [day, setDay] = useState(localDay);
  const [afterCutoff, setAfterCutoff] = useState(false);
  const session = usePracticeSession({
    language, profile, section: 'words',
    setup() {
      const key = 'anton-word-practice:v3:' + language + ':' + (profile.legacyKey ?? profile.key);
      const saved = readPractice(key);
      const history = saved?.history ?? {};
      const events = saved ? [] : legacyWordAttempts(cards, legacy);
      const prefix = key + ':attempt:';
      const pending = profile.csrf ? oldAttempts(prefix, events) : [];
      if (!profile.csrf) {
        for (const event of events) history[event.id] = rememberAttempt(history, event);
      }
      const restore = (saved, history, target, migrate) => resumeWords({
        saved, history, day: localDay(), goal: target ?? goal, cards, choices, ordered, migrate,
      });
      return {
        key, history, restore,
        initial: profile.csrf ? saved?.round : restore(saved?.round, history, goal, true).value,
        async prepare() {
          // Flush the old idempotent outbox before the first server snapshot.
          while (pending.length) {
            const attempts = pending.slice(0, 50);
            await accountRequest('languageProgress', { csrf: profile.csrf, body: { language, attempts, full: false } });
            pending.splice(0, attempts.length);
            for (const attempt of attempts) {
              try { localStorage.removeItem(prefix + attempt.key); } catch { /* safe to retry */ }
            }
          }
        },
      };
    },
  });
  const target = session.goal ?? goal;
  const history = session.history;
  const round = session.ready ? session.value : null;
  const stats = useMemo(() => statistics(history), [history]);

  const { update, snapshot } = session;
  useEffect(() => {
    if (!round) return;
    let timer;
    function tick() {
      if (snapshot().value !== round) return;
      const now = Date.now();
      const today = localDay(new Date(now));
      setDay(today);
      const end = cutoff(round);
      setAfterCutoff(now >= end);
      // Account preference changes are normalized by the sync channel.
      const resize = !profile.csrf && round.kind === 'daily' && round.pending.length
        && now < end && target !== round.goal;
      if (resize || expired(round, today, now)) {
        update(resumeWords({ saved: round, cards, history, day: today, goal: target, ordered, choices, now }).value);
        return;
      }
      window.clearTimeout(timer);
      const boundary = Math.min(nextMidnight(today), now < end ? end : wordDeadline(round));
      timer = window.setTimeout(tick, Math.min(60000, Math.max(1, boundary - now)));
    }
    tick();
    window.addEventListener('focus', tick);
    window.addEventListener('pageshow', tick);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', tick);
      window.removeEventListener('pageshow', tick);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [round, target, history, cards, choices, ordered, update, snapshot, profile.csrf]);

  // A suspended tab can wake up on the very click that would grade an old card.
  function canAnswer(at) {
    if (snapshot().value !== round) return false;
    const today = localDay(new Date(at));
    if (!expired(round, today, at)) return true;
    setDay(today);
    update(resumeWords({ saved: round, cards, history, day: today, goal: target, ordered, choices, now: at }).value);
    return false;
  }

  function answer({ deck }) {
    const at = Date.now();
    if (canAnswer(at)) update({ ...deck, lastActivityAt: at });
  }

  function listen() {
    const at = Date.now();
    if (!canAnswer(at)) return false;
    update({ ...round, lastActivityAt: at });
    return true;
  }

  function rate(level) {
    const at = Date.now();
    if (!canAnswer(at)) return;
    const id = round.pending[0]?.id;
    // The goal keeps its starting date, statistics use the actual date of each grade.
    const rated = rateWordRound(round, level, round.day, history[id]);
    if (rated === round) return;
    const mastered = !rated.pending.some(item => item.id === id);
    const attempt = { key: crypto.randomUUID(), id, day: localDay(new Date(at)), at, level, mastered };
    update(prepareWord({ ...rated, lastActivityAt: at }, choices),
      { ...history, [id]: rememberAttempt(history, attempt) }, attempt);
  }

  function start() {
    const current = snapshot();
    const saved = current.value;
    if (saved !== round || saved.notice || (saved.pending.length && !waitingToStart(saved))) return;
    const at = Date.now();
    const today = localDay(new Date(at));
    if (expired(saved, today, at) && !waitingToStart(saved)) {
      setDay(today);
      update(resumeWords({ saved, cards, history: current.history, day: today, goal: target, ordered, choices, now: at }).value);
      return;
    }
    update(beginWords({ saved, cards, history: current.history, day: today, size: target, ordered, choices, now: at }));
  }

  function acknowledge() {
    if (snapshot().value === round && round.notice) update(acknowledgeNotice(round));
  }

  return {
    round, todayCount: doneToday(history, day).length, target, afterCutoff,
    stats, syncFailed: session.failed, unsaved: session.unsaved,
    update: answer, rate, start, acknowledge, listen,
  };
}
