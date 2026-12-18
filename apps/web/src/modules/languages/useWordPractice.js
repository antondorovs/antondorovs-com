import { useEffect, useMemo, useState } from 'react';
import { accountRequest } from '../account/accountApi.js';
import {
  dailyLimit, doneToday, legacyWordAttempts, localDay, rateWordRound,
  nextWordCards, rememberAttempt, reviewWordRound, startWordRound, supportedWordGoal,
} from '../english/daily.js';
import { prepareWord, resumeWords } from './resumeWords.js';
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
        saved, history, day: localDay(), goal: target, cards, choices, ordered, migrate,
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

  useEffect(() => {
    const tick = () => setDay(localDay());
    const timer = window.setInterval(tick, 15000);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', tick);
    };
  }, []);

  useEffect(() => {
    if (!round || (target === round.goal && (round.day === day || round.pending.length))) return;
    session.update(resumeWords({ saved: round, cards, history, day, goal: target, ordered, choices }).value);
  }, [day, round, target, cards, history, ordered, choices, session.update]);

  function rate(level) {
    const at = Date.now();
    const studiedOn = localDay(new Date(at));
    const id = round.pending[0]?.id;
    const rated = rateWordRound(round, level, studiedOn, history[id]);
    if (rated === round) return;
    const mastered = !rated.pending.some(item => item.id === id);
    const attempt = { key: crypto.randomUUID(), id, day: studiedOn, at, level, mastered };
    setDay(studiedOn);
    session.update(prepareWord(rated, choices),
      { ...history, [id]: rememberAttempt(history, attempt) }, attempt);
  }

  const nextCards = round && !round.pending.length ? nextWordCards(cards, history, day, round) : [];
  function start(kind) {
    if (!round || round.pending.length) return;
    const today = localDay();
    const deck = kind === 'review'
      ? reviewWordRound(round, today)
      : startWordRound(nextCards, history, today, 'new', ordered, target);
    setDay(today);
    if (deck.ids.length) session.update(prepareWord(deck, choices));
  }

  const todayCount = doneToday(history, day).length;
  return {
    round, todayCount, canStartNew: nextCards.length > 0,
    stats, syncFailed: session.failed, unsaved: session.unsaved,
    update: patch => session.update(patch.deck), rate, start,
  };
}
