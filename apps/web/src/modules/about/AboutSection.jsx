import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import './AboutSection.css';

export function AboutSection() {
  const copy = useSiteCopy();

  return (
    <section className="content-section about-section" id="about">
      <span className="content-section__divider" aria-hidden="true" />
      <h2>{copy.about.title}</h2>
      <div className="about-section__copy">
        {copy.about.lines.map((line) => (
          <p key={line} dir="auto">{line}</p>
        ))}
      </div>
    </section>
  );
}
