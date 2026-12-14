import { useEffect, useState } from 'react';
import { localDay, ratingLevels } from './daily.js';
import { grammarWeek } from './grammarPractice.js';
import { currentWordStats } from './wordStats.js';

export function PracticeStats({ copy, stats, grammarHistory, ratingLabels }) {
  const [day, setDay] = useState(localDay);
  useEffect(() => {
    const refresh = () => setDay(localDay());
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  const format = new Intl.DateTimeFormat(copy.lang, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const formatDate = date => format.format(new Date(date + 'T12:00:00Z'));
  return (
    <>
      <WordStats copy={copy} ratingLabels={ratingLabels} stats={stats} day={day} formatDate={formatDate} />
      <GrammarStats copy={copy} history={grammarWeek(grammarHistory, day)} formatDate={formatDate} />
    </>
  );
}

function WordStats({ copy, stats, day, formatDate, ratingLabels }) {
  const { counts, history, learned, today } = currentWordStats(stats, day);
  return (
    <section className="english__panel english__stats">
      <h2>{copy.today}</h2>
      <dl className="english__counts">
        {ratingLevels.map(level => (
          <div key={level} data-rating={level.toLowerCase()}><dt lang={ratingLabels ? copy.lang : "en"}>{ratingLabels?.[level] ?? level}</dt><dd>{counts[level]}</dd></div>
        ))}
      </dl>
      <p className="english__muted">{copy.countByLastRating}</p>
      <h2>{copy.vocabulary}</h2>
      <dl className="english__totals">
        <div><dt>{copy.learnedTotal}</dt><dd>{learned}</dd></div>
        <div><dt>{copy.learnedToday}</dt><dd>{today}</dd></div>
      </dl>
      <p className="english__muted">{copy.learnedDefinition}</p>
      <figure className="english__history">
        <figcaption>{copy.week}</figcaption>
        <ol>
          {history.map(({ date, total }) => (
            <li key={date}>
              <time dateTime={date}>{formatDate(date)}</time>
              <div className="english__history-track" aria-hidden="true">
                <span style={{ '--bar-size': (learned ? total / learned * 100 : 0) + '%' }} />
              </div>
              <strong>{total}</strong>
            </li>
          ))}
        </ol>
      </figure>
    </section>
  );
}

function GrammarStats({ copy, history, formatDate }) {
  const today = history.at(-1);
  const formatPercent = new Intl.NumberFormat(copy.lang, { style: 'percent' });
  return (
    <section className="english__panel english__stats">
      <h2>{copy.grammarAccuracy}</h2>
      <div className="english__accuracy-today">
        {today.total > 0 && <strong>{formatPercent.format(today.percent / 100)}</strong>}
        <span>{copy.today} · {today.total ? copy.firstTryCount(today.correct, today.total) : copy.noGrammarAnswers}</span>
      </div>
      <p className="english__muted">{copy.firstTryDefinition}</p>
      <figure className="english__history english__accuracy">
        <figcaption>{copy.grammarWeek}</figcaption>
        <ol>
          {history.map(({ date, correct, total, percent }) => (
            <li key={date}>
              <time dateTime={date}>{formatDate(date)}</time>
              <div className="english__history-track" aria-hidden="true">
                <span style={{ '--bar-size': (percent ?? 0) + '%' }} />
              </div>
              <div className="english__accuracy-value">
                {total ? (
                  <>
                    <strong>{formatPercent.format(percent / 100)}</strong>
                    <small>{correct}/{total}</small>
                  </>
                ) : <span aria-label={copy.noGrammarAnswers}>·</span>}
              </div>
            </li>
          ))}
        </ol>
      </figure>
    </section>
  );
}
