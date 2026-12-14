import { lazy, Suspense, useRef, useState } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';

const AccountDialog = lazy(() => import('../account/AccountDialog.jsx').then(module => ({ default: module.AccountDialog })));

const copy = {
  ru: {
    loading: 'Загружаем прогресс…',
    progress: (done, total) => `В этом занятии ${done} из ${total} слов`,
    today: count => `Слов за сегодня: ${count}`,
    success: 'Отлично! Занятие завершено',
    settings: ['Дневную цель можно изменить в разделе «', 'Языки', '» в аккаунте.'],
    accountStorage: 'Оценки слов сохраняются в аккаунте.',
    keepGoing: 'Хотите позаниматься ещё?',
    review: count => `Повторить слова за сегодня (${count})`,
    next: count => `Взять ещё ${count} слов`,
  },
  en: {
    loading: 'Loading your progress…',
    progress: (done, total) => `${done} of ${total} words this session`,
    today: count => `${count} ${count === 1 ? 'word' : 'words'} practiced today`,
    success: 'Well done! Session complete',
    settings: ['You can change your daily goal under ', 'Languages', ' in your account.'],
    accountStorage: 'Word ratings are saved to your account.',
    keepGoing: 'Want to practice some more?',
    review: count => `Review today’s words (${count})`,
    next: count => `Practice ${count} more words`,
  },
};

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

export function WordSession({ practice, language, signedIn, openSettings, children }) {
  const { round, todayCount, additional, start } = practice;
  const text = copy[language];
  if (!round) return <p className="english__muted" role="status">{text.loading}</p>;

  if (!round.pending.length) {
    return (
      <section className="english__panel english__result">
        <div role="status">
          <h2>{text.success}</h2>
          <p>{text.today(todayCount)}</p>
        </div>
        <p className="english__muted">
          {text.settings[0]}
          <button type="button" className="english__settings-link" onClick={openSettings}>
            {text.settings[1]}
          </button>
          {text.settings[2]}
        </p>
        {signedIn && <p className="english__muted">{text.accountStorage}</p>}
        {(todayCount > 0 || additional > 0) && <p>{text.keepGoing}</p>}
        <div className="english__actions">
          {todayCount > 0 && <button type="button" onClick={() => start('review')}>{text.review(todayCount)}</button>}
          {additional > 0 && <button type="button" onClick={() => start('new')}>{text.next(additional)}</button>}
        </div>
      </section>
    );
  }

  const total = round.ids.length;
  const completed = total - new Set(round.pending.map(item => item.id)).size;
  return (
    <>
      <div className="english__word-progress">
        <span className="english__muted" aria-live="polite">{text.progress(completed, total)}</span>
        <span className="english__muted">{text.today(todayCount)}</span>
      </div>
      {children(round)}
    </>
  );
}
