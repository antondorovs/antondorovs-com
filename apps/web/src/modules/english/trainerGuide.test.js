import assert from 'node:assert/strict';
import test from 'node:test';
import { getTrainerCopy } from './copy.js';
import { wordGoals } from './daily.js';
import { topics } from './data/topics.js';
import { trainerGuide } from '../languages/trainerGuide.js';
import { grammarTitle } from '../languages/grammarTitles.js';

test('help follows the interface language and shows the actual size, goals and ratings', () => {
  const titles = new Set();
  for (const locale of ['en', 'ru', 'fr', 'sr', 'es', 'de', 'zh']) {
    const copy = getTrainerCopy(locale);
    const guide = trainerGuide(copy, 3358);
    titles.add(guide.words);
    assert.ok(guide.size.includes(new Intl.NumberFormat(copy.lang).format(3358)));
    for (const goal of wordGoals) assert.ok(guide.options.includes(String(goal)));
    for (const rating of Object.values(copy.ratings)) assert.ok(guide.ratings.includes(rating));
    assert.ok(guide.grammar && guide.instructions.length && guide.settings && guide.register && copy.rule);
    assert.doesNotMatch(JSON.stringify(guide), /undefined/);
  }
  assert.equal(titles.size, 7);
  assert.equal(trainerGuide(getTrainerCopy('ru'), 165).size, '165 слов и выражений');
});

test('each grammar topic has a Russian explanation and its own bilingual title', async () => {
  for (const course of ['en', 'fr', 'sr', 'es', 'de', 'zh']) {
    const bank = course === 'en' ? topics : (await import('../languages/grammar/' + course + '.js')).default;
    for (const topic of bank) {
      assert.match(topic.rule, /[А-Яа-яЁё]/, course + '/' + topic.id);
      assert.ok(grammarTitle(topic, course).endsWith(' — ' + topic.title.ru), course + '/' + topic.id);
    }
  }
});
