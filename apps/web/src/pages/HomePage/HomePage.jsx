import { Header } from '../../modules/header/Header.jsx';
import { HomeBanner } from '../../modules/home-banner/HomeBanner.jsx';
import { IntroSection } from '../../modules/intro/IntroSection.jsx';
import { SummarySection } from '../../modules/summary/SummarySection.jsx';
import { AboutSection } from '../../modules/about/AboutSection.jsx';
import { ExperienceSection } from '../../modules/experience/ExperienceSection.jsx';
import { GamesSection } from '../../modules/games/GamesSection.jsx';
import { ContactSection } from '../../modules/contact/ContactSection.jsx';
import { Footer } from '../../modules/footer/Footer.jsx';

import trainerCover from '../../assets/site/english-practice.webp';
import { englishRoute } from '../../app/routes.js';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';

export function HomePage() {
  const { trainer } = useSiteCopy().interface;
  return (
    <>
      <Header />
      <div className="site-page-content" dir="ltr">
        <main>
          <HomeBanner />
          <IntroSection />
          <SummarySection />
          <AboutSection />
          <ExperienceSection />
          <ContactSection />
          <section className="content-section trainer-section" id="english">
            <span className="content-section__divider" aria-hidden="true" />
            <h2>{trainer.title}</h2>
            <p dir="auto">{trainer.description}</p>
            <a href={englishRoute} className="games-section__link trainer-section__card">
              <span className="games-section__media">
                <img className="games-section__image" src={trainerCover} width="960" height="540" loading="lazy" alt="" />
              </span>
              <span className="games-section__title">{trainer.open}</span>
            </a>
          </section>
          <GamesSection />
        </main>
        <Footer />
      </div>
    </>
  );
}
