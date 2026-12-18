import assert from 'node:assert/strict';
import test from 'node:test';
import { readDeck } from '../../../scripts/local-trainer-voices.mjs';
import { lessonCards } from './data/lessons.js';
import { allCards, cardForDay, vocabulary } from './data/vocabulary.js';
import { wordChoices } from './choices.js';
import { restoreWordRound, startWordRound } from './daily.js';

test('every Anki entry has a Russian translation, transcription, playable definition and example', async () => {
  const audio = await readDeck('en');
  const imported = allCards.filter(card => card.id.startsWith('anki-'));
  assert.equal(imported.length, 3871);
  assert.equal(imported.filter(c => c.id.startsWith('anki-extra-')).length, 271);
  assert.equal(audio.size, 3871 + lessonCards.length);
  for (const { id, term, translation, ipa, meaning, example } of imported) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.match(translation, /[а-яё]/i, id);
    assert.match(ipa, /\S/, id);
    assert.match(term, /[a-z]/i, id);
    assert.doesNotMatch([term, translation, ipa, meaning, example].join(' '), /[<>]|&nbsp;|\[sound:/, id);
    for (const text of [meaning, example]) assert.match(text, /[a-z]+\s+[a-z]+/i, id);
    assert.deepEqual(audio.get(id), { word: term, definition: meaning, example });
  }
});

test('one study history per term, including existing IDs and every alternate example', () => {
  assert.equal(vocabulary.length, 3939);
  assert.equal(new Set(vocabulary.map(card => card.term.toLowerCase())).size, vocabulary.length);
  const ids = new Set(vocabulary.map(card => card.id));
  const seen = new Set();
  for (const id of ids) {
    for (const day of ['2026-12-17', '2026-12-18', '2026-12-19']) seen.add(cardForDay(id, day).id);
  }
  assert.deepEqual(seen, new Set(allCards.map(card => card.id)));
  for (const card of lessonCards) {
    assert.ok(ids.has(card.id));
    assert.equal(cardForDay(card.id, '2026-12-18', [card.translation]).translation, card.translation);
  }
  const day = '2026-12-18';
  const round = startWordRound(lessonCards, {}, day);
  assert.deepEqual(restoreWordRound(round, vocabulary, day), round);
});

test('both directions offer four distinct answers for each English card', () => {
  for (const card of allCards) {
    for (const [direction, answer] of [['ru-en', card.term], ['en-ru', card.translation]]) {
      const options = wordChoices(card, direction);
      assert.equal(new Set(options).size, 4, card.id);
      assert.ok(options.includes(answer), card.id);
    }
  }
});
