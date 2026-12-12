import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { SocialLinks } from '../intro/SocialLinks.jsx';
import { contactEmail } from './contactDetails.js';
import './ContactSection.css';

export function ContactSection() {
  const copy = useSiteCopy();

  return (
    <section className="content-section contact-section" id="contacts" aria-labelledby="contacts-title">
      <span className="content-section__divider" aria-hidden="true" />
      <h2 id="contacts-title">{copy.footer.title}</h2>
      <p className="contact-section__message" dir="auto">{copy.footer.message}</p>
      <a className="contact-section__email" href={`mailto:${contactEmail}`}>
        {contactEmail}
      </a>
      <SocialLinks ariaLabel={copy.footer.socialAriaLabel} className="contact-section__social-links" />
    </section>
  );
}
