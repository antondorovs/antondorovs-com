import { Header } from '../../modules/header/Header.jsx';
import { navItems } from '../../app/routes.js';
import { HomeBanner } from '../../modules/home-banner/HomeBanner.jsx';
import { IntroSection } from '../../modules/intro/IntroSection.jsx';
import { SummarySection } from '../../modules/summary/SummarySection.jsx';
import { AboutSection } from '../../modules/about/AboutSection.jsx';
import { ExperienceSection } from '../../modules/experience/ExperienceSection.jsx';
import { GamesSection } from '../../modules/games/GamesSection.jsx';
import { ContactSection } from '../../modules/contact/ContactSection.jsx';
import { Footer } from '../../modules/footer/Footer.jsx';

export function HomePage({ hash }) {
  const anchoredSection = navItems.some((item) => !item.scrollToTop && item.href === hash);
  return (
    <>
      <Header sectionDivider={anchoredSection} />
      <div className="site-page-content" dir="ltr">
        <main>
          <HomeBanner />
          <IntroSection />
          <SummarySection />
          <AboutSection />
          <ExperienceSection />
          <ContactSection />
          <GamesSection />
        </main>
        <Footer />
      </div>
    </>
  );
}
