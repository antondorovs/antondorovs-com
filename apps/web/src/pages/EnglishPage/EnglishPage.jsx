import { useEffect, useState } from 'react';
import { Header } from '../../modules/header/Header.jsx';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { useAccount } from '../../modules/account/AccountProvider.jsx';
import { getTrainerCopy } from '../../modules/english/copy.js';
import { lessons } from '../../modules/english/data/lessons.js';
import { useGrammarSession } from '../../modules/languages/usePracticeSession.js';
import { wordChoices } from '../../modules/english/choices.js';
import { vocabulary, cardForDay } from '../../modules/english/data/vocabulary.js';
import { localDay } from '../../modules/english/daily.js';
import { WordSession, useWordSettings } from '../../modules/languages/WordSession.jsx';
import { useWordPractice } from '../../modules/languages/useWordPractice.js';
import { coursePreferences } from '../../modules/languages/languagePreferences.js';
import { restore } from '../../modules/english/practice.js';
import { nextGrammarSet, recordGrammarChoice, restoreTopic, startTopic } from '../../modules/english/grammarPractice.js';
import { translations } from '../../modules/english/data/translations.js';
import { topics } from '../../modules/english/data/topics.js';
import { PracticeStats } from '../../modules/english/WordStats.jsx';
import { Words } from '../../modules/english/Words.jsx';
import { Grammar } from '../../modules/english/Grammar.jsx';
import { TrainerNavigation } from '../../modules/languages/TrainerHelp.jsx';
import './EnglishPage.css';

const choices = (item, day) => wordChoices(cardForDay(item.id, day), item.direction);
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
    deck: saved?.deck,
    stats: saved?.stats,
    pendingRatings: saved?.pendingRatings,
  };
}

function startGrammar(raw, legacyLessonId, guest) {
  const saved = parse(raw ?? (guest ? read('grammar') : null));
  if (saved?.round) {
    const topic = topics.find(item => item.id === saved.round.seriesId) ?? topics[0];
    return { round: restoreTopic(topic, saved.round), history: saved.history ?? {}, seen: saved.seen ?? {} };
  }

  const lesson = guest && lessons.find(item => item.id === legacyLessonId);
  const previous = lesson ? restore(lesson, read(lesson.id)).round : null;
  const sameTopic = topics.find(topic => topic.id === previous?.seriesId);
  if (sameTopic) return { round: restoreTopic(sameTopic, previous), history: {} };

  const topic = topics.find(item => item.tasks.some(task => task.id === previous?.pending[0])) ?? topics[0];
  return { round: startTopic(topic), history: {} };
}

function Practice({ copy, profile, openSettings }) {
  const { state, update, unsaved } = useProgress((profile.legacyKey ?? profile.key) + ':practice',
    raw => startSession(raw, profile.guest));
  const grammar = useGrammarSession({
    profile, language: 'en', topics,
    initial: () => startGrammar(read((profile.legacyKey ?? profile.key) + ':grammar'), state.legacyLessonId, profile.guest),
  });
  const words = useWordPractice({ cards: vocabulary, language: 'en', profile, legacy: state, choices });

  function submitGrammar(task, choice) {
    const day = localDay();
    grammar.setState(current => recordGrammarChoice(current, task, choice, day));
  }

  return (
    <main className="content-section english">
      <h1 className="visually-hidden-counter">{copy.heading}</h1>
      <TrainerNavigation mode={state.mode} onChange={mode => update({ mode })} copy={copy} />
      {(unsaved || words.unsaved || (state.mode !== 'words' && grammar.unsaved)) && <p role="alert">{copy.unsaved}</p>}
      {(words.syncFailed || grammar.failed) && <p role="status" className="english__muted">{copy.syncUnavailable}</p>}
      {state.mode === 'words' && (
        <WordSession practice={words} copy={copy} courseId="en" count={vocabulary.length}
          openSettings={openSettings} signedIn={Boolean(profile.csrf)}>
          {deck => <Words copy={copy} update={words.update} deck={deck} onRate={words.rate} onListen={words.listen}
            autoplay={profile.autoplay} voiceMode={profile.voiceMode} />}
        </WordSession>
      )}
      {!grammar.ready && state.mode !== 'words' && <p role="status">{copy.loading}</p>}
      {grammar.ready && state.mode === 'grammar' && (
        <Grammar copy={copy} topics={topics} translations={translations} round={grammar.state.round}
          update={grammar.update} submit={submitGrammar} autoplay={profile.autoplay} voiceMode={profile.voiceMode}
          onStart={topic => grammar.setState(current => nextGrammarSet(current, topic))} />
      )}
      {grammar.ready && state.mode === 'stats' && <PracticeStats copy={copy} stats={words.stats} grammarHistory={grammar.state.history} />}
    </main>
  );
}

export default function EnglishPage() {
  const { user, csrf, status, guestPreferences } = useAccount();
  const { language } = useLanguage();
  const copy = getTrainerCopy(language);
  const [visitor] = useState(guestId);
  const { openSettings, settingsDialog } = useWordSettings('en');
  const profile = user && !user.mustChangePassword
    ? { key: 'account:' + (user.practiceKey ?? user.nickname), legacyKey: 'account:' + user.nickname, guest: false, csrf, ...coursePreferences(user, 'en') }
    : { key: 'guest:' + visitor, guest: true, csrf: null, ...coursePreferences(guestPreferences, 'en') };
  return (
    <>
      <Header activeKey="languages" />
      <div className="site-page-content" dir="ltr" lang={copy.lang}>
        {status !== 'loading' && <Practice key={profile.key} profile={profile} openSettings={openSettings} copy={copy} />}
      </div>
      {settingsDialog}
    </>
  );
}
