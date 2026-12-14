import { privacyPolicyRoute } from '../../app/routes.js';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { VisitCounter } from './VisitCounter.jsx';
import { withoutFinalStop } from './formatNotice.js';
import './Footer.css';

const environmentLinks = [
  {
    key: 'production',
    href: 'https://antondorovs.com/',
  },
  {
    key: 'development',
    href: 'https://dev.antondorovs.com',
  },
];

export function Footer() {
  const { copy } = useLanguage();

  return (
    <footer className="site-footer">
      <p className="site-footer__notice">
        <span dir="auto">{withoutFinalStop(copy.footer.notice.site)}</span>
        <span className="site-footer__resources" dir="auto">
          {copy.footer.notice.privacyPrefix.trim()}{' '}
          <a href={privacyPolicyRoute.route}>{withoutFinalStop(copy.footer.notice.privacyLink)}</a>
          <span aria-hidden="true"> · </span>
          <a href="/language-credits.html">{copy.interface.sources}</a>
        </span>
      </p>

      <VisitCounter />

      <div className="site-footer__environments">
        <p className="site-footer__env-title">{copy.footer.environmentsTitle}</p>
        <nav className="site-footer__env-links" aria-label={copy.footer.environmentsTitle}>
          {environmentLinks.map((link) => (
            <a key={link.key} href={link.href} target="_blank" rel="noopener noreferrer">
              {copy.footer.environments[link.key]}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
