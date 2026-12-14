import { useEffect, useState } from 'react';
import { privacyAnalyticsRoute, privacyAnalyticsSectionId } from '../../app/routes.js';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { consentOptions } from './consent.js';
import { useConsent } from './ConsentProvider.jsx';
import './ConsentBanner.css';
import './PrivacyActionButton.css';

const COOKIE_NOTICE_DISMISSED_KEY = 'antondorovs-cookie-notice-dismissed';

function reopenAnalyticsSection(event) {
  if (window.location.hash !== privacyAnalyticsRoute) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const section = document.getElementById(privacyAnalyticsSectionId);
  if (!section) return;

  event.preventDefault();
  section.scrollIntoView({ block: 'start' });
  section.querySelector('h2')?.focus({ preventScroll: true });
}

export function ConsentBanner() {
  const { contentLanguageTag, contentLanguageDirection, privacyCopy } = useLanguage();
  const { choice, isOpen, saveStatus, dismissSaveStatus, closeSettings, saveChoice, reject, acceptAll } = useConsent();
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [draft, setDraft] = useState(choice);
  const [noticeDismissed, setNoticeDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(COOKIE_NOTICE_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const copy = privacyCopy.banner;

  useEffect(() => {
    if (isOpen) {
      setDraft(choice);
      setIsCustomizing(false);
    }
  }, [isOpen, choice]);

  useEffect(() => {
    if (saveStatus !== 'saved') return undefined;
    const timeoutId = window.setTimeout(dismissSaveStatus, 3000);
    return () => window.clearTimeout(timeoutId);
  }, [dismissSaveStatus, saveStatus]);

  const statusText = saveStatus === 'saved' ? copy.saved : saveStatus === 'saveError' ? copy.saveError : '';

  if (!isOpen && statusText) {
    return (
      <div className="consent-banner" lang={contentLanguageTag} dir={contentLanguageDirection}>
        <p className="consent-banner__feedback-card" role="status">{statusText}</p>
      </div>
    );
  }

  if (!isOpen) {
    if (noticeDismissed) return null;

    const dismissNotice = () => {
      setNoticeDismissed(true);
      try {
        window.localStorage.setItem(COOKIE_NOTICE_DISMISSED_KEY, '1');
      } catch {
        // The notice stays closed for this page load.
      }
    };

    return (
      <section className="consent-banner" lang={contentLanguageTag} dir={contentLanguageDirection} aria-labelledby="cookie-notice-text">
        <div className="consent-banner__content consent-banner__content--notice">
          <button type="button" className="consent-banner__close" aria-label={copy.close} onClick={dismissNotice}>
            <span className="consent-banner__close-glyph" aria-hidden="true" />
          </button>
          <div className="consent-banner__notice-copy">
            <p id="cookie-notice-text">{copy.notice}</p>
            <a className="consent-banner__details" href={`/${privacyAnalyticsRoute}`} onClick={reopenAnalyticsSection}>{copy.details}</a>
          </div>
          <button type="button" className="privacy-action-button" onClick={dismissNotice}>{copy.dismiss}</button>
        </div>
      </section>
    );
  }

  const toggle = (key) => setDraft((current) => ({ ...current, [key]: !current[key] }));

  return (
    <section className="consent-banner" lang={contentLanguageTag} dir={contentLanguageDirection} aria-labelledby="consent-title">
      <div className={`consent-banner__content${isCustomizing ? ' consent-banner__content--expanded' : ''}`}>
        <button type="button" className="consent-banner__close" aria-label={copy.close} title={copy.close} onClick={closeSettings}>
          <span className="consent-banner__close-glyph" aria-hidden="true" />
        </button>
        <h2 id="consent-title">{copy.title}</h2>
        <p>{copy.description}</p>
        {statusText && <p className="consent-banner__status" role="alert">{statusText}</p>}
        {isCustomizing && (
          <div className="consent-banner__options">
            <p className="consent-banner__options-title">{copy.optionsTitle}</p>
            {consentOptions.map((key) => (
              <label className="consent-banner__option" key={key}>
                <input type="checkbox" checked={Boolean(draft[key] && (key !== 'yandexWebvisor' || draft.yandexMetrica))} disabled={key === 'yandexWebvisor' && !draft.yandexMetrica} onChange={() => toggle(key)} />
                <span>{copy.options[key]}</span>
              </label>
            ))}
            <button type="button" className="consent-banner__save" onClick={() => saveChoice(draft)}>{copy.save}</button>
          </div>
        )}
        <div className="consent-banner__actions">
          <button type="button" onClick={() => setIsCustomizing((current) => !current)}>{copy.customize}</button>
          <div className="consent-banner__reject-group">
            <button type="button" aria-describedby="consent-decline-tooltip" onClick={reject}>{copy.reject}</button>
            <span className="consent-banner__tooltip" id="consent-decline-tooltip" role="tooltip">{copy.rejectHelp}</span>
          </div>
          <button type="button" className="consent-banner__accept" onClick={acceptAll}>{copy.accept}</button>
        </div>
      </div>
    </section>
  );
}
