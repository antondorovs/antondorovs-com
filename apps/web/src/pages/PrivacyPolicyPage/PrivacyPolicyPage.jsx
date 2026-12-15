import { useLayoutEffect } from 'react';
import { privacyAnalyticsSectionId } from '../../app/routes.js';
import { Header } from '../../modules/header/Header.jsx';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { useConsent } from '../../modules/privacy/ConsentProvider.jsx';
import '../../modules/privacy/PrivacyActionButton.css';
import './PrivacyPolicyPage.css';

const ankenningUrl = 'https://github.com/xenohunter/ankenning/tree/b6d991cc3b35e4d1752d9f4c37940001c3887fff';

function PolicySection({ section }) {
  return (
    <section className="privacy-policy-page__section">
      <h2>{section.title}</h2>
      {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>
  );
}

export function PrivacyPolicyPage({ sectionId }) {
  const { copy, contentLanguageTag, contentLanguageDirection, privacyCopy } = useLanguage();
  const currentNotice = privacyCopy.notice;
  const accountNotice = copy.interface.notice;
  const { openSettings } = useConsent();

  useLayoutEffect(() => {
    const section = sectionId && document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ block: 'start' });
      section.querySelector('h2').focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [sectionId]);

  return (
    <>
      <Header variant="simple" />
      <main className="privacy-policy-page">
        <article className="privacy-policy-page__content">
          <header className="privacy-policy-page__header">
            <h1>{copy.privacy.title}</h1>
            <p lang={contentLanguageTag} dir={contentLanguageDirection}>{accountNotice.lastUpdated}</p>
          </header>

          {copy.privacy.sections.slice(0, 4).map((section) => <PolicySection key={section.title} section={section} />)}

          <section id={privacyAnalyticsSectionId} className="privacy-policy-page__section" lang={contentLanguageTag} dir={contentLanguageDirection}>
            <h2 tabIndex={-1}>{currentNotice.heading}</h2>
            {currentNotice.paragraphs.slice(0, 3).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <button type="button" className="privacy-action-button privacy-policy-page__settings" onClick={openSettings}>
              {privacyCopy.banner.settings}
            </button>
            {currentNotice.paragraphs.slice(3).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>

          <div lang={contentLanguageTag} dir={contentLanguageDirection}>
            <PolicySection section={accountNotice} />
          </div>

          {copy.privacy.sections.slice(6).map((section) => <PolicySection key={section.title} section={section} />)}
          <section id="sources" className="privacy-policy-page__section" lang={contentLanguageTag} dir={contentLanguageDirection}>
            <h2 tabIndex={-1}>{copy.interface.sources}</h2>
            <p>{copy.interface.sourcesDescription.split(/(\{work\}|\{license\})/).map(part => {
              if (part === '{work}') return <a key={part} href={ankenningUrl} dir="ltr">Ankenning</a>;
              if (part === '{license}') return <a key={part} href="https://creativecommons.org/licenses/by-sa/4.0/" dir="ltr">CC BY-SA 4.0</a>;
              return part;
            })}</p>
          </section>
        </article>
      </main>
    </>
  );
}
