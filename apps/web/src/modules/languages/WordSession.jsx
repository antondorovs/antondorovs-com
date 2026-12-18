import { lazy, Suspense, useRef, useState } from 'react';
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

function InfoHint({ copy, onOpen }) {
  const [before, after] = copy.infoHint.split('{0}');
  return (
    <>
      {before}<button type="button" className="english__info-link" aria-haspopup="dialog"
        onClick={onOpen}>{copy.info}</button>{after}
    </>
  );
}

function WordGoal({ practice, copy, welcome, onOpenHelp }) {
  const { round, target, afterCutoff, start } = practice;
  const extra = round.kind !== 'daily';
  const title = welcome ? copy.dailyTitle : extra ? copy.extraResults : copy.sessionResults;
  const total = round.ids.length || round.goal;

  return (
    <section className="english__panel english__session-result" data-state={welcome ? 'welcome' : 'complete'}>
      <span className="english__session-check"><Icon name={welcome ? 'target' : 'trophy'} /></span>
      <h2 aria-live="polite">{title}</h2>
      <p className="english__goal-total">
        {welcome ? copy.goalWords(target) : (extra ? copy.extraComplete : copy.dailyComplete)(total)}
      </p>
      <p className="english__goal-prompt">
        {welcome ? <InfoHint copy={copy} onOpen={onOpenHelp} /> : afterCutoff ? copy.newDayPrompt(target) : copy.returnTomorrow}
      </p>
      <button type="button" className="english__continue" onClick={start}>
        {welcome || afterCutoff ? copy.practiceStart : copy.practiceMore}
      </button>
    </section>
  );
}

export function WordSession({ practice, copy, courseId, count, signedIn, openSettings, children }) {
  const help = useRef(null);
  const { round, todayCount, afterCutoff } = practice;
  if (!round) return <p className="english__muted" role="status">{copy.loading}</p>;

  const welcome = waitingToStart(round);
  const practicing = !welcome && round.pending.length > 0;
  const total = round.ids.length;
  const completed = total - new Set(round.pending.map(item => item.id)).size;
  const lowerInitial = text => text.charAt(0).toLocaleLowerCase(copy.lang) + text.slice(1);
  return (
    <>
      <div className="english__word-progress english__progress-row">
        <div className="english__info">
          <WordHelp ref={help} copy={copy} courseId={courseId} count={count} openSettings={openSettings} signedIn={signedIn} />
          <span className="english__muted">{copy.info}</span>
        </div>
        {practicing && (
          <span className="english__muted" aria-live="polite">
            <span className="english__counter-full">{lowerInitial(copy.wordProgress(completed, total))}</span>
            <span className="english__counter-short">{copy.session} · {completed}/{total}</span>
          </span>
        )}
        <span className="english__muted">
          <span className="english__counter-full">{lowerInitial(copy.wordsToday(todayCount))}</span>
          <span className="english__counter-short">{lowerInitial(copy.today)} · {todayCount}</span>
        </span>
      </div>
      {practicing && afterCutoff && <p className="english__muted english__grace" role="status">{copy.finishingYesterday}</p>}
      {practicing ? children(round) : (
        <WordGoal practice={practice} copy={copy} welcome={welcome} onOpenHelp={() => help.current.open()} />
      )}
    </>
  );
}
