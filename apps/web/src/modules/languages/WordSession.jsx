const copy = {
  ru: {
    loading: 'Загружаем прогресс…',
    progress: (done, total) => `В этом занятии ${done} из ${total} слов`,
    today: count => `Слов за сегодня: ${count}`,
    success: 'Отлично! Занятие завершено',
    ended: 'На сегодня цель выполнена',
    keepGoing: 'Хотите позаниматься ещё?',
    review: count => `Повторить слова за сегодня (${count})`,
    next: count => `Взять ещё ${count} слов`,
    stop: 'На сегодня хватит',
  },
  en: {
    loading: 'Loading your progress…',
    progress: (done, total) => `${done} of ${total} words this session`,
    today: count => `${count} words practiced today`,
    success: 'Well done! Session complete',
    ended: 'You reached your goal for today',
    keepGoing: 'Want to practice some more?',
    review: count => `Review today’s words (${count})`,
    next: count => `Practice ${count} more words`,
    stop: 'Done for today',
  },
};

export function WordSession({ practice, language, children }) {
  const { round, todayCount, additional, start, finishForToday } = practice;
  const text = copy[language];
  if (!round) return <p className="english__muted" role="status">{text.loading}</p>;

  if (!round.pending.length) {
    return (
      <section className="english__panel english__result">
        <div role="status">
          <h2>{round.dismissed ? text.ended : text.success}</h2>
          <p>{text.today(todayCount)}</p>
        </div>
        {(todayCount > 0 || additional > 0) && <p>{text.keepGoing}</p>}
        <div className="english__actions">
          {todayCount > 0 && <button type="button" onClick={() => start('review')}>{text.review(todayCount)}</button>}
          {additional > 0 && <button type="button" onClick={() => start('new')}>{text.next(additional)}</button>}
          {!round.dismissed && <button type="button" onClick={finishForToday}>{text.stop}</button>}
        </div>
      </section>
    );
  }

  const total = round.ids.length;
  const completed = total - new Set(round.pending.map(item => item.id)).size;
  return (
    <>
      <div className="english__word-progress">
        <span aria-live="polite">{text.progress(completed, total)}</span>
        <progress max={total} value={completed} aria-label={text.progress(completed, total)} />
        <span className="english__muted">{text.today(todayCount)}</span>
      </div>
      {children(round)}
    </>
  );
}
