import { languageCourses } from '../../app/routes.js';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import english from '../../assets/site/english-practice.webp';
import french from '../../assets/site/french-practice.webp';
import serbian from '../../assets/site/serbian-practice.webp';
import spanish from '../../assets/site/spanish-practice.webp';
import german from '../../assets/site/german-practice.webp';
import chinese from '../../assets/site/chinese-practice.webp';

const covers = { english, french, serbian, spanish, german, chinese };

export default function LanguageTrainers() {
  const { trainer } = useSiteCopy().interface;
  return (
    <>
      <span className="content-section__divider" aria-hidden="true" />
      <h2 dir="auto">{trainer.title}</h2>
      <p dir="auto" className="trainer-section__audience">{trainer.audience}</p>
      <p dir="auto">{trainer.description}</p>
      <div className="games-section__list trainer-section__grid">
        {languageCourses.map(course => (
          <a key={course.id} href={course.route} className="games-section__card games-section__link trainer-section__card">
            <span className="games-section__media">
              <img className="games-section__image" src={covers[course.slug]} width="960" height="540" loading="lazy" alt="" />
            </span>
            <span className="games-section__title" dir="auto">{trainer.names[course.id]}</span>
          </a>
        ))}
      </div>
    </>
  );
}
