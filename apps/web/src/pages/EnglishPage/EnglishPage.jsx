import { useEffect, useState } from 'react';
import { Header } from '../../modules/header/Header.jsx';
import { useAccount } from '../../modules/account/AccountProvider.jsx';
import { accountRequest } from '../../modules/account/accountApi.js';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { getEnglishCopy } from '../../modules/english/copy.js';
import { lessons, vocabulary } from '../../modules/english/data/lessons.js';
import { dailyDeck, localDay, rateAndContinue } from '../../modules/english/daily.js';
import { restore } from '../../modules/english/practice.js';
import { recordGrammarChoice, restoreTopic, startTopic } from '../../modules/english/grammarPractice.js';
import { translations } from '../../modules/english/data/translations.js';
import { topics } from '../../modules/english/data/topics.js';
import { mergeStats, recordWordRating, statsKey } from '../../modules/english/wordStats.js';
import { PracticeStats } from '../../modules/english/WordStats.jsx';
import { Words } from '../../modules/english/Words.jsx';
import { Grammar } from '../../modules/english/Grammar.jsx';
import { Icon } from '../../modules/english/PracticeUI.jsx';
import './EnglishPage.css';

const prefix = 'anton-english:v1:';

function read(key) {
  try { return localStorage.getItem(prefix + key); } catch { return null; }
}

function parse(raw) {
  try { return JSON.parse(raw); } catch { return null; }
}

function guestId() {
  const saved = read('guest-id');
  if (saved) return saved;
  const id = window.crypto?.randomUUID?.() ?? 'local';
  try { localStorage.setItem(prefix + 'guest-id', id); } catch { /* session stays in memory */ }
  return id;
}

function useProgress(key, initial) {
  const [unsaved, setUnsaved] = useState(false);
  const [state, setState] = useState(() => initial(read(key)));
  useEffect(() => {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(state));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }, [key, state]);
  const update = patch => setState(current => ({ ...current, ...patch }));
  return { state, update, setState, unsaved };
}

function startSession(raw, guest) {
  const saved = parse(raw ?? (guest ? read('daily') ?? read('lesson-2') : null));
  return {
    mode: ['words', 'grammar', 'stats'].includes(saved?.mode) ? saved.mode : 'words',
    legacyLessonId: saved?.legacyLessonId ?? saved?.lessonId,
    deck: dailyDeck(vocabulary, localDay(), saved?.deck),
    stats: mergeStats(saved?.stats),
    pendingRatings: saved?.pendingRatings ?? {},
  };
}

function startGrammar(raw, legacyLessonId, guest) {
  const saved = parse(raw ?? (guest ? read('grammar') : null));
  if (saved?.round) {
    const topic = topics.find(item => item.id === saved.round.seriesId) ?? topics[0];
    return { round: restoreTopic(topic, saved.round), history: saved.history ?? {} };
  }

  const lesson = guest && lessons.find(item => item.id === legacyLessonId);
  const previous = lesson ? restore(lesson, read(lesson.id)).round : null;
  const sameTopic = topics.find(topic => topic.id === previous?.seriesId);
  if (sameTopic) return { round: restoreTopic(sameTopic, previous), history: {} };

  const topic = topics.find(item => item.tasks.some(task => task.id === previous?.pending[0])) ?? topics[0];
  return { round: startTopic(topic), history: {} };
}

function useStatsSync(csrf, mode, pendingRatings, setState) {
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!csrf) return;
    const again = () => setRetry(value => value + 1);
    const timer = window.setInterval(again, 30000);
    window.addEventListener('online', again);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('online', again);
    };
  }, [csrf]);

  useEffect(() => {
    if (!csrf || mode !== 'stats') return;
    const controller = new AbortController();
    accountRequest('englishStats', { csrf, signal: controller.signal }).then(({ ratings, learned }) => {
      if (controller.signal.aborted) return;
      setState(current => ({ ...current, stats: mergeStats(current.stats, ratings, learned) }));
      setFailed(false);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [csrf, mode, retry, setState]);

  useEffect(() => {
    const ratings = Object.values(pendingRatings).slice(0, 50);
    if (!csrf || !ratings.length) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      accountRequest('englishRatings', { csrf, body: { ratings }, signal: controller.signal, keepalive: true })
        .then(() => {
          if (controller.signal.aborted) return;
          setState(current => {
            const remaining = { ...current.pendingRatings };
            for (const entry of ratings) {
              const key = statsKey(entry);
              if (remaining[key]?.at === entry.at) delete remaining[key];
            }
            return { ...current, pendingRatings: remaining };
          });
          setFailed(false);
        }).catch(() => {
          if (!controller.signal.aborted) setFailed(true);
        });
    }, 400);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [csrf, pendingRatings, retry, setState]);

  return failed;
}

function Practice({ copy, profile }) {
  const { state, update, setState, unsaved } = useProgress(profile.key + ':practice',
    raw => startSession(raw, profile.guest));
  const grammar = useProgress(profile.key + ':grammar',
    raw => startGrammar(raw, state.legacyLessonId, profile.guest));
  const syncFailed = useStatsSync(profile.csrf, state.mode, state.pendingRatings, setState);

  function submitGrammar(task, choice) {
    const day = localDay();
    grammar.setState(current => recordGrammarChoice(current, task, choice, day));
  }

  function rateWord(level) {
    const at = Date.now();
    const day = localDay(new Date(at));
    setState(current => {
      const deck = current.deck;
      if (!deck.revealed) return current;
      const id = deck.pending[0].id;
      const mastered = (level === 'Good' || level === 'Easy') && !deck.pending.slice(1).some(card => card.id === id);
      const entry = { id, day, level, at, mastered };
      const key = statsKey(entry);
      if (current.pendingRatings[key]?.mastered) entry.mastered = true;
      return {
        ...current,
        deck: rateAndContinue(vocabulary, deck, level, day),
        stats: recordWordRating(current.stats, entry),
        pendingRatings: profile.csrf ? { ...current.pendingRatings, [key]: entry } : current.pendingRatings,
      };
    });
  }

  return (
    <main className="content-section english">
      <h1 className="visually-hidden-counter">{copy.heading}</h1>
      <div className="english__modes" role="group" aria-label={copy.heading}>
        {['words', 'grammar', 'stats'].map(mode => (
          <button key={mode} aria-pressed={state.mode === mode} onClick={() => update({ mode })}>
            <Icon name={mode === 'stats' ? 'history' : mode} />{copy[mode]}
          </button>
        ))}
      </div>
      {(unsaved || (state.mode !== 'words' && grammar.unsaved)) && <p role="alert">{copy.unsaved}</p>}
      {state.mode === 'words' && <Words copy={copy} update={update} deck={state.deck} onRate={rateWord} />}
      {state.mode === 'grammar' && (
        <Grammar copy={copy} topics={topics} translations={translations} round={grammar.state.round} update={grammar.update} submit={submitGrammar} />
      )}
      {state.mode === 'stats' && (
        <>
          {syncFailed && <p role="status" className="english__muted">{copy.syncUnavailable}</p>}
          <PracticeStats copy={copy} stats={state.stats} grammarHistory={grammar.state.history} />
        </>
      )}
    </main>
  );
}

export default function EnglishPage() {
  const { language } = useLanguage();
  const { user, csrf, status } = useAccount();
  const [visitor] = useState(guestId);
  const profile = user && !user.mustChangePassword
    ? { key: 'account:' + (user.id ?? user.nickname), guest: false, csrf }
    : { key: 'guest:' + visitor, guest: true, csrf: null };
  return (
    <>
      <Header activeKey="languages" />
      <div className="site-page-content" dir="ltr" lang={language === 'ru' ? 'ru' : 'en'}>
        {status !== 'loading' && <Practice key={profile.key} profile={profile} copy={getEnglishCopy(language)} />}
      </div>
    </>
  );
}
