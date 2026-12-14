import assert from 'node:assert/strict';
import test from 'node:test';
import { gameRoutes, getGameByRoute } from './routes.js';

test('Tennis and Tetris use short paths and keep their original hash links', () => {
  for (const [key, slug] of [['ember-court', 'tennis'], ['prism-foundry', 'tetris']]) {
    const game = gameRoutes.find((entry) => entry.key === key);
    const url = `/games/${slug}`;
    assert.equal(game.route, url);
    assert.equal(getGameByRoute(url, ''), game);
    assert.equal(getGameByRoute(url, '#up'), game);
    assert.equal(getGameByRoute('/', `#/games/${key}`), game);
    assert.equal(getGameByRoute('/', `#${url}`), game);
  }
});

test('the other games still use hash routes and home anchors are not games', () => {
  assert.equal(getGameByRoute('/', '#/games/dino')?.key, 'dino');
  assert.equal(getGameByRoute('/', '#games'), undefined);
  assert.equal(getGameByRoute('/games/unknown', ''), undefined);
});
