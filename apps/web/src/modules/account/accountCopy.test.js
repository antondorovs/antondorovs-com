import test from 'node:test';
import assert from 'node:assert/strict';
import { languageOptions } from '../../shared/i18n/languages.js';
import { loadAccountCopy, profileDate } from './accountCopy.js';

test('profile timestamps use the same month-first date and 24-hour UTC time', () => {
  const stamp = '2026-12-12T12:04:59+03:00';
  assert.equal(profileDate({ lang: 'en' }, stamp), 'December 12, 2026, 09:04');
  assert.equal(profileDate({ lang: 'ru' }, stamp), 'декабрь 12, 2026, 09:04');
  assert.equal(profileDate({ lang: 'en' }, '2026-12-31T19:05:00-05:00'), 'January 1, 2027, 00:05');
});

test('profile dates work in every account language without duplicating colons', async () => {
  for (const locale of languageOptions) {
    const copy = await loadAccountCopy(locale.id, locale);
    assert.doesNotMatch(copy.registered, /[:：]\s*$/, locale.id);
    assert.doesNotMatch(copy.lastLoginAt, /[:：]\s*$/, locale.id);
    assert.ok(profileDate(copy, '2026-12-12T01:05:00Z').trim(), locale.id);
  }
});
