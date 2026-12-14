export const englishRoute = '#/english';
export const languageCourses = [
  { id: 'en', slug: 'english', lang: 'en', route: englishRoute },
  { id: 'fr', slug: 'french', lang: 'fr', speechLang: 'fr-FR', route: '#/french' },
  { id: 'sr', slug: 'serbian', lang: 'sr-Latn', speechLang: 'sr-RS', route: '#/serbian' },
  { id: 'es', slug: 'spanish', lang: 'es', speechLang: 'es-ES', route: '#/spanish' },
  { id: 'de', slug: 'german', lang: 'de', speechLang: 'de-DE', route: '#/german' },
  { id: 'zh', slug: 'chinese', lang: 'zh-Hans', speechLang: 'zh-CN', route: '#/chinese' },
];

export const navItems = [
  { key: 'home', href: '#up', scrollToTop: true },
  { key: 'about', href: '#about' },
  { key: 'experience', href: '#experience' },
  { key: 'contacts', href: '#contacts' },
  { key: 'languages', href: '#languages' },
  { key: 'games', href: '#games' },
  { key: 'signIn', href: '#up', scrollToTop: true },
];

export const privacyPolicyRoute = {
  key: 'privacy-policy',
  route: '#/privacy-policy',
};

export const privacyAnalyticsSectionId = 'visit-counts-cookies-and-analytics';
export const privacyAnalyticsRoute = `${privacyPolicyRoute.route}#${privacyAnalyticsSectionId}`;

export const gameRoutes = [
  ['dino', 'Dino'],
  ['snake', 'Snake Unlimited'],
  ['flappy-bird', 'Flappy Bird'],
  ['game-of-life', 'Game of Life'],
  ['tanks', 'Battle City'],
  ['night-circuit', 'Night Circuit'],
  ['ember-court', 'Ember Court'],
  ['prism-foundry', 'Kaktetris'],
  ['signal-yard', 'Signal Yard'],
].map(([key, title]) => ({ key, title, route: `#/games/${key}` }));

export function getGameTitle(game, copy) {
  if (game.key === 'snake') return game.title;
  if (game.key === 'prism-foundry') return copy.interface?.game?.prismName ?? game.title;
  return copy.games.titles[game.key] ?? game.title;
}

export function getGameByRoute(hash) {
  return gameRoutes.find((game) => game.route === hash);
}

export function isPrivacyPolicyRoute(hash) {
  return hash === privacyPolicyRoute.route || hash === privacyAnalyticsRoute;
}
