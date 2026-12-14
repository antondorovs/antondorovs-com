import { lazy, Suspense, useRef, useState } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';

const AccountDialog = lazy(() => import('../account/AccountDialog.jsx').then(module => ({ default: module.AccountDialog })));

export function useWordSettings() {
  const { accountCopy } = useLanguage();
  const [view, setView] = useState(null);
  const triggerRef = useRef(null);
  return {
    openSettings(event) {
      triggerRef.current = event.currentTarget;
      setView('languages');
    },
    settingsDialog: view && (
      <Suspense>
        <AccountDialog view={view} setView={next => setView(next === 'account' ? 'languages' : next)}
          copy={accountCopy} triggerRef={triggerRef} />
      </Suspense>
    ),
  };
}

export function WordSession({ practice, copy, signedIn, openSettings, children }) {
  const { round, todayCount, additional, start } = practice;
  if (!round) return <p className="english__muted" role="status">{copy.loading}</p>;

  if (!round.pending.length) {
    return (
      <section className="english__panel english__result">
        <div role="status">
          <h2>{copy.sessionResults}</h2>
          <p>{copy.wordsToday(todayCount)}</p>
        </div>
        <p className="english__muted">
          {copy.settings[0]}
          <button type="button" className="english__settings-link" onClick={openSettings}>
            {copy.settings[1]}
          </button>
          {copy.settings[2]}
        </p>
        {signedIn && <p className="english__muted">{copy.accountStorage}</p>}
        {(todayCount > 0 || additional > 0) && <p>{copy.keepGoing}</p>}
        <div className="english__actions">
          {todayCount > 0 && <button type="button" onClick={() => start('review')}>{copy.reviewToday(todayCount)}</button>}
          {additional > 0 && <button type="button" onClick={() => start('new')}>{copy.practiceMore(additional)}</button>}
        </div>
      </section>
    );
  }

  const total = round.ids.length;
  const completed = total - new Set(round.pending.map(item => item.id)).size;
  return (
    <>
      <div className="english__word-progress english__progress-row">
        <span className="english__muted" aria-live="polite">{copy.wordProgress(completed, total)}</span>
        <span className="english__muted">{copy.wordsToday(todayCount)}</span>
      </div>
      {children(round)}
    </>
  );
}
