import { loadInterfaceCopy } from './loadInterfaceCopy.js';
import { loadSiteCopy } from './loadSiteCopy.js';
import { isLanguageId, DEFAULT_LANGUAGE } from './languages.js';

export async function loadPageCopy(requestedLanguage) {
  const id = isLanguageId(requestedLanguage) ? requestedLanguage : DEFAULT_LANGUAGE;
  const [site, labels] = await Promise.all([
    loadSiteCopy(id), loadInterfaceCopy(id),
  ]);
  const { portfolio } = labels;
  const { experience, footer } = site.copy;
  return {
    language: site.language,
    copy: {
      ...site.copy,
      header: {
        ...site.copy.header,
        theme: {
          ...site.copy.header.theme,
          modes: { ...site.copy.header.theme.modes, ...labels.themeScenes },
        },
      },
      interface: labels,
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
