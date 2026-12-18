import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { themeScenes } from '../theme/themeScenes.js';
import { getGameModeCopy } from '../../games/shared/gameModeCopy.js';
import { getLanguageMenuOptions, languageOptions, resolveBrowserLanguage } from './languages.js';

test('each advertised browser locale resolves to its site language', () => {
  for (const option of languageOptions) assert.equal(resolveBrowserLanguage(option.htmlLang), option.id);
  for (const tag of ['id', 'id-ID', 'in-ID', 'IN_id']) assert.equal(resolveBrowserLanguage(tag), 'id');
});

test('every interface dictionary covers the English labels and retains dynamic game values', async () => {
  const read = async id => JSON.parse(await readFile(new URL(`./interface/${id}.json`, import.meta.url), 'utf8'));
  const english = await read('en');
  function check(source, candidate, path) {
    if (typeof source === 'string') {
      assert.equal(typeof candidate, 'string', path);
      assert.ok(candidate.trim(), path);
      if (source.includes('{value}')) assert.ok(candidate.includes('{value}'), path);
      return;
    }
    if (Array.isArray(source)) assert.equal(candidate.length, source.length, path);
    for (const key of Object.keys(source)) check(source[key], candidate[key], `${path}.${key}`);
  }
  for (const { id } of languageOptions) {
    const labels = await read(id);
    check(english, labels, id);
    assert.deepEqual(Object.keys(labels.themeScenes).sort(), Object.keys(themeScenes).sort(), id);
    const game = getGameModeCopy(labels.game);
    assert.ok(game.emberCourt.matchResult(1, '4–3').includes('4–3'), id);
    assert.ok(game.yardSwitch(2).includes('2'), id);
  }
});

test('language picker sorts translated names in each locale and avoids repeating the selected name', async () => {
  for (const option of languageOptions) {
    const { montenegrin } = JSON.parse(await readFile(new URL(`./interface/${option.id}.json`, import.meta.url), 'utf8'));
    const menu = getLanguageMenuOptions(option.id, languageOptions, montenegrin);
    const locale = option.id === 'me' ? 'sr-Latn' : option.htmlLang;
    const collator = new Intl.Collator(locale, { sensitivity: 'base' });
    const names = menu.map(item => item.localizedName);
    assert.deepEqual(names, names.toSorted(collator.compare), option.id);
    assert.equal(menu.find(item => item.id === option.id).showNative, false);
    if (option.id === 'ru') assert.equal(menu.find(item => item.id === 'en').localizedName, 'Английский');
    if (option.id === 'en') assert.equal(menu.find(item => item.id === 'ru').localizedName, 'Russian');
  }
});
