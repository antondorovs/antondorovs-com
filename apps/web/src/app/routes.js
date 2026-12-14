export const englishRoute = '#/english';

export const navItems = [
  { key: 'home', href: '#up', scrollToTop: true },
  { key: 'about', href: '#about' },
  { key: 'experience', href: '#experience' },
  { key: 'contacts', href: '#contacts' },
  { key: 'games', href: '#games' },
  { key: 'english', href: englishRoute },
  { key: 'signIn', href: '#up', scrollToTop: true },
];

export const privacyPolicyRoute = {
  key: 'privacy-policy',
  route: '#/privacy-policy',
};

export const privacyAnalyticsSectionId = 'visit-counts-cookies-and-analytics';
export const privacyAnalyticsRoute = `${privacyPolicyRoute.route}#${privacyAnalyticsSectionId}`;

export const gameRoutes = [
  {
    key: 'dino',
    title: 'Dino',
    route: '#/games/dino',
  },
  {
    key: 'snake',
    title: 'Snake Unlimited',
    route: '#/games/snake',
  },
  {
    key: 'flappy-bird',
    title: 'Flappy Bird',
    route: '#/games/flappy-bird',
  },
  {
    key: 'game-of-life',
    title: 'Game of Life',
    route: '#/games/game-of-life',
  },
  {
    key: 'tanks',
    title: 'Battle City',
    route: '#/games/tanks',
  },
  {
    key: 'night-circuit',
    title: 'Night Circuit',
    route: '#/games/night-circuit',
  },
  {
    key: 'ember-court',
    title: 'Ember Court',
    route: '#/games/ember-court',
  },
  { key: 'prism-foundry', title: 'Prism Foundry', route: '#/games/prism-foundry' },
  { key: 'signal-yard', title: 'Signal Yard', route: '#/games/signal-yard' },
];

export function getGameTitle(game, copy) {
  if (game.key === 'snake') return game.title;
  return copy.games.titles[game.key] ?? game.title;
}

export function getGameByRoute(hash) {
  return gameRoutes.find((game) => game.route === hash);
}

export function isPrivacyPolicyRoute(hash) {
  return hash === privacyPolicyRoute.route || hash === privacyAnalyticsRoute;
}
