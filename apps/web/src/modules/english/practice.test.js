import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { lessons, vocabulary, taskCount } from './data/lessons.js';
import { isCorrect, solution } from './answers.js';
import { advance, checkAnswer, newSeries, randomTopic, restore, topicResult, tryGrammarChoice } from './practice.js';
import { dailyDeck, directions, localDay, rate, rateAndContinue } from './daily.js';
import { currentWordStats, mergeStats, recordWordRating } from './wordStats.js';
import { answerQuestion, grammarScore, grammarWeek, recordGrammarChoice, restoreTopic, startTopic } from './grammarPractice.js';
import { meanings } from './data/meanings.js';
import { shuffled, wordChoices } from './choices.js';
import { wordGroups } from './data/wordGroups.js';
import { ipa } from './data/pronunciation.js';
import { topics } from './data/topics.js';
import { translations } from './data/translations.js';

const lesson = lessons.find(item => item.id === 'lesson-2');
const tasks = lesson.series.flatMap(series => series.tasks);
const find = id => tasks.find(task => task.id === id);

test('three sets use the five cards and provide unambiguous answer keys and explanations', () => {
  const words = new Set(lesson.cards.map(card => card.id));
  assert.equal(words.size, 5);
  assert.equal(lesson.series.length, 3);
  assert.equal(new Set(tasks.map(task => task.id)).size, 30);
  for (const series of lesson.series) {
    assert.equal(series.tasks.length, 10);
    assert.deepEqual(new Set(series.tasks.map(task => task.word)), words);
  }
  for (const task of tasks) {
    assert.match(task.reason, /[а-я]/i);
    assert.ok(!solution(task).includes('___'));
    assert.ok(isCorrect(task, solution(task)), task.id);
    assert.ok(!isCorrect(task, task.prompt), task.id);
    if (task.choices) assert.equal(task.choices.filter(option => isCorrect(task, option)).length, 1);
    for (const answer of task.answers) assert.ok(isCorrect(task, answer.toUpperCase()));
  }
});

test('accepts full sentences, short and long forms, both apostrophes and extra spaces', () => {
  const first = find('ferry-seats');
  for (const answer of ['  hAVE   just Managed  ', "We’ve just managed", "'ve just managed",
    "We've just managed to get two seats on the ferry. Here are our tickets!"]) {
    assert.ok(isCorrect(first, answer));
  }
  assert.ok(isCorrect(find('missing-key'), "HAVEN'T identified"));
  assert.ok(isCorrect(find('night-bus'), 'hasn’t managed'));
  assert.ok(isCorrect(find('cabin'), 'She’s just opened'));
  assert.ok(isCorrect(find('new-oven'), "It's taken a while to get used to this oven but now my bread is perfect"));
  for (const answer of ['has just managed', 'just managed', 'have just manage', '', '…']) {
    assert.ok(!isCorrect(first, answer));
  }
});

test('mistakes wait until the end, survive reload and do not change the initial score', () => {
  const series = lesson.series[0];
  let round = newSeries(series);
  for (const [index, task] of series.tasks.entries()) {
    assert.equal(round.pending[0], task.id);
    assert.equal(round.review, false);
    round = checkAnswer(round, task, index < 2 ? 'wrong' : task.answers[0]);
    assert.equal(checkAnswer(round, task, task.answers[0]), round);
    round = advance(round);
  }
  const [first, second] = series.tasks;
  assert.deepEqual(round.pending, [first.id, second.id]);
  assert.equal(round.review, true);
  assert.equal(round.firstCorrect, 8);
  round = checkAnswer(round, first, 'wrong again');
  const state = { round, writing: 'My sentence' };
  const stored = restore(lesson, JSON.stringify({ ...state, mode: 'grammar', deck: { ratings: { manage: 'Hard' } } }));
  assert.deepEqual(stored, state);
  round = advance(stored.round);
  assert.deepEqual(round.pending, [second.id, first.id]);
  for (const task of [second, first]) round = advance(checkAnswer(round, task, task.answers[0]));
  assert.deepEqual(round.pending, []);
  assert.equal(round.firstCorrect, 8);
  assert.equal(round.best, 8);
  assert.equal(round.streak, 2);
  assert.equal(newSeries(lesson.series[1], round).previousCorrect, 8);
});

test('all thirty exercises can be completed with one continuous streak', () => {
  let round;
  for (const series of lesson.series) {
    round = newSeries(series, round);
    for (const task of series.tasks) {
      round = advance(checkAnswer(round, task, task.answers[0]));
    }
    assert.equal(round.pending.length, 0);
    assert.equal(round.review, false);
  }
  assert.equal(round.best, 30);
  assert.equal(round.previousCorrect + round.firstCorrect, 30);
});

test('bad storage and obsolete exercise ids recover to a playable lesson', () => {
  const original = restore(lesson);
  assert.deepEqual(restore(lesson, '{'), original);
  const invalid = { ...original, round: { ...original.round, pending: ['obsolete'] } };
  assert.deepEqual(restore(lesson, JSON.stringify(invalid)), original);
});

test('all lessons have unique keys, linked vocabulary, ten tasks per set and valid answer choices', () => {
  assert.equal(lessons.length, 16);
  assert.equal(taskCount, 190);
  assert.equal(new Set(vocabulary.map(card => card.id)).size, 165);
  assert.equal(new Set(vocabulary.map(card => card.term)).size, vocabulary.length);
  const sets = lessons.flatMap(unit => unit.series);
  const exercises = sets.flatMap(set => set.tasks);
  assert.equal(new Set(sets.map(set => set.id)).size, sets.length);
  assert.equal(new Set(exercises.map(task => task.id)).size, exercises.length);
  for (const unit of lessons) {
    assert.ok(unit.writing.example && unit.writing.ru && unit.writing.en);
    for (const card of unit.cards) assert.ok(card.term && card.translation && card.example);
    for (const set of unit.series) {
      assert.equal(set.tasks.length, 10);
      for (const task of set.tasks) {
        assert.ok(unit.cards.some(card => card.id === task.word), task.id);
        assert.ok(isCorrect(task, solution(task)), task.id);
        assert.ok(!isCorrect(task, task.prompt), task.id);
        assert.ok(!task.cue || !isCorrect(task, task.cue), task.id);
        assert.match(task.reason, /[а-яё]/i);
        assert.equal(task.choices.length, 3, task.id);
        assert.equal(new Set(task.choices).size, 3, task.id);
        assert.ok(task.choices.every(value => value.trim() && !value.includes('___')), task.id);
        assert.equal(task.choices.filter(value => isCorrect(task, value)).length, 1, task.id);
        assert.ok(task.choices.includes(task.answers[0]), task.id);
      }
    }
  }
});

test('each word has four distinct answers in both directions, drawn from the shared vocabulary', () => {
  const ids = vocabulary.map(card => card.id);
  assert.deepEqual(wordGroups.flat().sort(), [...ids].sort());
  for (const [direction, field] of [['en-ru', 'translation'], ['ru-en', 'term']]) {
    const known = new Set(vocabulary.map(card => card[field]));
    for (const card of vocabulary) {
      const options = wordChoices(card, direction);
      assert.equal(options.length, 4);
      assert.equal(new Set(options).size, 4);
      assert.ok(options.every(option => known.has(option)));
      assert.ok(options.includes(card[field]));
    }
  }
});

test('shuffling leaves the task and its answer key intact, even on a repeat', () => {
  const choices = Object.freeze(['a', 'b', 'c']);
  assert.deepEqual(shuffled(choices).sort(), ['a', 'b', 'c']);
  for (const unit of lessons) {
    for (const set of unit.series) {
      let round = newSeries(set);
      for (const task of set.tasks) {
        const answer = shuffled(task.choices).find(value => value === task.answers[0]);
        round = advance(checkAnswer(round, task, answer));
      }
      assert.equal(round.firstCorrect, 10);
      assert.deepEqual(round.pending, []);
    }
  }
});

test('present and future contractions match their full forms', () => {
  for (const [short, full] of [["I'm going to leave", 'I am going to leave'], ['She’s waiting', 'She is waiting'],
    ["We’re late", 'We are late'], ["I’ll go", 'I will go'], ["didn't", 'did not']]) {
    assert.ok(isCorrect({ prompt: '___', answers: [full] }, short));
  }
});

const nextDay = '2026-12-15';
const today = '2026-12-14';
const review = (deck, grade, draft = 'answer') => rate({ ...deck, revealed: true, draft }, grade);

test('the daily deck has 50 cards in each direction and preserves the shuffled order on reload', () => {
  assert.equal(localDay(new Date(2026, 11, 14, 0, 1)), today);
  const deck = dailyDeck(vocabulary, today);
  assert.equal(deck.ids.length, 50);
  assert.equal(deck.pending.length, 100);
  for (const direction of directions) {
    const shown = deck.pending.filter(item => item.direction === direction).map(item => item.id);
    assert.deepEqual(shown.sort(), [...deck.ids].sort());
  }
  assert.notDeepEqual(deck.pending.map(item => item.direction), [...deck.pending].map(item => item.direction).sort());
  const answered = { ...deck, revealed: true, draft: 'a choice' };
  assert.deepEqual(dailyDeck(vocabulary, today, JSON.parse(JSON.stringify(answered))), answered);
});

test('Again repeats soon and resets the interval, Hard goes to the end', () => {
  const deck = dailyDeck(vocabulary, today);
  const [first] = deck.pending;
  assert.equal(rate(deck, 'Good'), deck);
  const again = review({ ...deck, schedule: { [first.id]: { interval: 4, due: today } } }, 'Again');
  assert.deepEqual(again.pending[3], { ...first, repeat: true });
  assert.equal(again.schedule[first.id].interval, 0);
  assert.equal(again.pending.length, 100);
  const hard = review(deck, 'Hard');
  assert.deepEqual(hard.pending.at(-1), { ...first, repeat: true });
  assert.equal(hard.pending.length, 100);
  assert.deepEqual(dailyDeck(vocabulary, today, JSON.parse(JSON.stringify(hard))), hard);
  assert.deepEqual(dailyDeck(vocabulary, nextDay, hard).pending, hard.pending);
});

test('both directions pass at Good or Easy and Easy gives a longer interval', () => {
  const cards = [{ id: 'identify' }, { id: 'manage' }];
  let deck = dailyDeck(cards, today);
  while (deck.pending.length) {
    const id = deck.pending[0].id;
    const wasLastDirection = deck.pending.filter(item => item.id === id).length === 1;
    deck = review(deck, id === 'manage' || !wasLastDirection ? 'Easy' : 'Good');
    assert.equal(Boolean(deck.schedule[id]), wasLastDirection);
    if (deck.pending.length) assert.deepEqual(dailyDeck(cards, today, JSON.parse(JSON.stringify(deck))), deck);
  }
  assert.deepEqual(deck.schedule.identify, { interval: 1, due: nextDay });
  assert.deepEqual(deck.schedule.manage, { interval: 3, due: '2026-12-17' });
  const due = dailyDeck(vocabulary, nextDay, deck);
  assert.equal(due.ids[0], 'identify');
  assert.ok(!due.ids.includes('manage'));
});

test('intervals grow across days and the quota uses earliest upcoming words after due and new words', () => {
  const cards = [{ id: 'identify' }, { id: 'manage' }];
  let deck = dailyDeck(cards, today, { version: 2, schedule: {
    identify: { due: today, interval: 2 }, manage: { due: '2026-12-20', interval: 5 },
  } });
  while (deck.pending.length) {
    deck = review(deck, deck.pending[0].id === 'identify' ? 'Good' : 'Easy');
  }
  assert.equal(deck.schedule.identify.interval, 4);
  assert.equal(deck.schedule.manage.interval, 15);
  const scheduled = vocabulary.map(card => [card.id, { due: '2027-01-01', interval: 15 }]);
  const almostEmpty = dailyDeck(vocabulary, today, { version: 2, schedule: {
    ...Object.fromEntries(scheduled), manage: { due: '2026-12-15', interval: 1 },
  } });
  assert.equal(almostEmpty.ids[0], 'manage');
  assert.equal(almostEmpty.ids.length, 50);
});

test('migration preserves legacy difficult and learned words and repairs a corrupt queue', () => {
  const saved = {
    ratings: { manage: 'Medium', identify: 'Hard' }, history: { complicated: today, unknown: today },
  };
  const deck = dailyDeck(vocabulary, today, saved);
  assert.deepEqual(new Set(deck.ids.slice(0, 2)), new Set(['manage', 'identify']));
  assert.equal(deck.schedule.complicated.due, '2026-12-17');
  assert.ok(!deck.ids.includes('complicated'));
  assert.equal(dailyDeck(vocabulary, today, { ...deck, ids: {} }).pending.length, 100);
});

test('every vocabulary entry has an IPA transcription', () => {
  assert.deepEqual(Object.keys(ipa).sort(), vocabulary.map(card => card.id).sort());
  for (const transcription of Object.values(ipa)) assert.ok(transcription.length >= 2);
});

test('every vocabulary entry has a bundled PCM audio file', () => {
  for (const card of vocabulary) {
    const url = new URL('../../../public/english-audio/' + card.id + '.wav', import.meta.url);
    const bytes = readFileSync(url);
    assert.ok(bytes.length > 44, card.id);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', card.id);
    assert.equal(bytes.toString('ascii', 8, 12), 'WAVE', card.id);
  }
});

test('the grammar stream covers each task once per cycle in topics of ten with translations', () => {
  assert.equal(topics.length, 19);
  assert.deepEqual(topics.flatMap(topic => topic.tasks.map(task => task.id)).sort(),
    lessons.flatMap(unit => unit.series.flatMap(set => set.tasks.map(task => task.id))).sort());
  for (const topic of topics) {
    assert.ok(topic.title.ru && topic.title.en);
    assert.equal(topic.tasks.length, 10);
    for (const task of topic.tasks) {
      const [prompt, ...options] = translations[task.id];
      assert.match(prompt, /[а-яё]/i);
      assert.ok(options.length <= 1 || options.length === task.choices.length);
      assert.equal(prompt.includes('___'), task.prompt.includes('___'), task.id);
      assert.ok(options.every(translation => translation.trim()), task.id);
    }
    assert.notEqual(randomTopic(topics, topic.id).id, topic.id);
  }
});

test('wrong grammar choices stay disabled without exposing the answer, then count for review', () => {
  const topic = topics[0];
  const task = topic.tasks[0];
  const choices = [...task.choices];
  const wrong = choices.filter(choice => !isCorrect(task, choice));
  let round = newSeries(topic);
  for (const choice of wrong) {
    round = tryGrammarChoice(round, task, choice, choices);
    assert.equal(round.pending[0], task.id);
    assert.equal(round.feedback, null);
    assert.equal(round.firstCorrect, 0);
    assert.equal(tryGrammarChoice(round, task, choice, choices), round);
  }
  assert.deepEqual(round.wrong, wrong);
  assert.deepEqual(restore({ series: topics }, JSON.stringify({ round })).round, round);
  round = tryGrammarChoice(round, task, task.answers[0], choices);
  assert.equal(round.feedback.correct, true);
  assert.equal(round.firstCorrect, 0);
  assert.deepEqual(round.errors, [task.id]);
  assert.deepEqual(advance(round).wrong, []);
});

test('word review can restore an unanswered card with two failed guesses in the original order', () => {
  const deck = dailyDeck(vocabulary, today);
  const { id, direction } = deck.pending[0];
  const card = vocabulary.find(word => word.id === id);
  const answer = direction === 'en-ru' ? card.translation : card.term;
  const choices = wordChoices(card, direction);
  const wrong = choices.filter(option => option !== answer).slice(0, 2);
  const session = { ...deck, choices, wrong };
  assert.deepEqual(dailyDeck(vocabulary, today, JSON.parse(JSON.stringify(session))), session);
  assert.equal(rate(session, 'Good'), session);
  const passed = review(session, 'Good', answer);
  assert.deepEqual(passed.wrong, []);
  assert.equal(passed.choices, null);
});

test('words continue into the next set and give fresh words priority over early reviews', () => {
  let deck = dailyDeck(vocabulary, today);
  const initial = new Set(deck.ids);
  for (let count = 0; count < 100; count++) {
    deck = rateAndContinue(vocabulary, { ...deck, revealed: true }, 'Good', today);
  }
  assert.equal(deck.pending.length, 100);
  assert.equal(deck.ids.length, 50);
  assert.ok(deck.ids.every(id => !initial.has(id)));
});

test('the topic ends after ten questions with first-try results and can start again', () => {
  const topic = topics[0];
  let round = newSeries(topic);
  for (const [index, task] of topic.tasks.entries()) {
    if (index === 0) {
      const wrong = task.choices.filter(choice => !isCorrect(task, choice));
      for (const choice of wrong) round = tryGrammarChoice(round, task, choice, task.choices);
    }
    round = tryGrammarChoice(round, task, task.answers[0], task.choices);
    round = advance(round, false);
  }
  assert.deepEqual(round.pending, []);
  assert.deepEqual(topicResult(round, topic.tasks.length), { correct: 9, incorrect: 1 });
  assert.equal(newSeries(topic).pending.length, 10);
  assert.equal(restore({ series: topics }, JSON.stringify({ round })).round.pending.length, 0);
});

test('word history counts unique words by latest rating per day and keeps first mastery', () => {
  let stats = mergeStats(null, [], {}, today);
  const first = { id: 'test', day: today, level: 'Again', at: 1, mastered: false };
  stats = recordWordRating(stats, first);
  const master = { ...first, level: 'Good', at: 3, mastered: true };
  stats = recordWordRating(stats, master);
  stats = mergeStats(stats, [{ ...first, level: 'Hard', at: 2 }], {}, today);
  assert.deepEqual(currentWordStats(stats, today).counts, { Again: 0, Hard: 0, Good: 1, Easy: 0 });
  stats = recordWordRating(stats, { ...master, day: nextDay, level: 'Easy', at: 4 });
  const summary = currentWordStats(stats, nextDay);
  assert.equal(summary.learned, 1);
  assert.equal(summary.today, 0);
  assert.equal(summary.counts.Easy, 1);
  assert.equal(summary.history.at(-2).total, 1);
  assert.equal(summary.history.at(-3).total, 0);
});

test('every current flashcard has an English meaning line', () => {
  assert.deepEqual(Object.keys(meanings).sort(), vocabulary.map(card => card.id).sort());
  assert.ok(Object.values(meanings).every(meaning => /^[A-Z].+\.$/.test(meaning)));
});

test('grammar navigation restores wrong choices, question order and the count independently', () => {
  const topic = topics[0];
  const taskById = new Map(topic.tasks.map(task => [task.id, task]));
  let round = startTopic(topic);
  const first = taskById.get(round.order[0]);
  const mistakes = first.choices.filter(choice => !isCorrect(first, choice));
  for (const choice of mistakes) round = answerQuestion(round, first, choice);
  assert.deepEqual(grammarScore(round), { answered: 0, mistakes: 0, firstTry: 0 });
  round = { ...round, page: 1 };
  const second = taskById.get(round.order[1]);
  round = answerQuestion(round, second, second.answers[0]);
  assert.deepEqual(grammarScore(round), { answered: 1, mistakes: 0, firstTry: 1 });
  round = restoreTopic(topic, JSON.parse(JSON.stringify(round)));
  assert.equal(round.page, 1);
  assert.deepEqual(round.answers[first.id].wrong, mistakes);
  round = answerQuestion({ ...round, page: 0 }, first, first.answers[0]);
  assert.deepEqual(grammarScore(round), { answered: 2, mistakes: 1, firstTry: 1 });
  assert.deepEqual(round.answers[first.id].wrong, mistakes);
  assert.equal(answerQuestion(round, first, first.answers[0]), round);
});

test('legacy grammar results keep the score without inventing missing choices', () => {
  const topic = topics[0];
  const first = topic.tasks[0];
  const oldRound = { ...newSeries(topic), firstCorrect: 9, errors: [first.id], pending: [] };
  const migrated = restoreTopic(topic, oldRound);
  assert.equal(migrated.finished, true);
  assert.deepEqual(grammarScore(migrated), { answered: 10, mistakes: 1, firstTry: 9 });
  assert.deepEqual(migrated.answers[first.id].wrong, []);
  assert.equal(migrated.answers[first.id].hadError, true);
});

test('grammar history records only the first choice per question on the day it was made', () => {
  const topic = topics[0];
  const round = startTopic(topic);
  const first = topic.tasks.find(task => task.id === round.order[0]);
  const second = topic.tasks.find(task => task.id === round.order[1]);
  const [wrong, anotherWrong] = first.choices.filter(choice => !isCorrect(first, choice));
  let session = recordGrammarChoice({ round, history: {} }, first, wrong, today);
  assert.deepEqual(grammarWeek(session.history, today).at(-1), { date: today, correct: 0, total: 1, percent: 0 });
  assert.equal(grammarWeek(session.history, today).at(-2).percent, null);
  assert.equal(recordGrammarChoice(session, first, wrong, today), session);

  session = JSON.parse(JSON.stringify(session));
  session = recordGrammarChoice(session, first, anotherWrong, nextDay);
  session = recordGrammarChoice(session, first, first.answers[0], nextDay);
  assert.equal(session.history[nextDay], undefined);

  session = { ...session, round: { ...session.round, page: 1 } };
  session = recordGrammarChoice(session, second, second.answers[0], nextDay);
  assert.equal(recordGrammarChoice(session, second, second.answers[0], nextDay), session);
  assert.deepEqual(grammarWeek(session.history, nextDay).slice(-2), [
    { date: today, correct: 0, total: 1, percent: 0 },
    { date: nextDay, correct: 1, total: 1, percent: 100 },
  ]);

  session = { ...session, round };
  session = recordGrammarChoice(session, first, wrong, nextDay);
  assert.deepEqual(grammarWeek(session.history, nextDay).at(-1), { date: nextDay, correct: 1, total: 2, percent: 50 });
});
