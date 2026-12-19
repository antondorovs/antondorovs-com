import test from 'node:test';
import assert from 'node:assert/strict';
import { getTrainerCopy } from '../english/copy.js';
import { allCards, cardForDay } from '../english/data/vocabulary.js';
import english from '../english/data/partsOfSpeech.json' with { type: 'json' };
import shared from './decks/partsOfSpeech.json' with { type: 'json' };
import { partOfSpeechLabel } from './partOfSpeech.js';

const courses = ['fr', 'sr', 'es', 'de', 'zh'];

test('English tags follow the displayed sense even when progress uses a shared ID', () => {
  const label = card => partOfSpeechLabel(english[card.id], 'en', 'ru');
  const senses = term => allCards.filter(c => c.term === term).map(label);
  assert.deepEqual(senses('review'), ['глагол', 'существительное']);
  assert.deepEqual(senses('delay'), ['существительное', 'глагол']);
  assert.deepEqual(senses('update'), ['глагол', 'существительное']);
  assert.equal(label(cardForDay('anki-1433', '2026-12-19')), 'существительное');
  const days = ['2026-12-19', '2026-12-20'];
  assert.deepEqual(days.map(day => label(cardForDay('anki-1568', day))).sort(), ['глагол', 'существительное']);
});

test('course-specific forms override the concept, and missing labels stay empty', () => {
  assert.equal(partOfSpeechLabel(shared['word-hungry'], 'fr', 'en'), 'verb');
  assert.equal(partOfSpeechLabel(shared['word-hungry'], 'sr', 'en'), 'adjective');
  assert.equal(partOfSpeechLabel(shared['phrase-how-are-you'], 'fr', 'ru'), null);
  assert.equal(partOfSpeechLabel(shared['word-yes'], 'zh', 'en'), null);
  assert.equal(partOfSpeechLabel(undefined, 'en', 'en'), null);
  assert.equal(partOfSpeechLabel('unknown', 'en', 'de'), null);
});

test('all tags reference real cards and have a label in each trainer interface', async () => {
  const tags = new Set(Object.values(english));
  const check = (table, ids) => {
    for (const id of Object.keys(table)) assert.ok(ids.has(id), id);
  };
  check(english, new Set(allCards.map(card => card.id)));
  const sharedIds = new Set();
  for (const lang of courses) {
    const { default: deck } = await import('./decks/' + lang + '.json', { with: { type: 'json' } });
    for (const [id] of deck) {
      sharedIds.add(id);
      const entry = shared[id];
      const tag = typeof entry === 'string' ? entry : entry?.[lang];
      if (tag) tags.add(tag);
    }
    assert.equal(partOfSpeechLabel(shared['word-book'], lang, 'en'), 'noun');
    assert.equal(partOfSpeechLabel(shared['word-read'], lang, 'en'), 'verb');
  }
  check(shared, sharedIds);
  const nouns = { en: 'noun', ru: 'существительное', fr: 'nom', sr: 'именица', es: 'sustantivo', de: 'Substantiv', zh: '名词' };
  for (const [language, noun] of Object.entries(nouns)) {
    const { lang } = getTrainerCopy(language);
    assert.equal(partOfSpeechLabel('noun', 'en', lang), noun);
    for (const tag of tags) assert.ok(partOfSpeechLabel(tag, 'en', lang), lang + '/' + tag);
  }
});
