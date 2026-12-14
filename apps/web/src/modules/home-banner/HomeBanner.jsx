import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import './HomeBanner.css';

export function HomeBanner() {
  const copy = useSiteCopy();

  return (
    <section className="home-banner">
      <p className="home-banner__text" dir="auto">
        {copy.homeBanner.greeting}
      </p>
      <span className="home-banner__motto" lang="en">In quality we trust</span>
    </section>
  );
}
