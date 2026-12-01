import { useLayoutEffect, useRef } from 'react';
import { privacyAnalyticsSectionId } from '../../app/routes.js';
import { Header } from '../../modules/header/Header.jsx';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { useConsent } from '../../modules/privacy/ConsentProvider.jsx';
import { accountPrivacyNotice } from '../../modules/privacy/privacyNotice.js';
import '../../modules/privacy/PrivacyActionButton.css';
import './PrivacyPolicyPage.css';

function PolicySection({ section }) {
  return (
    <section className="privacy-policy-page__section">
      <h2>{section.title}</h2>
      {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>
  );
}

export function PrivacyPolicyPage({ showAnalyticsSection }) {
  const { copy, contentLanguageTag, contentLanguageDirection, privacyCopy } = useLanguage();
  const currentNotice = privacyCopy.notice;
  const accountLanguage = contentLanguageTag === 'ru' ? 'ru' : 'en';
  const accountNotice = accountPrivacyNotice[accountLanguage];
  const { openSettings } = useConsent();
  const analyticsSection = useRef(null);
  const analyticsHeading = useRef(null);

  useLayoutEffect(() => {
    if (showAnalyticsSection) {
      analyticsSection.current.scrollIntoView({ block: 'start' });
      analyticsHeading.current.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [showAnalyticsSection]);

  return (
    <>
      <Header variant="simple" />
      <main className="privacy-policy-page">
        <article className="privacy-policy-page__content">
          <header className="privacy-policy-page__header">
            <h1>{copy.privacy.title}</h1>
            <p lang={accountLanguage} dir="ltr">{accountNotice.lastUpdated}</p>
          </header>

          {copy.privacy.sections.slice(0, 4).map((section) => <PolicySection key={section.title} section={section} />)}

          <section id={privacyAnalyticsSectionId} className="privacy-policy-page__section" ref={analyticsSection} lang={contentLanguageTag} dir={contentLanguageDirection}>
            <h2 ref={analyticsHeading} tabIndex={-1}>{currentNotice.heading}</h2>
            {currentNotice.paragraphs.slice(0, 3).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <button type="button" className="privacy-action-button privacy-policy-page__settings" onClick={openSettings}>
              {privacyCopy.banner.settings}
            </button>
            {currentNotice.paragraphs.slice(3).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>

          <div lang={accountLanguage} dir="ltr">
            <PolicySection section={accountNotice} />
          </div>

          {copy.privacy.sections.slice(6).map((section) => <PolicySection key={section.title} section={section} />)}
        </article>
      </main>
    </>
  );
}
