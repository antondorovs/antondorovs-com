import { lazy, Suspense, useRef, useState } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { Icon } from '../english/PracticeUI.jsx';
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
  const { round, todayCount, canStartNew, start } = practice;
  if (!round) return <p className="english__muted" role="status">{copy.loading}</p>;

  const help = (
    <div className="english__info">
      <WordHelp copy={copy} courseId={courseId} count={count} openSettings={openSettings} signedIn={signedIn} />
      <span className="english__muted">{copy.info}</span>
    </div>
  );
  const total = round.ids.length;
  if (!round.pending.length) {
    return (
      <section className="english__panel english__session-result">
        {help}
        <span className="english__session-check"><Icon name="check" /></span>
        <h2 aria-live="polite">{copy.sessionResults}</h2>
        {(total > 0 || canStartNew) && (
          <div className="english__actions">
            {total > 0 && (
              <button type="button" onClick={() => start('review')}><Icon name="repeat" />{copy.reviewSession}</button>
            )}
            {canStartNew && (
              <button type="button" onClick={() => start('new')}><Icon name="plus" />{copy.newWords}</button>
            )}
          </div>
        )}
      </section>
    );
  }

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
