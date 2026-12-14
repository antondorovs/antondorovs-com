import { useEffect, useState } from 'react';
import { localDay, ratingLevels } from './daily.js';
import { currentWordStats } from './wordStats.js';

export function WordStats({ copy, stats }) {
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
  const { counts, history, learned, today } = currentWordStats(stats, day);
  const format = new Intl.DateTimeFormat(copy.lang, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  return (
    <section className="english__panel english__stats">
      <h2>{copy.today}</h2>
      <dl className="english__counts">
        {ratingLevels.map(level => (
          <div key={level} data-rating={level.toLowerCase()}><dt lang="en">{level}</dt><dd>{counts[level]}</dd></div>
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
              <time dateTime={date}>{format.format(new Date(date + 'T12:00:00Z'))}</time>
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
