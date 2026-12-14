import { lazy, Suspense } from 'react';
import { Header } from '../../modules/header/Header.jsx';
import { HomeBanner } from '../../modules/home-banner/HomeBanner.jsx';
import { IntroSection } from '../../modules/intro/IntroSection.jsx';
import { SummarySection } from '../../modules/summary/SummarySection.jsx';
import { AboutSection } from '../../modules/about/AboutSection.jsx';
import { ExperienceSection } from '../../modules/experience/ExperienceSection.jsx';
import { GamesSection } from '../../modules/games/GamesSection.jsx';
import { ContactSection } from '../../modules/contact/ContactSection.jsx';
import { Footer } from '../../modules/footer/Footer.jsx';

import '../../modules/languages/LanguageTrainers.css';

const LanguageTrainers = lazy(() => import('../../modules/languages/LanguageTrainers.jsx'));

export function HomePage() {
  return (
    <>
      <Header />
      <div className="site-page-content" dir="ltr">
        <main>
          <HomeBanner />
          <IntroSection />
          <SummarySection />
          <ExperienceSection />
          <AboutSection />
          <ContactSection />
          <section className="content-section trainer-section" id="languages">
            <span id="english" className="trainer-section__anchor" aria-hidden="true" />
            <Suspense><LanguageTrainers /></Suspense>
          </section>
          <GamesSection />
        </main>
        <Footer />
      </div>
    </>
  );
}
