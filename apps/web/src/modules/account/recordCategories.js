export const lifeFieldSizes = [20, 31, 42];

export const recordCategories = {
  dino: ['standard'],
  snake: ['normal', 'slow', 'fast'],
  'flappy-bird': ['standard'],
  'game-of-life': lifeFieldSizes.map((size) => `${size}x${size}`),
  tanks: ['solo'],
};
