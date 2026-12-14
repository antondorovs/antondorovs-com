import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { lessons, vocabulary, taskCount } from './data/lessons.js';
import { isCorrect, solution } from './answers.js';
import { advance, checkAnswer, newSeries, randomTopic, restore, topicResult, tryGrammarChoice } from './practice.js';
import { adjustWordGoal, directions, doneToday, legacyWordAttempts, localDay, rateWordRound, rememberAttempt, restoreWordRound, reviewWeight, startWordRound } from './daily.js';
import { currentWordStats, mergeStats, recordWordRating } from './wordStats.js';
import { answerQuestion, grammarScore, grammarWeek, nextGrammarSet, recordGrammarChoice, restoreTopic, startTopic } from './grammarPractice.js';
import { meanings } from './data/meanings.js';
import { shuffled, wordChoices } from './choices.js';
import { wordGroups } from './data/wordGroups.js';
import { ipa } from './data/pronunciation.js';
import { coreTopics as topics, topics as expandedTopics } from './data/topics.js';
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
const pass = (deck, grade = 'Good', day = today) => rateWordRound({ ...deck, revealed: true }, grade, day);
const sample = vocabulary.slice(0, 60);

test('one lesson contains 20 words with two directions and finishes after 40 first-time passes', () => {
  assert.equal(localDay(new Date(2026, 11, 14, 0, 1)), today);
  let deck = startWordRound(sample, {}, today, 'daily', true);
  assert.deepEqual(deck.ids, sample.slice(0, 20).map(card => card.id));
  assert.equal(deck.pending.length, 40);
  for (const direction of directions) {
    assert.deepEqual(deck.pending.filter(item => item.direction === direction).map(item => item.id).sort(),
      [...deck.ids].sort());
  }
  for (let approach = 0; approach < 40; approach++) deck = pass(deck, approach % 2 ? 'Good' : 'Easy');
  assert.deepEqual(deck.pending, []);
  assert.deepEqual(pass(deck).pending, []);
  assert.deepEqual(restoreWordRound(deck, sample, today)?.pending, []);
  assert.equal(restoreWordRound(deck, sample, nextDay), null);
});

test('the retry order is weighted and three negative ratings require four successful passes in that direction', () => {
  let deck = startWordRound(sample, {}, today);
  const [first] = deck.pending;
  const isFirst = item => item.id === first.id && item.direction === first.direction;
  assert.equal(rateWordRound(deck, 'Good', today), deck);
  const position = (level, counts, roll) => rateWordRound(
    { ...deck, revealed: true }, level, today, { counts }, () => roll,
  ).pending.findIndex(isFirst);
  const fresh = [0, 0, 0, 0];
  assert.ok(position('Again', fresh, .5) < position('Hard', fresh, .5));
  assert.ok(position('Hard', [0, 20, 0, 0], .5) < position('Again', fresh, .5));
  assert.ok(position('Hard', fresh, .15) < position('Again', fresh, .9));
  assert.ok(position('Hard', fresh, .5) < deck.pending.length - 1);

  const moveFirst = round => ({
    ...round, pending: [round.pending.find(isFirst), ...round.pending.filter(item => !isFirst(item))],
  });
  for (const level of ['Again', 'Hard', 'Again']) deck = pass(moveFirst(deck), level);
  assert.equal(deck.pending.find(isFirst).needed, 4);
  for (let needed = 3; needed > 0; needed--) {
    deck = pass(moveFirst(deck), 'Easy');
    assert.equal(deck.pending.find(isFirst).needed, needed);
  }
  deck = pass(moveFirst(deck));
  assert.ok(!deck.pending.some(isFirst));
});

test('all past ratings affect the weight, recent difficulties matter, and repeated Easy still has a chance', () => {
  const balance = reviewWeight({ counts: [7, 10, 10, 7] }, today);
  assert.equal(balance, reviewWeight({ counts: [0, 0, 0, 0] }, today));
  assert.ok(reviewWeight({ counts: [9, 1, 0, 0] }, today) > reviewWeight({ counts: [1, 9, 0, 0] }, today));
  assert.ok(reviewWeight({ counts: [0, 0, 9, 1] }, today) > reviewWeight({ counts: [0, 0, 1, 9] }, today));
  assert.ok(reviewWeight({ counts: [0, 0, 0, 700] }, today) > 0);
  assert.ok(reviewWeight({ counts: [1, 0, 1, 1], againDay: today }, nextDay) > balance);
  const first = rememberAttempt({}, { id: 'name', day: today, level: 'Again', at: 1, mastered: false });
  const later = rememberAttempt({ name: first }, { id: 'name', day: today, level: 'Easy', at: 2, mastered: true });
  assert.deepEqual(later.counts, [1, 0, 0, 1]);
  assert.equal(later.againDay, today);
});

test('the daily goal persists, additional rounds exclude today’s words, and replay includes all of them', () => {
  const ids = sample.slice(0, 20).map(card => card.id);
  const studied = day => Object.fromEntries(ids.map(id => [id, { counts: [0, 0, 2, 0], lastDone: day }]));
  const history = studied(today);
  assert.deepEqual(startWordRound(sample, history, today).pending, []);
  const newRound = startWordRound(sample, history, today, 'new', true);
  assert.equal(newRound.pending.length, 40);
  assert.ok(newRound.ids.every(id => !ids.includes(id)));
  for (const id of newRound.ids) history[id] = { counts: [0, 0, 2, 0], lastDone: today };
  assert.equal(doneToday(history, today).length, 40);
  const replay = startWordRound(sample, history, today, 'review');
  assert.deepEqual([...replay.ids].sort(), doneToday(history, today).sort());
  assert.equal(replay.pending.length, 80);
  const tomorrow = startWordRound(sample, history, nextDay, 'daily', true);
  assert.equal(tomorrow.pending.length, 40);
  assert.equal(tomorrow.ids.filter(id => history[id]).length, 10);
});

test('changing the daily goal restarts the active set and preserves rated history', () => {
  const original = startWordRound(sample, {}, today, 'daily', true, 20);
  const attempted = pass(original, 'Hard');
  const started = original.pending[0];
  const learnedId = original.ids.find(id => id !== started.id);
  const history = {
    [started.id]: rememberAttempt({}, { id: started.id, day: today, level: 'Hard', at: 1, mastered: false }),
    [learnedId]: rememberAttempt({}, { id: learnedId, day: today, level: 'Good', at: 2, mastered: true }),
  };
  const restarted = adjustWordGoal({ ...attempted, revealed: true, wrong: ['wrong'] }, sample, history, today, 30, true);
  assert.equal(restarted.goal, 30);
  assert.equal(restarted.ids.length, 29);
  assert.equal(restarted.pending.length, 58);
  assert.ok(restarted.pending.every(item => item.needed === 1 && item.id !== learnedId));
  assert.equal(restarted.revealed, false);
  assert.deepEqual(restarted.wrong, []);
  assert.deepEqual(restarted.touched, []);
  assert.deepEqual(history[started.id].counts, [0, 1, 0, 0]);
  assert.deepEqual(doneToday(history, today), [learnedId]);

  const extra = startWordRound(sample, history, today, 'new', true, 20);
  const restartedExtra = adjustWordGoal(pass(extra, 'Hard'), sample, history, today, 30, true);
  assert.equal(restartedExtra.kind, 'new');
  assert.equal(restartedExtra.pending.length, 60);
  assert.ok(restartedExtra.pending.every(item => item.needed === 1));
});

test('legacy ratings, known words and queued repeats seed personalized practice', () => {
  const [one, two, three] = sample.map(card => card.id);
  const events = legacyWordAttempts(sample, {
    stats: { learned: { [one]: today }, ratings: { latest: { id: two, day: today, level: 'Again', at: Date.now() } } },
    deck: { day: today, pending: [{ id: three, repeat: true }, { id: 'not-in-deck', repeat: true }] },
  });
  assert.deepEqual(events.map(({ id, level, mastered }) => [id, level, mastered]).sort(),
    [[one, 'Good', true], [two, 'Again', false], [three, 'Hard', false]].sort());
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
  const deck = startWordRound(vocabulary, {}, today);
  const { id, direction } = deck.pending[0];
  const card = vocabulary.find(word => word.id === id);
  const answer = direction === 'en-ru' ? card.translation : card.term;
  const choices = wordChoices(card, direction);
  const wrong = choices.filter(option => option !== answer).slice(0, 2);
  const session = { ...deck, choices, wrong };
  assert.deepEqual(restoreWordRound(JSON.parse(JSON.stringify(session)), vocabulary, today), session);
  assert.equal(rateWordRound(session, 'Good', today), session);
  const passed = pass(session);
  assert.deepEqual(passed.wrong, []);
  assert.equal(passed.choices, null);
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

test('all 19 English topics have 100 questions and provide ten distinct sets before repeating', () => {
  assert.equal(expandedTopics.length, 19);
  for (const topic of expandedTopics) {
    assert.equal(topic.tasks.length, 100, topic.id);
    assert.equal(new Set(topic.tasks.map(task => task.prompt)).size, 100, topic.id);
    for (const task of topic.tasks) {
      assert.ok(task.translation || translations[task.id], task.id);
      assert.equal(task.choices.filter(choice => isCorrect(task, choice)).length, 1, task.id);
    }
    let session = { round: startTopic(topic), history: {} };
    const seen = new Set();
    for (let index = 0; index < 10; index++) {
      assert.equal(session.round.order.length, 10);
      const persisted = JSON.parse(JSON.stringify(session));
      assert.deepEqual(restoreTopic(topic, persisted.round), session.round);
      for (const id of session.round.order) {
        assert.ok(!seen.has(id), id);
        seen.add(id);
      }
      session = nextGrammarSet(persisted, topic);
    }
    assert.equal(seen.size, 100);
    assert.equal(session.seen[topic.id], undefined);
  }
});

test('switching English topics preserves completed and in-progress sets', () => {
  const [topic, another] = expandedTopics;
  const legacy = startTopic(topics[0]);
  let session = { round: restoreTopic(topic, legacy), history: {} };
  assert.deepEqual(session.round, legacy);
  session = nextGrammarSet(session, another);
  session = nextGrammarSet(session, topic);
  assert.ok(session.round.order.every(id => !legacy.order.includes(id)));
});
