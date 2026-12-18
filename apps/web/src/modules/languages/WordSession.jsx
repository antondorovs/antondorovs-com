import { lazy, Suspense, useRef, useState } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { WordHelp } from './TrainerHelp.jsx';

const AccountDialog = lazy(() => import('../account/AccountDialog.jsx').then(module => ({ default: module.AccountDialog })));

export function useWordSettings(language) {
  const { accountCopy } = useLanguage();
  const [view, setView] = useState(null);
  const triggerRef = useRef(null);
  return {
    openSettings(trigger, screen = 'languages') {
      triggerRef.current = trigger;
      setView(screen);
    },
    settingsDialog: view && (
      <Suspense>
        <AccountDialog view={view} setView={next => setView(next === 'account' ? 'languages' : next)}
          copy={accountCopy} triggerRef={triggerRef} initialCourse={language} />
      </Suspense>
    ),
  };
}

export function WordSession({ practice, copy, courseId, count, signedIn, openSettings, children }) {
  const { round, todayCount, additional, start } = practice;
  if (!round) return <p className="english__muted" role="status">{copy.loading}</p>;

  const help = (
    <div className="english__info">
      <WordHelp copy={copy} courseId={courseId} count={count} openSettings={openSettings} signedIn={signedIn} />
      <span className="english__muted">{copy.info}</span>
    </div>
  );
  if (!round.pending.length) {
    return (
      <section className="english__panel english__result">
        <div className="english__result-heading">
          {help}
          <div role="status">
            <h2>{copy.sessionResults}</h2>
            <p>{copy.wordsToday(todayCount)}</p>
          </div>
        </div>
        <p className="english__muted">
          {copy.settings[0]}
          <button type="button" className="english__settings-link" onClick={event => openSettings(event.currentTarget)}>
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
  const lowerInitial = text => text.charAt(0).toLocaleLowerCase(copy.lang) + text.slice(1);
  return (
    <>
      <div className="english__word-progress english__progress-row">
        {help}
        <span className="english__muted" aria-live="polite">
          <span className="english__counter-full">{lowerInitial(copy.wordProgress(completed, total))}</span>
          <span className="english__counter-short">{copy.session} · {completed}/{total}</span>
        </span>
        <span className="english__muted">
          <span className="english__counter-full">{lowerInitial(copy.wordsToday(todayCount))}</span>
          <span className="english__counter-short">{lowerInitial(copy.today)} · {todayCount}</span>
        </span>
      </div>
      {children(round)}
    </>
  );
}
