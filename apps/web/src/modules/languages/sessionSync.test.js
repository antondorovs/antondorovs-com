import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionChannel } from './sessionSync.js';
import { beginWords, dayEnd, expired, nextMidnight, resumeWords, waitingToStart, wordDeadline } from './resumeWords.js';
import { vocabulary, cardForDay } from '../english/data/vocabulary.js';
import { wordChoices } from '../english/choices.js';
import { languageWordChoices } from './deck.js';
import { doneToday, rateWordRound, rememberAttempt, startWordRound } from '../english/daily.js';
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

test('an untouched previous-day queue rolls over before migration', () => {
  const saved = startWordRound(cards, {}, '2026-12-17', 'daily', false, 50);
  const { value } = resumeWords({ saved, cards, history, day, goal: 50, choices, migrate: true });
  assert.equal(value.day, day);
  assert.equal(completed(value), 19);
});

test('a partial word resumes exactly the same day but starts fresh at midnight', () => {
  const base = startWordRound(cards, history, day, 'daily', true, 50);
  const partial = rateWordRound({ ...base, revealed: true }, 'Hard', day);
  const saved = { ...partial, choices: choices(partial.pending[0]), wrong: ['x'] };
  const { value } = resumeWords({ saved, cards, history, day, goal: 50, migrate: true, choices });
  assert.deepEqual(value.pending, saved.pending);
  assert.equal(completed(value), 19);
  const result = resumeWords({ saved: value, cards, history, day: '2026-12-19', goal: 50, choices });
  assert.ok(result.changed);
  assert.ok(waitingToStart(result.value));
  assert.equal(completed(result.value), 0);
  assert.equal(result.value.pending.length, 100);
  assert.equal(result.value.choices, null);
  assert.deepEqual(result.value.wrong, []);
  assert.ok(result.value.pending.every(item => item.needed === 1));
  assert.ok(base.ids.every(id => result.value.ids.includes(id)));
  assert.ok(result.value.ids.every(id => !history[id]));
});

test('another device restores adaptive sessions and old replays with their own size', () => {
  const extra = startWordRound(cards, history, day, 'new', false, 50);
  const review = { ...startWordRound(cards.slice(0, 19), {}, day, 'daily', true, 50), kind: 'review' };
  for (const saved of [extra, review]) {
    const { value } = resumeWords({ saved, cards, history, day, goal: 50, migrate: true, choices });
    assert.equal(value.ids.length, saved.kind === 'review' ? 19 : 50);
    assert.deepEqual(value.ids, saved.ids);
    assert.equal(completed(value), 0);
  }
});

test('after 19/50 start at 0/50 with the remaining 31 plus 19 replacements, preserving grades', () => {
  const tomorrow = '2026-12-19';
  const grades = {};
  let round = startWordRound(cards, grades, day, 'daily', false, 50);
  const hardId = round.pending[0].id;
  round = rateWordRound({ ...round, revealed: true }, 'Hard', day);
  grades[hardId] = rememberAttempt(grades, { id: hardId, day, level: 'Hard', at: 1, mastered: false });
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
    saved: structuredClone(saved), cards, history: grades, day: tomorrow, now: midnight + 2, goal: 50, choices, migrate,
  }).value;
  const yesterday = round;
  const records = structuredClone(grades);
  const carry = new Set(round.pending.map(item => item.id));
  assert.equal(carry.size, 31);
  round = restore(round);
  assert.deepEqual(grades, records);
  assert.ok(waitingToStart(round));
  assert.equal(completed(round), 0);
  assert.equal(round.pending.length, 100);
  assert.equal(new Set(round.ids).size, 50);
  assert.equal(round.ids.filter(id => !yesterday.ids.includes(id)).length, 19);
  assert.ok([...carry].every(id => round.ids.includes(id)));
  assert.equal(doneToday(grades, tomorrow).length, 0);
  assert.deepEqual(restore(round), round);
  assert.equal(round.notice, undefined);
  round = begin(round, 50, midnight + 1);
  finish(tomorrow, 26);
  assert.equal(completed(restore(round, true)), 26);
  finish(tomorrow, 50);
  assert.equal(doneToday(grades, tomorrow).length, 50);
  assert.deepEqual(restore(round, true), round);
  const next = restore(startWordRound(cards, grades, tomorrow, 'new', false, 50, restore(round)));
  assert.ok(next.ids.every(id => !round.ids.includes(id)));
  assert.equal(grades[hardId].counts[1], 1);
  assert.equal(next.turn, 0);
  assert.deepEqual(next.difficult, []);
  assert.equal(next.pending.length, 100);
  for (const id of next.ids) {
    const pair = next.pending.filter(item => item.id === id);
    assert.deepEqual(pair.map(item => item.direction).sort(), ['en-ru', 'ru-en']);
    assert.ok(pair.every(item => item.needed === 1));
  }
  assert.equal(doneToday(grades, tomorrow).length, 50);
});

test('practice more mixes recent difficulties, older ratings and unseen vocabulary', () => {
  const previous = startWordRound(cards, {}, day, 'daily', true, 50);
  const difficult = previous.ids.slice(0, 15);
  const grades = Object.fromEntries(cards.slice(0, 80).map(({ id }, i) => [id, {
    lastDone: i < 50 ? day : '2026-12-13',
    againDay: i < 15 ? day : null,
    counts: i < 15 ? [2, 0, 4, 0] : [0, 0, 0, 2],
  }]));
  const more = previous => startWordRound(cards, grades, day, 'new', false, 50, previous);
  for (const state of [{ ...previous, difficult }, { ...previous, difficult: undefined }]) {
    const next = more(state);
    assert.equal(new Set(next.ids).size, 50);
    assert.equal(next.ids.filter(id => difficult.includes(id)).length, 12);
    assert.equal(next.ids.filter(id => grades[id]?.lastDone === '2026-12-13').length, 8);
    assert.equal(next.ids.filter(id => !grades[id]).length, 30);
  }
  assert.ok(more(previous).ids.every(id => !previous.ids.includes(id)));
});

test('a fully studied deck still produces a full set with no duplicates', () => {
  const all = Object.fromEntries(cards.map(({ id }) => [id, { lastDone: day, counts: [0, 0, 2, 0] }]));
  const previous = startWordRound(cards.slice(0, 50), {}, day, 'daily', true, 50);
  const next = startWordRound(cards, all, day, 'new', false, 50, previous);
  assert.equal(new Set(next.ids).size, 50);
  assert.equal(next.pending.length, 100);
});

const midnight = new Date(2026, 11, 19).getTime();
const minute = 60000;
const tomorrow = '2026-12-19';
const load = (saved, now = midnight, goal = 50) => resumeWords({
  cards, history: {}, day: now < midnight ? day : tomorrow, saved, now, goal, choices,
}).value;
const begin = (saved, size, now = midnight - minute) => beginWords({
  saved, cards, history: {}, day: now < midnight ? day : tomorrow, size, ordered: false, choices, now,
});

test('the next local midnight follows the calendar even when the clocks change', () => {
  assert.equal(nextMidnight('2026-03-29'), new Date(2026, 2, 30).getTime());
  assert.equal(nextMidnight('2026-10-25'), new Date(2026, 9, 26).getTime());
  assert.equal(nextMidnight('2026-12-31'), new Date(2027, 0, 1).getTime());
});

test('a day starts with a goal, then restores the very first prompt before the first answer', () => {
  const welcome = load(null, midnight - minute);
  assert.ok(waitingToStart(welcome));
  assert.equal(welcome.choices, null);
  for (const size of [10, 20, 30, 50, 100]) {
    const started = begin(welcome, size);
    assert.ok(!waitingToStart(started));
    assert.equal(started.goal, size);
    assert.equal(started.pending.length, 2 * size);
    assert.deepEqual(started.choices, choices(started.pending[0]));
    assert.deepEqual(load(started, midnight - 1, size), started);
    assert.equal(begin(started, size), started);
  }
});

test('the reward survives reopening, extra practice follows settings and gets no missed-goal notice', () => {
  const finished = { ...begin(load(null, midnight - minute), 50), pending: [], turn: 100 };
  assert.ok(!waitingToStart(finished));
  assert.equal(load(finished, midnight - 1, 100).pending.length, 0);
  const extra = begin(finished, 50);
  assert.equal(extra.kind, 'new');
  assert.equal(extra.goal, 50);
  assert.deepEqual(load(extra, midnight - 1), extra);
  const next = load(extra, midnight + 5 * minute);
  assert.equal(next.notice, undefined);
  assert.ok(waitingToStart(next));
  assert.equal(next.goal, 50);
  assert.equal(next.ids.length, 50);
  assert.ok(extra.ids.every(id => next.ids.includes(id)));
  assert.ok(waitingToStart(load(finished, midnight)));
  assert.equal(load(finished, midnight).notice, undefined);
  assert.equal(load(load(null, midnight - minute), midnight).notice, undefined);
});

test('a saved missed-day dialog is discarded and the current goal starts in one click', () => {
  const welcome = load(null, midnight, 30);
  for (const notice of [{ done: 0, total: 20 }, { done: 19, total: 50 }]) {
    const { value, changed } = resumeWords({
      saved: { ...welcome, notice }, cards, history: {}, choices, day: tomorrow, goal: 30, now: midnight,
    });
    assert.ok(changed);
    assert.deepEqual(value, welcome);
    assert.ok(waitingToStart(value));
    const started = begin(value, 30, midnight + 1);
    assert.equal(started.pending.length, 60);
    assert.ok(started.choices);
  }
});

test('an idle session resets at local midnight, active work gets five minutes after midnight', () => {
  const welcome = load(null, midnight - 6 * minute);
  const idle = begin(welcome, 50, midnight - 5 * minute - 1);
  assert.equal(wordDeadline(idle), midnight);
  assert.ok(waitingToStart(load(idle)));
  assert.equal(load(idle).notice, undefined);
  const active = begin(welcome, 50, midnight - 5 * minute);
  assert.equal(wordDeadline(active), midnight + 5 * minute);
  assert.deepEqual(load(active, midnight + 5 * minute - 1), active);
  assert.ok(waitingToStart(load(active, midnight + 5 * minute)));
  const after = { ...active, lastActivityAt: midnight + 4 * minute, wrong: ['x'] };
  assert.equal(expired(after, tomorrow, midnight + 5 * minute), false);
  assert.equal(wordDeadline(after), midnight + 9 * minute);
  assert.deepEqual(load(after, midnight + 8 * minute), after);
  assert.ok(waitingToStart(load(after, midnight + 9 * minute)));
  const finished = { ...after, pending: [], turn: 101 };
  assert.equal(load(finished, midnight + 5 * minute).pending.length, 0);
  const fresh = begin(finished, 30, midnight + 5 * minute);
  assert.equal(fresh.kind, 'daily');
  assert.equal(fresh.day, tomorrow);
  assert.equal(fresh.ids.length, 30);
});

test('a fixed deadline survives a device timezone change and an unknown zone gives a full 24 hours', () => {
  const at = midnight - minute;
  const active = begin(load(null, at), 50, at);
  assert.equal(active.dayEndsAt, midnight);
  const late = { ...active, dayEndsAt: dayEnd(day, at, null) };
  assert.equal(late.dayEndsAt, at + 86400000);
  assert.deepEqual(load(late, midnight + 10 * minute), late);
  assert.equal(expired(late, tomorrow, late.dayEndsAt - 1), false);
  assert.equal(expired(late, day, late.dayEndsAt), true);
  assert.equal(expired(active, tomorrow, midnight - 1), false);
  assert.equal(expired(active, day, midnight + 5 * minute), true);
});

test('19 before midnight and 31 after count by calendar date, but the new goal still starts at 0/50', () => {
  const records = {};
  let round = begin(load(null, midnight - minute), 50);
  while (round.pending.length) {
    const id = round.pending[0].id;
    const before = completed(round) < 19;
    const at = midnight + (before ? -minute : minute);
    round = { ...rateWordRound({ ...round, revealed: true }, 'Good', round.day), lastActivityAt: at };
    const mastered = !round.pending.some(item => item.id === id);
    records[id] = rememberAttempt(records, { id, at, day: before ? day : tomorrow, level: 'Good', mastered });
  }
  assert.equal(doneToday(records, day).length, 19);
  assert.equal(doneToday(records, tomorrow).length, 31);
  const options = { history: records, cards, choices, day: tomorrow, goal: 50 };
  const welcome = resumeWords({ ...options, saved: round, now: midnight + 8 * minute }).value;
  assert.equal(welcome.notice, undefined);
  const reopened = resumeWords({ ...options, saved: structuredClone(welcome), now: midnight + 9 * minute, migrate: true }).value;
  assert.ok(waitingToStart(reopened));
  assert.equal(completed(reopened), 0);
  assert.equal(reopened.pending.length, 100);
  for (const saved of [round, welcome]) {
    const fresh = beginWords({ ...options, saved, size: 50, now: midnight + 2 * minute });
    assert.equal(fresh.day, tomorrow);
    assert.equal(fresh.kind, 'daily');
    assert.equal(fresh.ids.length, 50);
    assert.equal(completed(fresh), 0);
    assert.equal(fresh.pending.length, 100);
    assert.deepEqual(resumeWords({ ...options, saved: fresh, now: midnight + 3 * minute, migrate: true }).value, fresh);
  }
});

test('a smaller goal keeps the most difficult unfinished words and a larger goal has no duplicates', () => {
  const previous = begin(load(null, midnight - 6 * minute), 50, midnight - 6 * minute);
  const priority = previous.ids[48];
  previous.difficult = [priority];
  previous.pending = previous.pending.filter(item => previous.ids.indexOf(item.id) >= 19);
  const welcome = load(previous);
  assert.equal(welcome.ids[0], priority);
  const reduced = begin(welcome, 10, midnight + 1);
  assert.ok(reduced.ids.includes(priority));
  assert.ok(reduced.ids.every(id => previous.ids.slice(19).includes(id)));
  const enlarged = begin(welcome, 100, midnight + 2);
  assert.equal(new Set(enlarged.ids).size, 100);
  assert.ok(previous.ids.slice(19).every(id => enlarged.ids.includes(id)));
});

function partialSet(kind, count = 5) {
  const value = startWordRound(cards, {}, day, kind, true, 30);
  value.pending = value.pending.filter(item => value.ids.indexOf(item.id) >= count);
  value.touched = value.ids.slice(0, count);
  value.turn = count * 2;
  value.lastActivityAt = midnight - minute;
  value.dayEndsAt = midnight;
  value.choices = choices(value.pending[0]);
  value.wrong = ['x'];
  // One other word has already passed in one direction.
  const partial = value.pending.find(item => item.id !== value.pending[0].id);
  value.pending = value.pending.filter(item => item !== partial);
  value.touched.push(partial.id);
  value.turn++;
  return value;
}

test('a change from 30 to 10 and back preserves 5 completed words independently of the 19 today', () => {
  for (const kind of ['daily', 'new']) {
    const initial = partialSet(kind);
    const done = [...initial.ids.slice(0, 5), ...cards.slice(-14).map(card => card.id)];
    const records = Object.fromEntries(done.map(id => [id, { lastDone: day }]));
    const options = { cards, history: records, day, choices, now: midnight - 1 };
    let saved = initial;
    for (const goal of [10, 30, 50, 100, 20]) {
      const { value, changed } = resumeWords({ ...options, saved, goal });
      assert.equal(changed, true);
      assert.equal(value.goal, goal);
      assert.equal(value.ids.length, goal);
      assert.equal(new Set(value.ids).size, goal);
      assert.equal(completed(value), 5);
      assert.equal(value.pending.length, 2 * (goal - 5) - 1);
      assert.deepEqual(doneToday(records, day), done);
      assert.equal(value.kind, kind);
      assert.equal(value.turn, initial.turn);
      assert.deepEqual(value.pending[0], initial.pending[0]);
      assert.deepEqual(value.choices, initial.choices);
      assert.deepEqual(value.wrong, ['x']);
      assert.equal(value.dayEndsAt, midnight);
      const reopened = resumeWords({ ...options, goal, saved: structuredClone(value), migrate: true });
      assert.deepEqual(reopened.value, value);
      saved = value;
    }
  }
});

test('reducing the goal to or below the completed count finishes once and keeps the actual total', () => {
  for (const kind of ['daily', 'new']) {
    for (const count of [10, 12]) {
      const saved = partialSet(kind, count);
      const finished = load(saved, midnight - 1, 10);
      assert.equal(finished.pending.length, 0);
      assert.deepEqual(finished.ids, saved.ids.slice(0, count));
      assert.equal(finished.choices, null);
      assert.deepEqual(finished.wrong, []);
      assert.deepEqual(load(finished, midnight - 1, 30), finished);
      const next = begin(finished, 10, midnight - 1);
      assert.equal(next.ids.length, 10);
      assert.equal(completed(next), 0);
    }
  }
});

test('the welcome goal changes on save even while an older session reply is pending', async () => {
  const api = server();
  let goal = 30, hold;
  const now = midnight - minute;
  const channel = createSessionChannel({
    key: 'test', storage: storage(), language: 'fr', section: 'words', goal,
    request: async body => {
      const currentGoal = goal;
      const reply = await api.send(body);
      if (hold) await hold;
      return { ...reply, goal: currentGoal };
    },
    restore: (saved, history, target, migrate) => resumeWords({
      saved, history, goal: target, migrate, cards, choices, day, now,
    }),
  });
  await channel.refresh();
  assert.equal(channel.snapshot().goal, 30);
  for (const size of [10, 50]) {
    let unlock;
    hold = new Promise(resolve => { unlock = resolve; });
    const refreshing = channel.refresh();
    goal = size;
    channel.connect(goal);
    const check = () => {
      const snapshot = channel.snapshot();
      assert.equal(snapshot.goal, size);
      assert.ok(waitingToStart(snapshot.value));
      assert.equal(snapshot.value.ids.length, size);
      assert.equal(snapshot.value.pending.length, 2 * size);
      assert.equal(completed(snapshot.value), 0);
      assert.deepEqual(snapshot.history, {});
    };
    check();
    const seen = [];
    const unsubscribe = channel.subscribe(() => seen.push(channel.snapshot().goal));
    unlock();
    await refreshing;
    unsubscribe();
    assert.ok(seen.every(value => value === size));
    check();
  }
  const started = begin(channel.snapshot().value, channel.snapshot().goal, now);
  assert.equal(started.ids.length, 50);
  assert.ok(started.choices);
  assert.deepEqual(api.attempts, []);
});

test('the saved setting resizes extra practice on two devices without submitting any new grades', async () => {
  const api = server();
  let target = 30;
  const make = () => createSessionChannel({
    key: 'test', storage: storage(), language: 'fr', section: 'words', goal: target,
    request: async body => ({ ...await api.send(body), goal: target }),
    initial: partialSet('new'),
    restore: (saved, history, goal, migrate) => resumeWords({
      saved, history, goal, migrate, cards, choices, day, now: midnight - 1,
    }),
  });
  const desktop = make(), phone = make();
  await desktop.refresh();
  await phone.refresh();
  for (const goal of [10, 30]) {
    target = goal;
    await desktop.refresh();
    await phone.refresh();
    const { value } = desktop.snapshot();
    assert.equal(value.ids.length, goal);
    assert.equal(completed(value), 5);
    assert.deepEqual(phone.snapshot().value, value);
    assert.deepEqual(api.attempts, []);
  }
});

test('a midnight rollover on another device cannot replace a more recent answer', async () => {
  const api = server();
  let now = midnight - 6 * minute;
  const make = () => createSessionChannel({
    language: 'en', section: 'words', key: 'test', storage: storage(), request: api.send, goal: 50,
    restore: (saved, history, goal, migrate) => resumeWords({
      saved, history, goal, migrate, cards, day: now < midnight ? day : tomorrow, now, choices,
    }),
  });
  const a = make(), b = make();
  await a.refresh();
  await a.update(begin(a.snapshot().value, 50, now));
  await b.refresh();
  const state = a.snapshot().value;
  const active = { ...state, lastActivityAt: midnight - 1, wrong: ['x'] };
  await a.update(active);
  now = midnight;
  await b.update(load(b.snapshot().value));
  assert.deepEqual(b.snapshot().value, active);
  now = midnight + 5 * minute;
  await b.update(load(b.snapshot().value, now));
  assert.ok(waitingToStart(b.snapshot().value));
  await a.refresh();
  assert.deepEqual(a.snapshot().value, b.snapshot().value);
  const pending = a.snapshot().value;
  assert.equal(pending.notice, undefined);
  await a.update(begin(pending, 50, now));
  await b.refresh();
  assert.ok(b.snapshot().value.choices);
  assert.equal(b.snapshot().value.notice, undefined);
  assert.deepEqual(b.snapshot().value.ids, pending.ids);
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
  test(language + ': a new daily goal preserves 31 unfinished words and opens a playable card', async () => {
    const cards = language === 'en' ? vocabulary
      : (await import('./decks/' + language + '.json', { with: { type: 'json' } })).default
        .map(([id, term, translation]) => ({ id, term, translation }));
    const choices = (item, day) => language === 'en'
      ? wordChoices(cardForDay(item.id, day), item.direction)
      : languageWordChoices(cards, cards.find(card => card.id === item.id), item.direction === 'ru-en');
    const saved = startWordRound(cards, {}, day, 'daily', true, 50);
    saved.pending = saved.pending.filter(item => saved.ids.indexOf(item.id) >= 19);
    saved.turn = 38;
    const history = Object.fromEntries(saved.ids.slice(0, 19).map(id => [id, { lastDone: day }]));
    const options = { cards, choices, history, ordered: language !== 'en', day: tomorrow, now: midnight };
    const welcome = resumeWords({ ...options, saved, goal: 50 }).value;
    assert.ok(waitingToStart(welcome));
    assert.equal(welcome.notice, undefined);
    const round = beginWords({ ...options, saved: welcome, size: 50 });
    assert.equal(round.pending.length, 100);
    assert.equal(new Set(round.ids).size, 50);
    assert.equal(round.ids.filter(id => !saved.ids.includes(id)).length, 19);
    assert.ok(saved.ids.slice(19).every(id => round.ids.includes(id)));
    assert.equal(round.choices.length, 4);
    assert.deepEqual(resumeWords({ ...options, saved: JSON.parse(JSON.stringify(round)), goal: 50 }).value, round);
  });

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
