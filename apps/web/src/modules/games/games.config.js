import { gameRoutes } from '../../app/routes.js';

import dinoImage from '../../assets/games/previews/dino.webp';
import flappyBirdImage from '../../assets/games/previews/flappy-bird.webp';
import gameOfLifeImage from '../../assets/games/previews/game-of-life.webp';
import snakeUnlimitedImage from '../../assets/games/previews/snake-unlimited.webp';
import tanksImage from '../../assets/games/previews/tanks.png';
import nightCircuitImage from '../../assets/games/previews/night-circuit.png';
import emberCourtImage from '../../assets/games/previews/ember-court.webp';
import prismFoundryImage from '../../assets/games/previews/prism-foundry.png';
import signalYardImage from '../../assets/games/previews/signal-yard.png';

const gameImages = {
  dino: dinoImage,
  snake: snakeUnlimitedImage,
  'flappy-bird': flappyBirdImage,
  'game-of-life': gameOfLifeImage,
  tanks: tanksImage,
  'night-circuit': nightCircuitImage,
  'ember-court': emberCourtImage,
  'prism-foundry': prismFoundryImage,
  'signal-yard': signalYardImage,
};

export const games = gameRoutes.map((game) => ({
  ...game,
  image: gameImages[game.key],
}));
