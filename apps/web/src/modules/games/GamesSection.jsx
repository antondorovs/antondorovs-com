import { useEffect, useRef, useState } from 'react';
import { getGameTitle } from '../../app/routes.js';
import { games } from './games.config.js';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { accountRequest } from '../account/accountApi.js';
import { accountErrorText } from '../account/accountCopy.js';
import { CountryFlag } from '../account/CountryFlag.jsx';
import { featuredRecordCategory } from '../account/recordCategories.js';
import './GamesSection.css';

export function GamesSection() {
  const { copy, accountCopy: rankingCopy } = useLanguage();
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
      const hasAllCategories = Object.entries(featuredRecordCategory).every(([game, category]) =>
        Array.isArray(leaderboards?.[game]?.[category]));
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
      <span className="content-section__divider" aria-hidden="true" />
      <h2>{copy.games.sectionTitle}</h2>
      {visible && ranking.status !== 'ready' && (
        <div className="games-section__ranking-feedback" lang={rankingCopy.lang}>
          <p role={ranking.status === 'error' ? 'alert' : 'status'}>
            {ranking.status === 'error' ? accountErrorText(rankingCopy, ranking.error) : rankingCopy.loading}
          </p>
          {ranking.status === 'error' && <button type="button" onClick={retry}>{rankingCopy.retry}</button>}
        </div>
      )}
      <div className="games-section__list">
        {games.map((game) => {
          const title = getGameTitle(game, copy);
          const coverTitle = game.key === 'prism-foundry';
          return (
            <article className="games-section__card" key={game.route}>
              <a className={coverTitle ? 'games-section__link games-section__link--tetris' : 'games-section__link'}
                href={game.route} aria-label={coverTitle ? title : undefined}>
                <span className="games-section__media" aria-hidden="true">
                  <img className="games-section__image" src={game.image} alt="" width="960" height="540"
                    loading="lazy" decoding="async" />
                </span>
                {coverTitle
                  ? <span className="games-section__cover-title" aria-hidden="true">
                      {[...title.toUpperCase()].map((letter, index) => <span key={index}>{letter}</span>)}
                    </span>
                  : <span className="games-section__title">{title}</span>}
              </a>
              {ranking.status === 'ready' && featuredRecordCategory[game.key] && <GameRanking title={title}
                ranks={ranking.leaderboards[game.key][featuredRecordCategory[game.key]]} copy={rankingCopy} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function GameRanking({ title, ranks, copy }) {
  return (
    <section className="game-ranking" lang={copy.lang} dir="ltr" aria-label={`${title} · ${copy.menuRecords}`}>
      <ol role="list">
        {[0, 1, 2].map((index) => (
          <li key={index}>
            <span aria-hidden="true">{index + 1}</span>
            <CountryFlag code={ranks[index]?.country} locale={copy.lang} />
            <bdi>{ranks[index]?.nickname ?? '…'}</bdi>
            <span>{ranks[index]?.score ?? ''}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
