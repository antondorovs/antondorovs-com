import { additionalLanguages } from './additionalLanguages.js';

export const LANGUAGE_STORAGE_KEY = 'anton-language';
export const DEFAULT_LANGUAGE = 'en';

export const languageOptions = [
  { id: 'ar', code: 'AR', nativeName: 'العربية', htmlLang: 'ar', direction: 'rtl' },
  { id: 'bn', code: 'BN', nativeName: 'বাংলা', htmlLang: 'bn', direction: 'ltr' },
  { id: 'zh', code: 'CN', nativeName: '中文', htmlLang: 'zh-Hans', direction: 'ltr' },
  { id: 'de', code: 'DE', nativeName: 'Deutsch', htmlLang: 'de', direction: 'ltr' },
  { id: 'en', code: 'EN', nativeName: 'English', htmlLang: 'en', direction: 'ltr' },
  { id: 'es', code: 'ES', nativeName: 'Español', htmlLang: 'es', direction: 'ltr' },
  { id: 'fr', code: 'FR', nativeName: 'Français', htmlLang: 'fr', direction: 'ltr' },
  { id: 'he', code: 'IL', nativeName: 'עברית', htmlLang: 'he', direction: 'rtl' },
  { id: 'hi', code: 'HI', nativeName: 'हिन्दी', htmlLang: 'hi', direction: 'ltr' },
  { id: 'it', code: 'IT', nativeName: 'Italiano', htmlLang: 'it', direction: 'ltr' },
  { id: 'ja', code: 'JP', nativeName: '日本語', htmlLang: 'ja', direction: 'ltr' },
  { id: 'ko', code: 'KR', nativeName: '한국어', htmlLang: 'ko', direction: 'ltr' },
  { id: 'kk', code: 'KZ', nativeName: 'Қазақша', htmlLang: 'kk', direction: 'ltr' },
  { id: 'me', code: 'ME', nativeName: 'Crnogorski', htmlLang: 'cnr-Latn', direction: 'ltr' },
  { id: 'pl', code: 'PL', nativeName: 'Polski', htmlLang: 'pl', direction: 'ltr' },
  { id: 'pt', code: 'PT', nativeName: 'Português', htmlLang: 'pt', direction: 'ltr' },
  { id: 'ru', code: 'RU', nativeName: 'Русский', htmlLang: 'ru', direction: 'ltr' },
  { id: 'sr', code: 'RS', nativeName: 'Српски', htmlLang: 'sr-Cyrl', direction: 'ltr' },
  { id: 'tr', code: 'TR', nativeName: 'Türkçe', htmlLang: 'tr', direction: 'ltr' },
  { id: 'uk', code: 'UA', nativeName: 'Українська', htmlLang: 'uk', direction: 'ltr' },
  { id: 'vi', code: 'VN', nativeName: 'Tiếng Việt', htmlLang: 'vi', direction: 'ltr' },
  ...additionalLanguages,
].sort((a, b) => a.code < b.code ? -1 : a.code > b.code ? 1 : 0);

export const languageIds = languageOptions.map((language) => language.id);

export function isLanguageId(languageId) {
  return languageIds.includes(languageId);
}

export function getLanguageOption(languageId) {
  return languageOptions.find((language) => language.id === languageId)
    ?? languageOptions.find((language) => language.id === DEFAULT_LANGUAGE);
}

export function detectBrowserLanguage() {
  if (typeof navigator === 'undefined') {
    return DEFAULT_LANGUAGE;
  }

  for (const tag of [...(navigator.languages ?? []), navigator.language]) {
    const match = matchBrowserLanguage(tag);
    if (match) return match;
  }
  return DEFAULT_LANGUAGE;
}

export function resolveBrowserLanguage(browserLanguage) {
  return matchBrowserLanguage(browserLanguage) ?? DEFAULT_LANGUAGE;
}

function matchBrowserLanguage(browserLanguage) {
  if (!browserLanguage) return undefined;

  const subtags = browserLanguage.toLowerCase().replaceAll('_', '-').split('-');
  const primaryLanguage = subtags[0];

  if (primaryLanguage === 'sr') {
    return subtags.includes('latn') ? 'me' : 'sr';
  }

  if (primaryLanguage === 'cnr' || primaryLanguage === 'me') {
    return 'me';
  }

  if (primaryLanguage === 'iw') {
    return 'he';
  }

  if (primaryLanguage === 'no') {
    return 'nb';
  }

  if (primaryLanguage === 'in') return 'id';
  if (primaryLanguage === 'tl') return 'fil';
  return isLanguageId(primaryLanguage) ? primaryLanguage : undefined;
}

export function getLanguageMenuOptions(currentLanguage, options, montenegrin) {
  const locale = currentLanguage === 'me' ? 'sr-Latn' : getLanguageOption(currentLanguage).htmlLang;
  const names = new Intl.DisplayNames(locale, { type: 'language', fallback: 'none' });
  const sort = new Intl.Collator(locale, { sensitivity: 'base' });
  return options.map(option => {
    const name = option.id === 'me' ? montenegrin : names.of(option.id === 'nb' ? 'no' : option.id) ?? option.nativeName;
    const localizedName = name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
    const showNative = option.id !== currentLanguage &&
      localizedName.localeCompare(option.nativeName, locale, { sensitivity: 'accent' }) !== 0;
    return { ...option, localizedName, showNative };
  }).sort((a, b) => sort.compare(a.localizedName, b.localizedName) || sort.compare(a.nativeName, b.nativeName));
}
