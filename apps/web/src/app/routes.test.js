import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { gameRoutes, getCourseByRoute, getGameByRoute, getPagePath, languageCourses } from './routes.js';

test('all games have clean paths and their old bookmarks resolve to the same games', () => {
  const renamed = { 'ember-court': 'tennis', 'prism-foundry': 'tetris' };
  for (const game of gameRoutes) {
    const route = `/games/${renamed[game.key] ?? game.key}`;
    assert.equal(game.route, route);
    assert.equal(getGameByRoute(getPagePath(route, '')), game);
    assert.equal(getGameByRoute(getPagePath(route, '#up')), game);
    assert.equal(getGameByRoute(getPagePath('/', `#/games/${game.key}`)), game);
    assert.equal(getGameByRoute(getPagePath('/', `#${route}`)), game);
  }
});

test('courses resolve by clean path and by their old bookmarks', () => {
  for (const course of languageCourses) {
    assert.equal(course.route, `/${course.slug}`);
    assert.equal(getCourseByRoute(getPagePath(course.route, '')), course);
    assert.equal(getCourseByRoute(getPagePath('/', `#${course.route}`)), course);
    assert.equal(getCourseByRoute(getPagePath('/', `#${course.route}/`)), course);
  }
});

test('home anchors and unknown addresses do not resolve as games or courses', () => {
  assert.equal(getGameByRoute(getPagePath('/', '#games')), undefined);
  assert.equal(getCourseByRoute(getPagePath('/', '#languages')), undefined);
  assert.equal(getCourseByRoute(getPagePath('/', '#english')), undefined);
  assert.equal(getGameByRoute(getPagePath('/games/unknown', '')), undefined);
});

test('the server serves direct visits to every registered game and course', async () => {
  const rules = await readFile(new URL('../../public/.htaccess', import.meta.url), 'utf8');
  const fallback = rules.match(/^RewriteRule (\S+) index\.html \[L\]/m);
  assert.ok(fallback);
  const pattern = new RegExp(fallback[1]);
  for (const { route } of [...gameRoutes, ...languageCourses]) {
    assert.match(route.slice(1), pattern);
  }
  for (const path of ['games/unknown', 'api/account.php']) assert.doesNotMatch(path, pattern);
});
