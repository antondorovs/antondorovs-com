import { countryCodes } from './countryCodes.js';
import './CountryFlag.css';

const positions = new Map(countryCodes.map((code, index) => [code, index]));
const namesByLocale = new Map();

export function countryName(code, locale) {
  if (!positions.has(code)) return '';
  if (!namesByLocale.has(locale)) {
    const locales = locale === 'cnr-Latn' ? [locale, 'sr-Latn', 'en'] : [locale, 'en'];
    namesByLocale.set(locale, new Intl.DisplayNames(locales, { type: 'region' }));
  }
  return namesByLocale.get(locale).of(code);
}

export function CountryFlag({ code, locale, decorative = false }) {
  const index = positions.get(code);
  if (index === undefined) return <span aria-hidden="true" />;
  const name = decorative ? undefined : countryName(code, locale);
  return <span className="country-flag"
    role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined} aria-label={name} title={name}
    style={{ backgroundPosition: `${-(index % 16) * 24}px ${-Math.floor(index / 16) * 18}px` }} />;
}
