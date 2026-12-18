import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionChannel } from './sessionSync.js';
import { resumeWords } from './resumeWords.js';
import { doneToday, nextWordCards, rateWordRound, rememberAttempt, reviewWordRound, startWordRound } from '../english/daily.js';
import { topics as english } from '../english/data/topics.js';
import { grammarScore, recordGrammarChoice, restoreTopic, startTopic } from '../english/grammarPractice.js';
import { isCorrect } from '../english/answers.js';

const day = '2026-12-18';
const cards = Array.from({ length: 150 }, (_, i) => ({ id: 'word-' + i }));
const choices = item => [item.id, 'x', 'y', 'z'];
const completed = r => r.ids.length - new Set(r.pending.map(item => item.id)).size;
const history = Object.fromEntries(cards.slice(0, 19).map(({ id }) => [id, { lastDone: day }]));

test('old phone 0/31, old desktop 0/50 and first visit all migrate to 19/50', () => {
  for (const saved of [undefined, startWordRound(cards, {}, day, 'daily', false, 50),
    startWordRound(cards, history, day, 'daily', false, 50)]) {
    const { value } = resumeWords({ saved, cards, history, day, goal: 50, migrate: true, choices });
    assert.equal(value.ids.length, 50);
    assert.equal(completed(value), 19);
    assert.equal(value.pending.length, 62);
    assert.ok(value.pending.every(item => !history[item.id]));
    assert.equal(new Set(value.ids).size, 50);
  }
});

test('only an untouched previous-day queue rolls over before migration', () => {
  const saved = startWordRound(cards, {}, '2026-12-17', 'daily', false, 50);
  const { value } = resumeWords({ saved, cards, history, day, goal: 50, choices, migrate: true });
  assert.equal(value.day, day);
  assert.equal(completed(value), 19);
});

test('a partial word, wrong choices and extra repeats survive midnight without counting a second time', () => {
  const base = startWordRound(cards, history, day, 'daily', true, 50);
  const partial = rateWordRound({ ...base, revealed: true }, 'Hard', day);
  const saved = { ...partial, choices: choices(partial.pending[0]), wrong: ['x'] };
  const { value } = resumeWords({ saved, cards, history, day, goal: 50, migrate: true, choices });
  assert.deepEqual(value.pending, saved.pending);
  assert.equal(completed(value), 19);
  const result = resumeWords({ saved: value, cards, history, day: '2026-12-19', goal: 50, choices });
  assert.deepEqual(result.value, value);
  assert.equal(result.changed, false);
});

test('another device restores a replay or extra session with its own size', () => {
  const extra = startWordRound(cards, history, day, 'new', false, 50);
  const review = reviewWordRound({ ids: Object.keys(history), goal: 50 }, day);
  for (const saved of [extra, review]) {
    const { value } = resumeWords({ saved, cards, history, day, goal: 50, migrate: true, choices });
    assert.equal(value.ids.length, saved.kind === 'review' ? 19 : 50);
    assert.deepEqual(value.ids, saved.ids);
    assert.equal(completed(value), 0);
  }
});

test('19 words yesterday and 31 today replay as one set of 50 in both directions', () => {
  const tomorrow = '2026-12-19';
  const grades = {};
  let round = startWordRound(cards, grades, day, 'daily', false, 50);
  const finish = (date, target) => {
    while (completed(round) < target) {
      const { id } = round.pending[0];
      round = rateWordRound({ ...round, revealed: true }, 'Good', date);
      grades[id] = rememberAttempt(grades, {
        id, day: date, level: 'Good', at: round.turn, mastered: !round.pending.some(q => q.id === id),
      });
    }
  };
  finish(day, 19);
  const restore = (saved, migrate = false) => resumeWords({
    saved: structuredClone(saved), cards, history: grades, day: tomorrow, goal: 50, choices, migrate,
  }).value;
  round = restore(round);
  finish(tomorrow, 26);
  assert.equal(completed(restore(round, true)), 26);
  finish(tomorrow, 50);
  assert.equal(doneToday(grades, tomorrow).length, 31);
  assert.deepEqual(restore(round, true), round);
  const replay = restore(reviewWordRound(restore(round), tomorrow));
  assert.deepEqual(replay.ids, round.ids);
  assert.equal(replay.turn, 0);
  assert.equal(replay.pending.length, 100);
  for (const id of round.ids) {
    const pair = replay.pending.filter(item => item.id === id);
    assert.deepEqual(pair.map(item => item.direction).sort(), ['en-ru', 'ru-en']);
    assert.ok(pair.every(item => item.needed === 1));
  }
  const fresh = startWordRound(nextWordCards(cards, grades, tomorrow, round), grades, tomorrow, 'new', false, 50);
  assert.equal(fresh.ids.length, 50);
  assert.ok(fresh.ids.every(id => !round.ids.includes(id)));
  assert.equal(doneToday(grades, tomorrow).length, 31);
});

function storage() {
  const map = new Map();
  return { getItem: k => map.get(k), setItem: (k, v) => map.set(k, v) };
}

function server() {
  let revision = 0, mutation, state = null;
  const attempts = [];
  return {
    attempts,
    async send(body) {
      if (body.mutation && mutation === body.mutation) return { revision, accepted: true };
      if (body.mutation && revision === body.revision) {
        state = structuredClone(body.state);
        attempts.push(...body.attempts);
        mutation = body.mutation;
        return { revision: ++revision, accepted: true };
      }
      return revision === body.revision ? { revision } : { revision, state: structuredClone(state) };
    },
  };
}
function device(request, cache = storage()) {
  return createSessionChannel({
    language: 'en', section: 'words', key: 'cache', storage: cache, request, initial: 0,
    restore: (value, history, goal, fresh) => ({ value, changed: fresh }),
  });
}

test('a first visit never renders a provisional shuffle while the two clients are racing', async () => {
  const api = server();
  const make = initial => createSessionChannel({
    key: 'test', language: 'sr', section: 'grammar', storage: storage(), request: api.send, initial,
    restore: (value, history, goal, fresh) => ({ value, changed: fresh }),
  });
  const a = make('first order'), b = make('second order');
  const visible = new Set();
  for (const device of [a, b]) device.subscribe(() => {
    if (device.snapshot().ready) visible.add(device.snapshot().value);
  });
  await Promise.all([a.refresh(), b.refresh()]);
  assert.equal(visible.size, 1);
  assert.equal(a.snapshot().value, b.snapshot().value);
});

test('a stale client cannot replace a newer session or double count a grade', async () => {
  const api = server();
  const a = device(api.send), b = device(api.send);
  await Promise.all([a.refresh(), b.refresh()]);
  await a.update(19, {}, 'a');
  await b.update(1, {}, 'b');
  assert.deepEqual(api.attempts, ['a']);
  assert.equal(b.snapshot().value, 19);
  await b.update(26);
  await a.refresh();
  assert.equal(a.snapshot().value, 26);
});

test('saved server response lost, then offline edits and reload replay exactly once', async () => {
  const api = server(), cache = storage();
  let online = true, dropped = false;
  const a = device(async body => {
    if (!online) throw Error('offline');
    const result = await api.send(body);
    if (dropped) throw Error('response lost');
    return result;
  }, cache);
  await a.refresh();
  dropped = true;
  await a.update(19, {}, 'one');
  online = false;
  await a.update(20, {}, 'two');
  assert.equal(a.snapshot().value, 20);
  assert.ok(a.snapshot().failed);
  const b = device(api.send, cache);
  await b.refresh();
  assert.deepEqual(api.attempts, ['one', 'two']);
  assert.equal(b.snapshot().value, 20);
  assert.equal(b.snapshot().failed, false);
});

test('new clicks during an in-flight save are coalesced without losing grades on unmount', async () => {
  const api = server();
  let release;
  const a = device(async body => {
    if (body.state === 1) await new Promise(resolve => { release = resolve; });
    return api.send(body);
  });
  await a.refresh();
  const disconnect = a.connect();
  await new Promise(resolve => setImmediate(resolve));
  const done = a.update(1, {}, 'first');
  a.update(2, {}, 'second');
  a.update(3, {}, 'third');
  disconnect();
  release();
  await done;
  const b = device(api.send);
  await b.refresh();
  assert.equal(b.snapshot().value, 3);
  assert.deepEqual(api.attempts, ['first', 'second', 'third']);
});

for (const language of ['en', 'fr', 'sr', 'es', 'de', 'zh']) {
  test(language + ': grammar resumes the exact question, shuffled choices, first attempts and mistakes', async () => {
    const topics = language === 'en' ? english : (await import('./grammar/' + language + '.js')).default;
    for (const topic of topics) {
      let g = { round: startTopic(topic), history: {}, seen: {} };
      for (let i = 0; i < 3; i++) {
        g.round.page = i;
        const task = topic.tasks.find(item => item.id === g.round.order[i]);
        const choice = task.choices.find(c => isCorrect(task, c) === (i < 2));
        g = recordGrammarChoice(g, task, choice, day);
      }
      const saved = JSON.parse(JSON.stringify(g));
      const round = restoreTopic(topic, saved.round);
      assert.deepEqual(round, g.round);
      assert.equal(grammarScore(round).answered, 2);
      assert.deepEqual(saved.history[day], { correct: 2, total: 3 });
    }
  });
}
