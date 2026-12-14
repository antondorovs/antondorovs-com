import { lazy, Suspense, useEffect, useState } from 'react';
import { Header } from '../../modules/header/Header.jsx';
import { AnswerChoices } from '../../modules/english/AnswerChoices.jsx';
import { Grammar } from '../../modules/english/Grammar.jsx';
import { Icon } from '../../modules/english/PracticeUI.jsx';
import { PracticeStats } from '../../modules/english/WordStats.jsx';
import { getEnglishCopy } from '../../modules/english/copy.js';
import { dailyDeck, localDay, rate, ratingLevels } from '../../modules/english/daily.js';
import { recordGrammarChoice, restoreTopic } from '../../modules/english/grammarPractice.js';
import { mergeStats, recordWordRating } from '../../modules/english/wordStats.js';
import { languageWordChoices } from '../../modules/languages/deck.js';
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

const labels = {
  fr: 'Французский', sr: 'Сербский · латиница', es: 'Испанский', de: 'Немецкий', zh: 'Китайский',
};
const formatNumber = new Intl.NumberFormat('ru-RU');
const modes = ['words', 'grammar', 'stats'];
const sessionOptions = { ordered: true, limit: 16 };
const copy = {
  ...getEnglishCopy('ru'),
  words: 'Слова',
  learnedDefinition: 'Слово считается освоенным после оценок «Хорошо» или «Легко» в обоих направлениях.',
};
const ratings = { Again: 'Снова', Hard: 'Трудно', Good: 'Хорошо', Easy: 'Легко' };

const courseViews = Object.fromEntries(Object.entries(courseLoaders).map(([id, load]) => [
  id, lazy(async () => {
    const [{ default: entries }, { default: topics }] = await load();
    const cards = entries.map(([id, term, translation, reading, hint]) => ({ id, term, translation, reading, hint }));
    const cardsById = new Map(cards.map(card => [card.id, card]));
    return { default: props => <LanguagePractice {...props} cards={cards} cardsById={cardsById} topics={topics} /> };
  }),
]));

function restore(key, cards, topics) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* start a new session */ }
  const topic = topics.find(topic => topic.id === saved?.grammar?.round?.seriesId) ?? topics[0];
  return {
    mode: modes.includes(saved?.mode) ? saved.mode : 'words',
    deck: dailyDeck(cards, localDay(), saved?.deck, sessionOptions),
    stats: mergeStats(saved?.stats),
    grammar: {
      round: restoreTopic(topic, saved?.grammar?.round),
      history: saved?.grammar?.history ?? {},
    },
  };
}

function CourseWord({ course, cards, card, item, deck, onAnswer, onRate }) {
  const [audioError, setAudioError] = useState(false);
  const toTarget = item.direction === 'ru-en';
  const answer = toTarget ? card.term : card.translation;
  const targetLang = toTarget ? course.lang : 'ru';

  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return () => window.speechSynthesis?.cancel();
  }, []);

  function pronounce() {
    const speech = window.speechSynthesis;
    const lang = course.speechLang;
    const voice = speech?.getVoices().find(voice => voice.lang === lang)
      ?? speech?.getVoices().find(voice => voice.lang.split('-')[0] === course.id);
    if (!voice || !window.SpeechSynthesisUtterance) {
      setAudioError(true);
      return;
    }
    setAudioError(false);
    speech.cancel();
    const utterance = new SpeechSynthesisUtterance(card.term);
    utterance.lang = lang;
    utterance.voice = voice;
    utterance.rate = .85;
    utterance.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error)) setAudioError(true);
    };
    speech.speak(utterance);
  }

  const audio = (
    <button className="english__speak" type="button" aria-label={copy.pronounce} title={copy.pronounce} onClick={pronounce}>
      <Icon name="sound" />
    </button>
  );

  return (
    <section className="english__panel">
      <div className="english__word">
        <div className="english__term">
          <h2 lang={toTarget ? 'ru' : course.lang}>{toTarget ? card.translation : card.term}</h2>
          {!toTarget && audio}
        </div>
        {toTarget && card.hint && <p className="english__muted">{card.hint}</p>}
        {!toTarget && card.reading && <p className="english__cue" lang="zh-Latn-pinyin">{card.reading}</p>}
      </div>
      <div className="english__word-answer english__reserved" role="status" aria-hidden={!deck.revealed} inert={!deck.revealed}>
        <div className="english__term">
          <p className="english__translation" lang={targetLang}>{answer}</p>
          {toTarget && audio}
        </div>
        {toTarget && card.reading && <p className="english__cue" lang="zh-Latn-pinyin">{card.reading}</p>}
        {!toTarget && card.hint && <p className="english__muted">{card.hint}</p>}
      </div>
      <AnswerChoices columns lang={targetLang} copy={copy}
        createChoices={() => deck.choices ?? languageWordChoices(cards, card, toTarget)}
        wrong={deck.wrong} correct={deck.revealed ? answer : undefined}
        onAnswer={(choice, choices) => onAnswer(choice, choices, answer)} />
      <div className="english__rating english__reserved" role="group" aria-label={copy.rate}
        aria-hidden={!deck.revealed} inert={!deck.revealed}>
        {ratingLevels.map(level => (
          <button key={level} type="button" data-rating={level.toLowerCase()} onClick={() => onRate(level)}>
            {ratings[level]}
          </button>
        ))}
      </div>
      {audioError && <p className="english__muted" role="status">{copy.audioUnavailable}</p>}
    </section>
  );
}

function LanguagePractice({ course, cards, cardsById, topics }) {
  const key = 'anton-language-practice:v1:' + course.id;
  const [state, setState] = useState(() => restore(key, cards, topics));
  const [unsaved, setUnsaved] = useState(false);
  const { deck, mode, grammar, stats } = state;
  const item = deck.pending[0];

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }, [key, state]);

  function answerWord(choice, choices, answer) {
    setState(current => {
      if (current.deck !== deck || deck.revealed || deck.wrong.includes(choice)) return current;
      const solved = choice === answer;
      return {
        ...current,
        deck: { ...deck, choices, revealed: solved, draft: solved ? choice : '', wrong: solved ? deck.wrong : [...deck.wrong, choice] },
      };
    });
  }

  function rateWord(level) {
    const at = Date.now();
    const day = localDay(new Date(at));
    setState(current => {
      if (current.deck !== deck || !deck.revealed) return current;
      const rated = rate({ ...deck, day }, level);
      const mastered = !rated.pending.some(card => card.id === item.id);
      return {
        ...current,
        deck: rated.pending.length ? rated : dailyDeck(cards, day, rated, sessionOptions),
        stats: recordWordRating(current.stats, { id: item.id, day, level, at, mastered }),
      };
    });
  }

  return (
    <main className="content-section english language-course">
      <header className="language-course__heading">
        <a href="#languages">← Языковые тренажёры</a>
        <h1>{labels[course.id]}</h1>
        <p>Карточек с русским переводом: {formatNumber.format(cards.length)}</p>
      </header>
      <div className="english__modes" role="group" aria-label="Режим занятия">
        {modes.map(option => (
          <button key={option} type="button" aria-pressed={mode === option}
            onClick={() => setState(current => ({ ...current, mode: option }))}>
            <Icon name={option === 'stats' ? 'history' : option} />{copy[option]}
          </button>
        ))}
      </div>
      {unsaved && <p role="alert">{copy.unsaved}</p>}
      {mode === 'words' && (
        <CourseWord key={item.id + ':' + item.direction} course={course} cards={cards}
          card={cardsById.get(item.id)} item={item} deck={deck} onAnswer={answerWord} onRate={rateWord} />
      )}
      {mode === 'grammar' && (
        <Grammar copy={copy} topics={topics} lang={course.lang} round={grammar.round}
          update={patch => setState(current => ({ ...current, grammar: { ...current.grammar, ...patch } }))}
          submit={(task, choice) => setState(current => ({
            ...current, grammar: recordGrammarChoice(current.grammar, task, choice, localDay()),
          }))} />
      )}
      {mode === 'stats' && (
        <PracticeStats copy={copy} stats={stats} grammarHistory={grammar.history} ratingLabels={ratings} />
      )}
      <p className="english__muted language-course__source">
        Словарь адаптирован из <a href={'https://xenohunter.github.io/ankenning/decks/' + course.slug + '-for-russian-speakers/'}>Ankenning</a> (Phil Filippak).{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        <br />Прогресс сохраняется в этом браузере.
      </p>
    </main>
  );
}

export default function LanguagePage({ course }) {
  const Practice = courseViews[course.id];
  return (
    <>
      <Header activeKey="languages" />
      <div className="site-page-content" dir="ltr" lang="ru">
        <Suspense fallback={<LoadingIndicator label="Загружаем тренажёр…" />}>
          <Practice key={course.id} course={course} />
        </Suspense>
      </div>
    </>
  );
}
