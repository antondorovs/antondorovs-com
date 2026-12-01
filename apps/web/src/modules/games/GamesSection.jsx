import { useEffect, useRef, useState } from 'react';
import { getGameTitle } from '../../app/routes.js';
import { games } from './games.config.js';
import { useLanguage, useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { accountRequest } from '../account/accountApi.js';
import { accountErrorText, categoryLabel, getAccountCopy } from '../account/accountCopy.js';
import { recordCategories } from '../account/recordCategories.js';
import './GamesSection.css';

export function GamesSection() {
  const copy = useSiteCopy();
  const rankingCopy = getAccountCopy(useLanguage().language);
  const section = useRef(null);
  const [visible, setVisible] = useState(false);
  const [ranking, setRanking] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt((current) => current + 1);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '300px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const controller = new AbortController();
    setRanking({ status: 'loading' });
    accountRequest('leaderboards', { signal: controller.signal }).then(({ leaderboards }) => {
      const hasAllCategories = Object.entries(recordCategories).every(([game, categories]) =>
        categories.every((category) => Array.isArray(leaderboards?.[game]?.[category])));
      if (!hasAllCategories) throw new Error('unavailable');
      if (!controller.signal.aborted) setRanking({ status: 'ready', leaderboards });
    }).catch((error) => {
      if (!controller.signal.aborted) setRanking({ status: 'error', error: error.message });
    });
    return () => controller.abort();
  }, [visible, attempt]);

  useEffect(() => {
    window.addEventListener('advs-rankings-updated', retry);
    return () => window.removeEventListener('advs-rankings-updated', retry);
  }, []);

  return (
    <section className="content-section games-section" id="games" ref={section}>
      <h2>{copy.games.sectionTitle}</h2>
      {visible && ranking.status !== 'ready' && (
        <div className="games-section__ranking-feedback" lang={rankingCopy.lang}>
          <p role={ranking.status === 'error' ? 'alert' : 'status'}>
            {rankingCopy.top} · {ranking.status === 'error' ? accountErrorText(rankingCopy, ranking.error) : rankingCopy.loading}
          </p>
          {ranking.status === 'error' && <button type="button" onClick={retry}>{rankingCopy.retry}</button>}
        </div>
      )}
      <div className="games-section__list">
        {games.map((game) => (
          <article className="games-section__card" key={game.route}>
            <a className="games-section__link" href={game.route}>
              <span className="games-section__media" aria-hidden="true">
                <img
                  className="games-section__image"
                  src={game.image}
                  alt=""
                  width="960"
                  height="540"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="games-section__title">{getGameTitle(game, copy)}</span>
            </a>
            {ranking.status === 'ready' && <GameRanking game={game.key} title={getGameTitle(game, copy)}
              categories={ranking.leaderboards[game.key]} copy={rankingCopy} />}
          </article>
        ))}
      </div>
    </section>
  );
}

function GameRanking({ game, title, categories, copy }) {
  const options = recordCategories[game];
  const [selected, setSelected] = useState(options[0]);
  const ranks = categories[selected];
  return (
    <section className="game-ranking" lang={copy.lang} aria-label={`${title} · ${copy.top}`}>
      <div className="game-ranking__heading">
        <strong>{copy.top}</strong>
        {options.length === 1 ? <span>{categoryLabel(copy, selected)}</span> : (
          <select aria-label={`${title} · ${copy.category}`} value={selected} onChange={(event) => setSelected(event.target.value)}>
            {options.map((category) => <option key={category} value={category}>{categoryLabel(copy, category)}</option>)}
          </select>
        )}
      </div>
      <ol role="list">
        {[0, 1, 2].map((index) => (
          <li key={index}>
            <span aria-hidden="true">{index + 1}.</span>
            <bdi>{ranks[index]?.nickname ?? '…'}</bdi>
            <span>{ranks[index]?.score ?? ''}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
