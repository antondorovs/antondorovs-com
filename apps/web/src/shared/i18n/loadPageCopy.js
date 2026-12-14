import { loadInterfaceCopy } from './loadInterfaceCopy.js';
import { loadSiteCopy } from './loadSiteCopy.js';
import { isLanguageId, DEFAULT_LANGUAGE } from './languages.js';

export async function loadPageCopy(requestedLanguage) {
  const id = isLanguageId(requestedLanguage) ? requestedLanguage : DEFAULT_LANGUAGE;
  const [site, labels] = await Promise.all([
    loadSiteCopy(id), loadInterfaceCopy(id),
  ]);
  const { portfolio } = labels;
  const { intro, experience, footer } = site.copy;
  return {
    language: site.language,
    copy: {
      ...site.copy,
      interface: labels,
      intro: { ...intro, follow: [portfolio.follow + ' ', ...intro.follow.slice(1)] },
      experience: {
        ...experience,
        work: experience.work.map((job, index) => ({ ...job, role: portfolio.roles[index] })),
        skillGroups: experience.skillGroups.map((group, index) =>
          index === 0 ? { ...group, items: portfolio.testing } : group),
        education: portfolio.education,
      },
      footer: { ...footer, environments: portfolio.environments },
    },
  };
}
