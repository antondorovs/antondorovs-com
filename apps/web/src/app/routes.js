export const englishRoute = '#/english';
export const languageCourses = [
  { id: 'en', slug: 'english', lang: 'en', route: englishRoute },
  { id: 'fr', slug: 'french', lang: 'fr', speechLang: 'fr-FR', route: '#/french' },
  { id: 'sr', slug: 'serbian', lang: 'sr-Latn', speechLang: 'sr-RS', route: '#/serbian' },
  { id: 'es', slug: 'spanish', lang: 'es', speechLang: 'es-ES', route: '#/spanish' },
  { id: 'de', slug: 'german', lang: 'de', speechLang: 'de-DE', route: '#/german' },
  { id: 'zh', slug: 'chinese', lang: 'zh-Hans', speechLang: 'zh-CN', route: '#/chinese' },
];

export const navItems = ['home', 'about', 'experience', 'contacts', 'languages', 'games', 'signIn'].map((key) => {
  const scrollToTop = key === 'home' || key === 'signIn';
  return { key, href: `#${scrollToTop ? 'up' : key}`, scrollToTop };
});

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
  ['ember-court', 'Tennis', 'tennis'],
  ['prism-foundry', 'Tetris', 'tetris'],
  ['signal-yard', 'Signal Yard'],
].map(([key, title, slug]) => ({ key, title, route: slug ? `/games/${slug}` : `#/games/${key}` }));

export function getGameTitle(game, copy) {
  if (game.key === 'snake') return game.title;
  return copy.games.titles[game.key] ?? game.title;
}

export function getGameByRoute(pathname, hash) {
  const path = pathname === '/' ? hash.slice(1) : pathname;
  return gameRoutes.find(({ key, route }) => route === path || `/games/${key}` === path);
}

export function isPrivacyPolicyRoute(hash) {
  return hash === privacyPolicyRoute.route || hash === privacyAnalyticsRoute;
}
