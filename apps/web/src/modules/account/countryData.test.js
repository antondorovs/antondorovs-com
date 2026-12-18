import test from 'node:test';
import assert from 'node:assert/strict';
import { languageOptions } from '../../shared/i18n/languages.js';
import { loadAccountCopy } from './accountCopy.js';
import {
  callingCode, cleanCountryQuery, countryCodes, countryTerms, formatPhone, limitPhoneInput, phoneDigits,
  phoneLimit, phonePlaceholder, searchCountries, validPhone, withCallingCode,
} from './countryData.js';

test('every phone picker option has a flag and accepts its own calling code', () => {
  for (const [country, code] of Object.entries(callingCode)) {
    assert.ok(countryCodes.includes(country), country);
    assert.match(code, /^[1-9][0-9]{0,2}$/);
    assert.equal(withCallingCode('', country), code);
    assert.equal(formatPhone(code, country).region, country);
  }
});

test('choosing no country clears the optional international phone and restores the globe', () => {
  for (const digits of ['', '38', '381', '38167123456']) {
    const cleared = withCallingCode(digits, '');
    assert.equal(cleared, '');
    assert.deepEqual(formatPhone(cleared, ''), { text: '', region: '' });
    assert.ok(validPhone(cleared));
  }
});

test('changing calling codes preserves the subscriber number, including shared prefixes', () => {
  assert.equal(withCallingCode(phoneDigits('00 382 67 123 456'), 'RS'), '38167123456');
  assert.equal(withCallingCode('38167123456', 'FR'), '3367123456');
  assert.equal(withCallingCode('38', 'RS'), '381');
  assert.equal(withCallingCode(phoneDigits('+1 (212) 555-0101'), 'CA'), '12125550101');
  assert.equal(withCallingCode('79991234567', 'KZ'), '79991234567');
  assert.equal(withCallingCode('123456789012345', 'ME'), '38223456789012345');
});

test('profile inputs use a Latin nickname hint and localized given name in every locale', async () => {
  for (const locale of languageOptions) {
    const copy = await loadAccountCopy(locale.id, locale);
    assert.equal(copy.nicknamePlaceholder, 'Nickname', locale.id);
    assert.ok(copy.phoneSearch && copy.namePlaceholder && copy.noCountry && copy.clearSearch, locale.id);
    assert.ok(copy.forgotPassword && copy.passwordRecovery, locale.id);
  }
});

test('country and phone pickers share multilingual name and calling code search', () => {
  const options = [['KZ', 'Казахстан'], ['RU', 'Россия'], ['CN', 'Китай'], ['RS', 'Сербия']].map(([code, name]) =>
    ({ code, prefix: callingCode[code], terms: countryTerms(code, name, name, 'ru') }));
  const find = value => searchCountries(options, cleanCountryQuery(value), 'ru').map(item => item.code);
  assert.deepEqual(find('++7@+'), ['RU', 'KZ']);
  assert.deepEqual(find('7+'), ['RU', 'KZ']);
  assert.deepEqual(find('0 0381'), ['RS']);
  assert.deepEqual(find('Ки7!та+й'), ['CN']);
  assert.deepEqual(find('Сер'), ['RS']);
  assert.equal(cleanCountryQuery('+٣٨٢'), '+382');
  assert.equal(cleanCountryQuery('Китай12-!'), 'Китай');
  assert.equal(cleanCountryQuery('中!国1'), '中国');
  assert.equal(cleanCountryQuery('الإمارات العربية'), 'الإمارات العربية');
  assert.equal(cleanCountryQuery('भारत'), 'भारत');
});

test('phone examples are valid, fit the digit limits and round-trip through the masks', () => {
  for (const [country, code] of Object.entries(callingCode)) {
    const digits = phoneDigits(phonePlaceholder(country));
    assert.ok(digits.startsWith(code), country);
    assert.ok(validPhone(digits), country);
    assert.equal(limitPhoneInput(digits, country), digits, country);
    assert.equal(phoneDigits(formatPhone(digits, country).text), digits, country);
    assert.equal(formatPhone('', country).text, '');
  }
});

test('empty phones stay optional, incomplete and unknown numbers are invalid and excess digits are limited', () => {
  assert.equal(validPhone(''), true);
  for (const digits of ['7', '7999123456', '999123456789', '10000000000', '1234567890123456']) {
    assert.equal(validPhone(digits), false);
  }
  for (const digits of ['79123456789', '38267123456', '12025550123', '33612345678', '8613123456789']) {
    assert.equal(phoneLimit(digits), digits.length, digits);
    assert.equal(limitPhoneInput(digits + '123'), digits, digits);
  }
  assert.equal(formatPhone('79123456789').text, '7 912 345 67 89');
  assert.equal(formatPhone('38267123456').text, '382 67 123 456');
  assert.equal(limitPhoneInput('99999999999999999').length, 15);
});
