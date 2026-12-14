import { Header } from '../../modules/header/Header.jsx';
import { lazy, Suspense } from 'react';
import { getGameTitle } from '../../app/routes.js';
import { LoadingIndicator, LoadErrorBoundary } from '../../shared/ui/DeferredContent.jsx';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { GameSession } from '../../games/shared/GameSession.jsx';
import './GamePage.css';

const gameComponents = {
  dino: lazy(() => import('../../games/dino/DinoGame.jsx').then((m) => ({ default: m.DinoGame }))),
  snake: lazy(() => import('../../games/snake/SnakeGame.jsx').then((m) => ({ default: m.SnakeGame }))),
  'flappy-bird': lazy(() => import('../../games/flappy-bird/FlappyBirdGame.jsx').then((m) => ({ default: m.FlappyBirdGame }))),
  'game-of-life': lazy(() => import('../../games/game-of-life/GameOfLife.jsx').then((m) => ({ default: m.GameOfLife }))),
  tanks: lazy(() => import('../../games/tanks/TanksGame.jsx').then((m) => ({ default: m.TanksGame }))),
  'night-circuit': lazy(() => import('../../games/night-circuit/NightCircuit.jsx').then((m) => ({ default: m.NightCircuit }))),
  'ember-court': lazy(() => import('../../games/ember-court/EmberCourt.jsx').then((m) => ({ default: m.EmberCourt }))),
  'prism-foundry': lazy(() => import('../../games/prism-foundry/PrismFoundry.jsx').then((m) => ({ default: m.PrismFoundry }))),
  'signal-yard': lazy(() => import('../../games/signal-yard/SignalYard.jsx').then((m) => ({ default: m.SignalYard }))),
};

export function GamePage({ game }) {
  const GameComponent = gameComponents[game.key];
  const copy = useSiteCopy();
  const title = getGameTitle(game, copy);
  const playable = ['snake', 'dino', 'flappy-bird', 'game-of-life', 'tanks', 'night-circuit', 'ember-court', 'prism-foundry', 'signal-yard'].includes(game.key);
  const content = (
    <LoadErrorBoundary feedback={copy.interface.feedback} key={game.key}>
      <Suspense fallback={<LoadingIndicator label={copy.interface.feedback.loading} />}>
        <GameComponent />
      </Suspense>
    </LoadErrorBoundary>
  );

  return (
    <>
      <Header centerLinkKey="games" variant="simple" />
      <main className={`game-page${playable ? ' game-page--playable' : ''}`} dir="ltr">
        {!playable && <h1>{title}</h1>}
        {playable ? (
          <GameSession key={game.key} gameKey={game.key} title={title}>
            {content}
          </GameSession>
        ) : content}
      </main>
    </>
  );
}
