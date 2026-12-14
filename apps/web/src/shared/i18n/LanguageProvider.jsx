import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  getLanguageOption,
  isLanguageId,
  languageOptions,
} from './languages.js';
import { loadPageCopy } from './loadPageCopy.js';
import { persistLanguage } from './languagePreference.js';
import { loadPrivacyCopy } from '../../modules/privacy/loadPrivacyCopy.js';
import { loadAccountCopy } from '../../modules/account/accountCopy.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children, initialLanguage, initialCopy, initialPrivacyCopy, initialAccountCopy }) {
  const [{ language, copy, privacyCopy, accountCopy }, setLoadedLanguage] = useState({
    language: initialLanguage, copy: initialCopy, privacyCopy: initialPrivacyCopy, accountCopy: initialAccountCopy,
  });
  const [pendingLanguage, setPendingLanguage] = useState(null);
  const [failedLanguage, setFailedLanguage] = useState(null);
  const requestId = useRef(0);
  const contentLanguage = language;
  const contentLanguageOption = getLanguageOption(contentLanguage);

  const selectLanguage = async (nextLanguage) => {
    if (!isLanguageId(nextLanguage)) {
      return;
    }

    const currentRequest = ++requestId.current;
    setFailedLanguage(null);
    setPendingLanguage(nextLanguage);
    try {
      const [loaded, loadedPrivacyCopy, loadedAccountCopy] = await Promise.all([
        loadPageCopy(nextLanguage),
        loadPrivacyCopy(nextLanguage),
        loadAccountCopy(nextLanguage, getLanguageOption(nextLanguage)),
      ]);
      if (currentRequest !== requestId.current) return;
      setLoadedLanguage({ ...loaded, privacyCopy: loadedPrivacyCopy, accountCopy: loadedAccountCopy });
      persistLanguage(loaded.language);
    } catch {
      if (currentRequest === requestId.current) setFailedLanguage(nextLanguage);
    } finally {
      if (currentRequest === requestId.current) setPendingLanguage(null);
    }
  };

  useEffect(() => {
    document.documentElement.lang = contentLanguageOption.htmlLang;
    document.documentElement.dir = contentLanguageOption.direction;
    document.title = copy.meta.title;
  }, [contentLanguageOption.direction, contentLanguageOption.htmlLang, copy.meta.title]);

  useEffect(() => () => { requestId.current += 1; }, []);

  const value = useMemo(
    () => ({
      language,
      contentLanguage,
      contentLanguageTag: contentLanguageOption.htmlLang,
      contentLanguageDirection: contentLanguageOption.direction,
      copy,
      privacyCopy,
      accountCopy,
      languageOptions,
      selectLanguage,
      pendingLanguage,
    }),
    [contentLanguage, contentLanguageOption.direction, contentLanguageOption.htmlLang, copy, privacyCopy, accountCopy, language, pendingLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
      {failedLanguage && (
        <div className="load-feedback" role="alert" dir={contentLanguageOption.direction}>
          <span>⚠ {copy.interface.feedback.languageFailure} · {getLanguageOption(failedLanguage).nativeName}</span>
          <button type="button" onClick={() => selectLanguage(failedLanguage)} aria-label={copy.interface.feedback.retry}>↻</button>
          <button type="button" onClick={() => setFailedLanguage(null)} aria-label={copy.interface.feedback.dismiss}>×</button>
        </div>
      )}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider.');
  }

  return context;
}

export function useSiteCopy() {
  return useLanguage().copy;
}
