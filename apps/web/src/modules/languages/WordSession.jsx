import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { waitingToStart } from './resumeWords.js';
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

function RolloverNotice({ copy, notice, onDismiss }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog className="english__guide english__rollover" aria-labelledby={titleId} ref={dialog}
      onCancel={event => { event.preventDefault(); onDismiss(); }}>
      <div className="english__session-result">
        <span className="english__session-check"><Icon name="hourglass" /></span>
        <h2 id={titleId}>{copy.rolloverTitle}</h2>
        <p className="english__goal-total">{copy.rolloverCount(notice.done, notice.total)}</p>
        <p className="english__goal-prompt">{copy.rolloverMessage}</p>
        <button type="button" className="english__continue" onClick={onDismiss}>{copy.ok}</button>
      </div>
    </dialog>
  );
}

function WordGoal({ practice, copy, help, welcome }) {
  const { round, target, afterCutoff, start, acknowledge } = practice;
  const extra = round.kind !== 'daily';
  const title = welcome ? copy.dailyTitle : extra ? copy.extraResults : copy.sessionResults;
  const total = round.ids.length || round.goal;

  return (
    <section className="english__panel english__session-result">
      {!welcome && <div className="english__info">{help}</div>}
      <span className="english__session-check"><Icon name={welcome ? 'target' : 'trophy'} /></span>
      <h2 aria-live="polite">{title}</h2>
      <p className="english__goal-total">
        {welcome ? copy.goalWords(target) : (extra ? copy.extraComplete : copy.dailyComplete)(total)}
      </p>
      {welcome ? help : (
        <p className="english__goal-prompt">{afterCutoff ? copy.newDayPrompt(target) : copy.returnTomorrow}</p>
      )}
      <button type="button" className="english__continue" onClick={start}>
        {welcome || afterCutoff ? copy.practiceStart : copy.practiceMore}
      </button>
      {round.notice && <RolloverNotice copy={copy} notice={round.notice} onDismiss={acknowledge} />}
    </section>
  );
}

export function WordSession({ practice, copy, courseId, count, signedIn, openSettings, children }) {
  const { round, todayCount, afterCutoff } = practice;
  if (!round) return <p className="english__muted" role="status">{copy.loading}</p>;

  const welcome = waitingToStart(round);
  const help = (
    <WordHelp inline={welcome} copy={copy} courseId={courseId} count={count} openSettings={openSettings} signedIn={signedIn} />
  );
  const total = round.ids.length;
  if (!round.pending.length || welcome) {
    return <WordGoal practice={practice} copy={copy} help={help} welcome={welcome} />;
  }

  const completed = total - new Set(round.pending.map(item => item.id)).size;
  const lowerInitial = text => text.charAt(0).toLocaleLowerCase(copy.lang) + text.slice(1);
  return (
    <>
      <div className="english__word-progress english__progress-row">
        <div className="english__info">{help}</div>
        <span className="english__muted" aria-live="polite">
          <span className="english__counter-full">{lowerInitial(copy.wordProgress(completed, total))}</span>
          <span className="english__counter-short">{copy.session} · {completed}/{total}</span>
        </span>
        <span className="english__muted">
          <span className="english__counter-full">{lowerInitial(copy.wordsToday(todayCount))}</span>
          <span className="english__counter-short">{lowerInitial(copy.today)} · {todayCount}</span>
        </span>
      </div>
      {afterCutoff && <p className="english__muted english__grace" role="status">{copy.finishingYesterday}</p>}
      {children(round)}
    </>
  );
}
