import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.jsx';
import { LanguageProvider } from './shared/i18n/LanguageProvider.jsx';
import { ConsentProvider } from './modules/privacy/ConsentProvider.jsx';
import { DEFAULT_LANGUAGE, getLanguageOption } from './shared/i18n/languages.js';
import { getPreferredLanguage } from './shared/i18n/languagePreference.js';
import { loadPageCopy } from './shared/i18n/loadPageCopy.js';
import { loadPrivacyCopy } from './modules/privacy/loadPrivacyCopy.js';
import { loadAccountCopy } from './modules/account/accountCopy.js';
import { LoadingIndicator, LoadErrorBoundary } from './shared/ui/DeferredContent.jsx';
import '@fontsource-variable/inter';
import './shared/styles/reset.css';
import './shared/styles/tokens.css';
import './shared/theme/scenes.css';
import './shared/styles/globals.css';

import bootstrapLabels from './shared/i18n/bootstrapLabels.json';

const root = createRoot(document.getElementById('root'));
const [loading, failure, retry] = bootstrapLabels[getPreferredLanguage()];
root.render(<LoadingIndicator label={loading} />);

async function start() {
  const preferredLanguage = getPreferredLanguage();
  try {
    const loadLanguage = async (requestedLanguage) => {
      const [site, privacyCopy, accountCopy] = await Promise.all([
        loadPageCopy(requestedLanguage),
        loadPrivacyCopy(requestedLanguage),
        loadAccountCopy(requestedLanguage, getLanguageOption(requestedLanguage)),
      ]);
      return { ...site, privacyCopy, accountCopy };
    };
    const { language, copy, privacyCopy, accountCopy } = await loadLanguage(preferredLanguage).catch((error) => {
      if (preferredLanguage === DEFAULT_LANGUAGE) throw error;
      return loadLanguage(DEFAULT_LANGUAGE);
    });
    root.render(
      <StrictMode>
        <ConsentProvider>
          <LanguageProvider initialLanguage={language} initialCopy={copy} initialPrivacyCopy={privacyCopy} initialAccountCopy={accountCopy}>
            <LoadErrorBoundary feedback={copy.interface.feedback}><App /></LoadErrorBoundary>
          </LanguageProvider>
        </ConsentProvider>
      </StrictMode>,
    );
  } catch {
    root.render(
      <div className="load-state" role="alert">
        <p>{failure}</p>
        <button type="button" onClick={start}>{retry}</button>
      </div>,
    );
  }
}

start();
