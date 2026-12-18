export const themeScenes = {
  underwater: { symbol: '🐠', scheme: 'dark' },
  winter: { symbol: '❄️', scheme: 'light' },
  spring: { symbol: '🌸', scheme: 'light' },
  summer: { symbol: '🌻', scheme: 'light' },
  autumn: { symbol: '🍁', scheme: 'light' },
  christmas: { symbol: '🎄', scheme: 'dark' },
  halloween: { symbol: '🎃', scheme: 'dark' },
  mountain: { symbol: '🏔️', scheme: 'light' },
  caribbean: { symbol: '⚓', scheme: 'dark' },
  yachting: { symbol: '⛵', scheme: 'light' },
  cycling: { symbol: '🚲', scheme: 'light' },
  motorcycling: { symbol: '🏍️', scheme: 'dark' },
  aviation: { symbol: '✈️', scheme: 'light' },
  matrix: { scheme: 'dark' },
};

export const themeModes = ['auto', 'dark', 'light', ...Object.keys(themeScenes)];
