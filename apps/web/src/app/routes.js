export const languageCourses = [
  ['en', 'english'],
  ['fr', 'french', 'fr-FR'],
  ['sr', 'serbian', 'sr-RS', 'sr-Latn'],
  ['es', 'spanish', 'es-ES'],
  ['de', 'german', 'de-DE'],
  ['zh', 'chinese', 'zh-CN', 'zh-Hans'],
].map(([id, slug, speechLang, lang = id]) => ({ id, slug, lang, speechLang, route: `/${slug}` }));

export const navItems = ['home', 'experience', 'about', 'contacts', 'languages', 'games', 'signIn'].map((key) => {
  const scrollToTop = key === 'home' || key === 'signIn';
  return { key, href: `#${scrollToTop ? 'up' : key}`, scrollToTop };
});

export const privacyPolicyRoute = {
  key: 'privacy-policy',
  route: '#/privacy-policy',
};

export const privacyAnalyticsSectionId = 'visit-counts-cookies-and-analytics';
export const privacyAnalyticsRoute = `${privacyPolicyRoute.route}#${privacyAnalyticsSectionId}`;
export const privacySourcesRoute = `${privacyPolicyRoute.route}#sources`;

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
  ['lantern-relay', 'Lantern Relay'],
].map(([key, title, slug = key]) => ({ key, title, route: `/games/${slug}` }));

export function getGameTitle(game, copy) {
  if (game.key === 'snake') return game.title;
  return copy.games.titles[game.key] ?? game.title;
}

export function getPagePath(pathname, hash) {
  return (pathname === '/' ? hash.slice(1) : pathname).replace(/\/$/, '');
}

export function getGameByRoute(path) {
  return gameRoutes.find(({ key, route }) => route === path || `/games/${key}` === path);
}

export function getCourseByRoute(path) {
  return languageCourses.find(({ route }) => route === path);
}

export function isPrivacyPolicyRoute(hash) {
  return hash === privacyPolicyRoute.route || hash === privacyAnalyticsRoute || hash === privacySourcesRoute;
}
