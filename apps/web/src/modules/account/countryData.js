import { AsYouType, getCountryCallingCode, getExampleNumber, isSupportedCountry, parseDigits } from 'libphonenumber-js/max';
import { Metadata } from 'libphonenumber-js/core';
import metadata from 'libphonenumber-js/metadata.max.json';
import examples from 'libphonenumber-js/examples.mobile.json';
import { countryCodes } from './countryCodes.js';

export { countryCodes };

export const callingCode = Object.fromEntries(countryCodes.filter(country => isSupportedCountry(country))
  .map(country => [country, getCountryCallingCode(country)]));
const prefixes = [...new Set(Object.values(callingCode))];
const sharedDefaults = { 1: 'US', 7: 'RU', 44: 'GB' };

export function phoneDigits(value) {
  return parseDigits(value ?? '').replace(/^00(?=\d)/, '');
}

export function cleanCountryQuery(value) {
  const text = value.normalize('NFKC').trimStart().replace(/[^\p{L}\p{M}\d٠-٩۰-۹+ ]/gu, '');
  if (/^[+\d٠-٩۰-۹]/.test(text)) return (text.startsWith('+') ? '+' : '') + parseDigits(text);
  return text.replace(/[^\p{L}\p{M} ]/gu, '');
}

export function searchCountries(options, search, locale) {
  const query = search.trim();
  if (!query) return options;
  if (/^[+\d]/.test(query)) {
    const digits = query.replace(/^\+/, '').replace(/^00/, '');
    const matches = options.filter(item => item.prefix?.startsWith(digits));
    const preferred = sharedDefaults[digits];
    if (preferred) matches.sort((a, b) => Number(b.code === preferred) - Number(a.code === preferred));
    return matches;
  }
  const term = query.toLocaleLowerCase(locale).replaceAll(' ', '');
  return options.filter(option => option.terms.some(name => name.includes(term)));
}

export function countryTerms(code, name, english, locale) {
  return [code, name, english].map(text => text.toLocaleLowerCase(locale).replace(/[^\p{L}\p{M}]/gu, ''));
}

export function withCallingCode(digits, country) {
  if (country === '') return '';
  const current = prefixes.find(prefix => digits.startsWith(prefix)) ?? '';
  if (!callingCode[country]) return digits;
  if (!current && prefixes.some(prefix => prefix.startsWith(digits))) return callingCode[country];
  return callingCode[country] + digits.slice(current.length);
}

export function formatPhone(digits, preferred) {
  const formatter = new AsYouType();
  const text = formatter.input('+' + digits).slice(1);
  const prefix = formatter.getCallingCode();
  const fallback = prefix === callingCode[preferred] ? preferred : sharedDefaults[prefix];
  const region = digits ? formatter.getCountry() ?? fallback : preferred;
  return { text, region: callingCode[region] ? region : '' };
}

// A calling code can cover both ordinary numbers and longer service numbers.
// Once the type is known, allow all lengths of that type (including variable mobile lengths).
export function phoneLimit(digits, preferred) {
  const region = formatPhone(digits, preferred).region;
  if (!region || !digits) return 15;
  const plan = new Metadata(metadata);
  plan.selectNumberingPlan(region);
  const prefixLength = callingCode[region].length;
  const lengths = plan.possibleLengths().map(n => n + prefixLength);
  let limit = Math.min(15, Math.max(...lengths));
  for (const length of lengths) {
    if (length > digits.length || length >= limit) continue;
    const formatter = new AsYouType();
    formatter.input('+' + digits.slice(0, length));
    const type = formatter.getNumber()?.getType();
    if (!type || type === 'FIXED_LINE_OR_MOBILE') continue;
    const typeLengths = plan.type(type)?.possibleLengths();
    if (typeLengths) limit = Math.min(limit, prefixLength + Math.max(...typeLengths));
  }
  return limit;
}

export function limitPhoneInput(digits, preferred) {
  const bounded = digits.slice(0, 15);
  return bounded.slice(0, phoneLimit(bounded, preferred));
}

export function phonePlaceholder(region) {
  return getExampleNumber(region || 'US', examples).formatInternational().slice(1);
}

export function validPhone(digits) {
  if (!digits) return true;
  if (!/^[1-9]\d{6,14}$/.test(digits)) return false;
  const formatter = new AsYouType();
  formatter.input('+' + digits);
  // Do not accept a number only after silently dropping a national trunk prefix.
  const number = formatter.getNumber();
  return Boolean(number && number.number === '+' + digits && callingCode[number.country] && number.isValid());
}
