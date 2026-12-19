import { lazy, Suspense, useEffect, useState } from 'react';
import { Header } from '../../modules/header/Header.jsx';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { useAccount } from '../../modules/account/AccountProvider.jsx';
import { AnswerChoices } from '../../modules/english/AnswerChoices.jsx';
import { Grammar } from '../../modules/english/Grammar.jsx';
import { TrainerNavigation } from '../../modules/languages/TrainerHelp.jsx';
import { SoundButton } from '../../modules/english/PracticeUI.jsx';
import { PracticeStats } from '../../modules/english/WordStats.jsx';
import { getTrainerCopy } from '../../modules/english/copy.js';
import { localDay, ratingLevels } from '../../modules/english/daily.js';
import { nextGrammarSet, recordGrammarChoice, restoreTopic } from '../../modules/english/grammarPractice.js';
import { languageWordChoices } from '../../modules/languages/deck.js';
import parts from '../../modules/languages/decks/partsOfSpeech.json';
import { partOfSpeechLabel } from '../../modules/languages/partOfSpeech.js';
import { StudyTerm } from '../../modules/languages/StudyTerm.jsx';
import { WordSession, useWordSettings } from '../../modules/languages/WordSession.jsx';
import { useVocabularyAudio } from '../../modules/languages/useVocabularyAudio.js';
import { coursePreferences, voiceForCard } from '../../modules/languages/languagePreferences.js';
import { useGrammarSession } from '../../modules/languages/usePracticeSession.js';
import { useWordPractice } from '../../modules/languages/useWordPractice.js';
import { LoadingIndicator } from '../../shared/ui/DeferredContent.jsx';
import '../EnglishPage/EnglishPage.css';
import './LanguagePage.css';

const courseLoaders = {
  fr: () => Promise.all([import('../../modules/languages/decks/fr.json'), import('../../modules/languages/grammar/fr.js')]),
  sr: () => Promise.all([import('../../modules/languages/decks/sr.json'), import('../../modules/languages/grammar/sr.js')]),
  es: () => Promise.all([import('../../modules/languages/decks/es.json'), import('../../modules/languages/grammar/es.js')]),
  de: () => Promise.all([import('../../modules/languages/decks/de.json'), import('../../modules/languages/grammar/de.js')]),
  zh: () => Promise.all([import('../../modules/languages/decks/zh.json'), import('../../modules/languages/grammar/zh.js')]),
};

const modes = ['words', 'grammar', 'stats'];

const courseViews = Object.fromEntries(Object.entries(courseLoaders).map(([id, load]) => [
  id, lazy(async () => {
    const [{ default: entries }, { default: topics }] = await load();
    const cards = entries.map(([id, term, translation, reading, hint, definition, example, exampleTranslation, ipa, audio]) => ({
      id, term, translation, reading, hint, definition, example, exampleTranslation, ipa, audio,
    }));
    const cardsById = new Map(cards.map(card => [card.id, card]));
    return { default: props => <LanguagePractice {...props} cards={cards} cardsById={cardsById} topics={topics} /> };
  }),
]));

function restore(key, topics) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* start a new session */ }
  const topic = topics.find(topic => topic.id === saved?.grammar?.round?.seriesId) ?? topics[0];
  return {
    mode: modes.includes(saved?.mode) ? saved.mode : 'words',
    deck: saved?.deck,
    stats: saved?.stats,
    grammar: {
      round: restoreTopic(topic, saved?.grammar?.round),
      history: saved?.grammar?.history ?? {},
      seen: saved?.grammar?.seen ?? {},
    },
  };
}

function CourseWord({ course, card, item, deck, onAnswer, onRate, onListen, autoplay, copy, voice, nextVoice }) {
  const playback = useVocabularyAudio({
    ...card, lang: course.speechLang, language: course.id, autoplay, voice, nextId: deck.pending[1]?.id, nextVoice, onListen,
  });
  const toTarget = item.direction === 'ru-en';
  const answer = toTarget ? card.term : card.translation;
  const label = partOfSpeechLabel(parts[card.id], course.id, copy.lang);

  const audio = <SoundButton lang={copy.lang} label={copy.pronounce} {...playback.speaker('word')} />;

  return (
    <section className="english__panel">
      <div className="english__word">
        {toTarget ? <h2 lang="ru">{card.translation}</h2> : (
          <StudyTerm label={label} audio={audio}><h2 lang={course.lang}>{card.term}</h2></StudyTerm>
        )}
        {toTarget && card.hint && <p className="english__muted" lang="ru">{card.hint}</p>}
        {!toTarget && card.reading && <p className="english__cue" lang="zh-Latn-pinyin">{card.reading}</p>}
      </div>
      <div className="english__word-answer english__reserved" role="status" aria-hidden={!deck.revealed} inert={!deck.revealed}>
        {toTarget ? (
          <StudyTerm label={label} audio={audio} visible={deck.revealed}>
            <p className="english__translation" lang={course.lang}>{answer}</p>
          </StudyTerm>
        ) : <p className="english__translation" lang="ru">{answer}</p>}
        {toTarget && card.reading && <p className="english__cue" lang="zh-Latn-pinyin">{card.reading}</p>}
        {!toTarget && card.hint && <p className="english__muted">{card.hint}</p>}
        {card.ipa && <p className="english__muted" lang="fr">/{card.ipa}/</p>}
        {card.definition && <p className="english__definition" lang={course.lang}>
          {card.definition}{' '}<SoundButton lang={copy.lang} label={copy.playDefinition} {...playback.speaker('definition')} />
        </p>}
        {card.example && <p className="english__example" lang={course.lang}>
          {card.example}{' '}<SoundButton lang={copy.lang} label={copy.playExample} {...playback.speaker('example')} />
        </p>}
        {card.exampleTranslation && <p className="english__muted" lang="ru">{card.exampleTranslation}</p>}
      </div>
      <AnswerChoices columns lang={toTarget ? course.lang : 'ru'} copy={copy} prepareAnswer={playback.prepareAnswer}
        choices={deck.choices}
        wrong={deck.wrong} correct={deck.revealed ? answer : undefined}
        onAnswer={(choice, choices) => {
          onAnswer(choice, choices, answer);
          if (autoplay && choice === answer) void playback.play('all');
        }} />
      <div className="english__rating english__reserved" role="group" aria-label={copy.rate}
        aria-hidden={!deck.revealed} inert={!deck.revealed}>
        {ratingLevels.map(level => (
          <button key={level} type="button" data-rating={level.toLowerCase()} onClick={() => { playback.stop(); onRate(level); }}>
            {copy.ratings[level]}
          </button>
        ))}
      </div>
      {playback.audioError && <p className="english__muted" role="status">{copy.audioUnavailable}</p>}
    </section>
  );
}

function LanguagePractice({ course, cards, cardsById, topics, profile, openSettings, copy, name }) {
  const key = 'anton-language-practice:v1:' + course.id + (profile.csrf ? ':' + profile.key : '');
  const [state, setState] = useState(() => restore(key, topics));
  const [unsaved, setUnsaved] = useState(false);
  const { mode } = state;
  const grammar = useGrammarSession({ profile, language: course.id, topics, initial: () => state.grammar });
  const words = useWordPractice({ cards, language: course.id, profile, legacy: profile.csrf ? null : state,
    ordered: true, choices: item => languageWordChoices(cards, cardsById.get(item.id), item.direction === 'ru-en'),
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }, [key, state]);

  function answerWord(choice, choices, answer) {
    const deck = words.round;
    if (deck.revealed || deck.wrong.includes(choice)) return;
    const solved = choice === answer;
    words.update({ deck: { ...deck, choices, revealed: solved, draft: solved ? choice : '', wrong: solved ? deck.wrong : [...deck.wrong, choice] } });
  }

  return (
    <main className="content-section english language-course">
      <h1 className="visually-hidden-counter">{name}</h1>
      <TrainerNavigation mode={mode} onChange={mode => setState(current => ({ ...current, mode }))}
        copy={copy} />
      {(unsaved || words.unsaved || grammar.unsaved) && <p role="alert">{copy.unsaved}</p>}
      {(words.syncFailed || grammar.failed) && <p role="status" className="english__muted">{copy.syncUnavailable}</p>}
      {mode === 'words' && (
        <WordSession practice={words} copy={copy} courseId={course.id} count={cards.length}
          openSettings={openSettings} signedIn={Boolean(profile.csrf)}>
          {deck => {
            const item = deck.pending[0];
            return <CourseWord key={deck.goal + ':' + deck.turn + ':' + item.id + ':' + item.direction} course={course}
              card={cardsById.get(item.id)} item={item} deck={deck} copy={copy} onAnswer={answerWord} onRate={words.rate} onListen={words.listen}
              autoplay={profile.autoplay} voice={voiceForCard(course.id, profile.voiceMode, deck.turn)}
              nextVoice={voiceForCard(course.id, profile.voiceMode, deck.turn + 1)} />;
          }}
        </WordSession>
      )}
      {!grammar.ready && mode !== 'words' && <p role="status">{copy.loading}</p>}
      {grammar.ready && mode === 'grammar' && (
        <Grammar copy={copy} topics={topics} lang={course.lang} courseId={course.id} round={grammar.state.round}
          autoplay={profile.autoplay} voiceMode={profile.voiceMode}
          onStart={topics[0].batchSize ? topic => grammar.setState(current => nextGrammarSet(current, topic)) : undefined}
          update={grammar.update}
          submit={(task, choice) => grammar.setState(current => recordGrammarChoice(current, task, choice, localDay()))} />
      )}
      {grammar.ready && mode === 'stats' && (
        <PracticeStats copy={copy} stats={words.stats} grammarHistory={grammar.state.history} />
      )}
    </main>
  );
}

export default function LanguagePage({ course }) {
  const { user, csrf, status, guestPreferences } = useAccount();
  const { language, copy: siteCopy } = useLanguage();
  const copy = getTrainerCopy(language);
  const { openSettings, settingsDialog } = useWordSettings(course.id);
  const profile = user && !user.mustChangePassword
    ? { key: 'account:' + (user.practiceKey ?? user.nickname), legacyKey: 'account:' + user.nickname, csrf, ...coursePreferences(user, course.id) }
    : { key: 'guest', csrf: null, ...coursePreferences(guestPreferences, course.id) };
  const Practice = courseViews[course.id];
  return (
    <>
      <Header activeKey="languages" courseId={course.id} />
      <div className="site-page-content" dir="ltr" lang={copy.lang}>
        <Suspense fallback={<LoadingIndicator label={copy.loading} />}>
          {status !== 'loading' && <Practice key={profile.key} course={course} profile={profile} openSettings={openSettings}
            copy={copy} name={siteCopy.interface.trainer.names[course.id]} />}
        </Suspense>
      </div>
      {settingsDialog}
    </>
  );
}
