import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';

const origin = new URL(process.env.ADVS_TEST_ORIGIN ?? 'https://localhost:5443').origin;
assert.match(origin, /^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, 'Use an isolated loopback HTTPS fixture');
const password = 'QA-long-password.42!'.repeat(12);
const newPassword = '#';
const suffix = randomBytes(4).toString('hex');

function client() {
  let cookie = '';
  let csrf = '';
  return async function request(action, body, status = 200, overrides = {}) {
    const headers = { Cookie: cookie, 'X-Account-CSRF': csrf };
    if (body !== undefined) Object.assign(headers, {
      Origin: origin, 'X-Account-Request': '1', 'Content-Type': 'application/json',
    });
    Object.assign(headers, overrides);
    const response = await fetch(`${origin}/api/account.php?action=${action}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json();
    assert.equal(response.status, status, `${action}: ${data.error ?? 'unexpected status'}`);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      assert.match(setCookie, /^__Host-advs-account-dev=/);
      assert.match(setCookie, /; path=\/; secure; HttpOnly; SameSite=Lax/i);
      cookie = setCookie.split(';')[0];
    }
    if (data.csrf) csrf = data.csrf;
    return data;
  };
}

const register = (nickname, fields = {}) => ({ nickname, password, confirmation: password, ...fields });
const nonce = () => randomBytes(32).toString('hex');
const start = async (request, game = 'dino', category = 'standard') => {
  const round = nonce();
  assert.equal((await request('roundStart', { game, category, round })).round, round);
  return round;
};

test('account API and real MySQL enforce identity, category, ordering and idempotent records', async t => {
  const first = client();
  const second = client();
  const publicClient = client();
  const name = `7First-${suffix}`;
  const rivalPassword = 'x';
  const email = `${suffix}+qa@example.test`;
  const phone = `+120255501${String(parseInt(suffix, 16) % 100).padStart(2, '0')}`;
  const rival = phone.slice(1);
  assert.deepEqual(await publicClient('me'), { user: null, minimumPasswordLength: 1 });
  assert.equal((await publicClient('register', register(name), 403, { Origin: 'https://example.test' })).error, 'invalidOrigin');
  const { user, csrf: firstCsrf } = await first('register', register(name, {
    name: 'QA sample 42', country: 'ME', email: email.toUpperCase(), phone: phone.slice(1),
  }));
  assert.equal(user.email, email);
  assert.equal(user.phone, phone);
  assert.equal(user.name, 'QA sample 42');
  assert.equal(user.country, 'ME');
  assert.equal(user.createdAt, user.lastLoginAt);
  assert.ok(!Object.hasOwn(user, 'password_hash') && !Object.hasOwn(user, 'id'));
  const { user: minimal } = await second('register', register(rival, { password: rivalPassword, confirmation: rivalPassword }));
  assert.deepEqual([minimal.name, minimal.email, minimal.phone], [null, null, null]);

  assert.equal((await client()('register', register(name.toUpperCase()), 409)).error, 'nicknameTaken');
  assert.equal((await client()('register', register(`Mail-${suffix}`, { email }), 409)).error, 'emailTaken');
  assert.equal((await client()('register', register(`Phone-${suffix}`, { phone }), 409)).error, 'phoneTaken');
  const concurrent = register(`Race-${suffix}`);
  const raceResults = await Promise.allSettled([
    client()('register', concurrent),
    client()('register', concurrent),
  ]);
  assert.equal(raceResults.filter((result) => result.status === 'fulfilled').length, 1);
  assert.match(raceResults.find((result) => result.status === 'rejected').reason.message, /nicknameTaken/);
  assert.equal((await client()('register', register(`Empty-${suffix}`, { password: '', confirmation: '' }), 422)).error, 'invalidPassword');
  assert.equal((await client()('register', register(`Limited-${suffix}`), 429)).error, 'rateLimited');

  const loginClients = [client(), client(), client()];
  for (const [index, identifier] of [name.toLowerCase(), email.toUpperCase(), phone].entries()) {
    assert.equal((await loginClients[index]('login', { identifier, password })).user.nickname, name);
  }
  assert.equal((await client()('login', { identifier: rival, password: rivalPassword })).user.nickname, rival);
  assert.equal((await client()('login', { identifier: `Noacct-${suffix}`, password }, 401)).error, 'accountNotFound');
  assert.equal((await client()('login', { identifier: name, password: 'wrong' }, 401)).error, 'invalidLogin');
  assert.equal((await client()('login', { identifier: 'invalid@address', password }, 422)).error, 'invalidIdentifier');
  assert.equal(user.dailyWordGoal, 30);
  assert.equal(user.autoplayWords, true);
  assert.equal((await first('languageGoal', { dailyWordGoal: 100, autoplayWords: false })).user.dailyWordGoal, 100);
  const prefs = (await loginClients[0]('me')).user;
  assert.deepEqual([prefs.dailyWordGoal, prefs.autoplayWords], [100, false]);
  assert.equal((await first('languageGoal', { dailyWordGoal: 50 })).user.autoplayWords, false);
  assert.equal((await first('languageGoal', { dailyWordGoal: 30 })).user.dailyWordGoal, 30);
  assert.equal((await first('languageGoal', { autoplayWords: true })).user.dailyWordGoal, 30);
  assert.equal((await second('me')).user.dailyWordGoal, 30);
  await t.test('a word rollover notice is acknowledged once across devices', async () => {
    const read = request => request('trainerSession', { language: 'sr', section: 'words', revision: -1 });
    const state = {
      day: '2026-12-19', kind: 'daily', goal: 30, ids: ['word'], touched: [], turn: 0,
      pending: [{ id: 'word', direction: 'ru-en', needed: 1 }, { id: 'word', direction: 'en-ru', needed: 1 }],
      draft: '', revealed: false, wrong: [], choices: null, notice: { done: 19, total: 50 },
    };
    const write = (request, revision, state, code = 200) => request('trainerSession', {
      language: 'sr', section: 'words', revision, state, mutation: crypto.randomUUID(),
    }, code);
    assert.equal((await write(first, 0, state)).accepted, true);
    const phone = await read(loginClients[0]);
    assert.equal(phone.goal, 30);
    assert.deepEqual(phone.state.notice, state.notice);
    delete phone.state.notice;
    await write(loginClients[0], phone.revision, phone.state);
    assert.equal((await read(first)).state.notice, undefined);
    assert.equal((await write(first, 1, state)).accepted, false);
    assert.equal((await read(second)).state, null);
    const active = { ...phone.state, dayEndsAt: Date.now() + 3600000, lastActivityAt: Date.now() };
    await write(first, 2, { ...active, dayEndsAt: 'invalid' }, 422);
    await write(first, 2, { ...active, notice: { done: -1, total: 30 } }, 422);
    await write(first, 2, active);
    assert.deepEqual((await read(loginClients[0])).state, active);
  });
  for (const invalid of [15, 40, '10', null]) await first('languageGoal', { dailyWordGoal: invalid }, 422);
  for (const invalid of [0, 'false', null]) await first('languageGoal', { autoplayWords: invalid }, 422);
  await first('languageGoal', {}, 422);
  await second('languageGoal', { dailyWordGoal: 10 }, 403, { 'X-Account-CSRF': firstCsrf });
  await publicClient('languageGoal', { dailyWordGoal: 50 }, 401);
  assert.equal((await first('me')).user.dailyWordGoal, 30);
  // The registration checks above intentionally exhaust the fixture's registration limit.
  await t.test('language preferences save goals and voices independently by course and account',
    () => checkLanguagePreferences(concurrent.nickname, second));
  const languageProgress = (request, attempts = [], language = 'en', full = true) =>
    request('languageProgress', { language, attempts, full });
  const at = Date.now();
  const day = new Date(at).toISOString().slice(0, 10);
  const [difficult, passed] = ['Again', 'Easy'].map((level, index) => ({
    key: nonce(), id: 'work', day, level, at: at + index, mastered: index === 1,
  }));
  const stats = await languageProgress(first, [difficult, passed, difficult], 'en', false);
  assert.deepEqual(stats.history.work, {
    counts: [1, 0, 0, 1], againDay: day, hardDay: null, firstDone: day, lastDone: day,
    last: { day, level: 'Easy', at: at + 1 },
  });
  assert.deepEqual(await languageProgress(loginClients[0]), stats);
  assert.deepEqual(await languageProgress(second), { history: {} });
  assert.deepEqual(await languageProgress(first, [], 'fr'), { history: {} });
  const rollback = { ...difficult, key: nonce(), id: 'rollback' };
  await first('languageProgress', { language: 'en', attempts: [rollback, { ...difficult, day: '2026-02-31' }], full: false }, 422);
  assert.deepEqual(await languageProgress(first), stats);
  assert.equal((await publicClient('languageProgress', { language: 'en', full: true, attempts: [] }, 401)).error, 'signedOut');
  assert.equal((await publicClient('records', undefined, 401)).error, 'signedOut');
  assert.equal((await second('records', undefined, 403, { 'X-Account-CSRF': firstCsrf })).error, 'sessionChanged');
  assert.equal((await second('profile', { field: 'name', value: 'unauthorized' }, 403, { 'X-Account-CSRF': firstCsrf })).error, 'sessionChanged');
  assert.equal((await second('profile', { field: 'nickname', value: name.toLowerCase() }, 409)).error, 'nicknameTaken');
  assert.equal((await second('profile', { field: 'email', value: email.toUpperCase() }, 409)).error, 'emailTaken');
  assert.equal((await second('profile', { field: 'phone', value: phone }, 409)).error, 'phoneTaken');
  for (const number of ['+999123456789', '+7 912 345', '+1 000 000 0000']) {
    assert.equal((await second('profile', { field: 'phone', value: number }, 422)).error, 'invalidPhone');
  }
  assert.equal((await second('profile', { field: 'phone', value: '00 382 67 123 456' })).user.phone, '+38267123456');
  assert.equal((await second('profile', { field: 'phone', value: '' })).user.phone, null);
  assert.equal((await second('profile', { field: 'email', value: 'new@example.test' })).user.email, 'new@example.test');
  assert.equal((await second('me')).user.name, null);
  assert.equal((await first('profile', { field: 'name', value: '', user_id: 2 })).user.name, null);
  assert.equal((await first('profile', { changes: { country: 'ZZ' } }, 422)).error, 'invalidCountry');

  const round = await start(first);
  await first('roundStart', { game: 'dino', category: 'standard', round });
  assert.equal((await second('roundFinish', { round, score: 5, user_id: 1 }, 409)).error, 'roundExpired');
  const { record: original } = await first('roundFinish', { round, score: 5 });
  assert.equal(original.score, 5);
  assert.deepEqual((await first('roundFinish', { round, score: 5 })).record, original);
  assert.equal((await first('roundFinish', { round, score: 6 }, 409)).error, 'roundSubmitted');
  const competing = await start(second);
  await second('roundFinish', { round: competing, score: 5 });
  const tied = await start(first);
  assert.deepEqual((await first('roundFinish', { round: tied, score: 5 })).record, original);
  const lower = await start(first);
  assert.deepEqual((await first('roundFinish', { round: lower, score: 2 })).record, original);

  const oldTanks = await start(first, 'tanks', 'solo');
  const { record: tanksRecord } = await first('roundFinish', { round: oldTanks, score: 17000 });
  assert.equal(tanksRecord.score, 170);
  const newTanks = await start(first, 'tanks', 'solo-v2');
  assert.deepEqual((await first('roundFinish', { round: newTanks, score: 73 })).record, tanksRecord);
  assert.deepEqual((await first('roundFinish', { round: oldTanks, score: 17000 })).record, tanksRecord);
  assert.deepEqual((await first('records')).records.tanks.solo, tanksRecord);
  const race = await start(first, 'night-circuit', 'standard');
  assert.equal((await second('roundProgress', { round: race, score: 2 }, 409)).error, 'roundExpired');
  assert.equal((await first('roundProgress', { round: race, score: 2 })).record.score, 2);
  assert.equal((await first('records')).records['night-circuit'].standard.score, 2);
  assert.equal((await first('roundFinish', { round: race, score: 6 })).record.score, 6);
  assert.equal((await first('roundProgress', { round: race, score: 8 })).record.score, 6);
  assert.equal((await first('roundFinish', { round: race, score: 8 }, 409)).error, 'roundSubmitted');
  assert.equal((await first('roundProgress', { round, score: 5 }, 422)).error, 'invalidRequest');
  assert.equal((await first('records')).records['night-circuit'].standard.score, 6);
  const raceRanks = (await publicClient('leaderboards')).leaderboards;
  assert.equal(raceRanks['night-circuit'].standard[0].score, 6);
  assert.equal(raceRanks.tanks.solo[0].score, 170);

  const tennis = await start(first, 'ember-court', 'standard');
  assert.equal((await first('roundProgress', { round: tennis, score: 2 })).record.score, 2);
  assert.equal((await first('roundFinish', { round: tennis, score: 4 })).record.score, 4);
  assert.equal((await first('records')).records['ember-court'].standard.score, 4);
  const returns = await start(first, 'ember-court', 'returns');
  assert.equal((await first('roundProgress', { round: returns, score: 3 })).record.score, 3);
  assert.equal((await first('roundFinish', { round: returns, score: 6 })).record.score, 6);
  const tennisRecords = (await first('records')).records['ember-court'];
  assert.equal(tennisRecords.returns.score, 6);
  assert.equal(tennisRecords.standard.score, 4);
  const tennisRanks = (await publicClient('leaderboards')).leaderboards['ember-court'];
  assert.equal(tennisRanks.returns[0].score, 6);
  assert.equal(tennisRanks.standard[0].score, 4);

  const yard = await start(first, 'signal-yard', 'standard');
  assert.equal((await first('roundProgress', { round: yard, score: 10 })).record.score, 10);
  assert.equal((await first('roundFinish', { round: yard, score: 22 })).record.score, 22);
  assert.equal((await first('records')).records['signal-yard'].standard.score, 22);
  assert.equal((await publicClient('leaderboards')).leaderboards['signal-yard'].standard[0].score, 22);

  const relay = await start(first, 'lantern-relay', 'standard');
  assert.equal((await first('roundFinish', { round: relay, score: 22 })).record.score, 22);
  assert.equal((await first('records')).records['lantern-relay'].standard.score, 22);
  assert.equal((await publicClient('leaderboards')).leaderboards['lantern-relay'].standard[0].score, 22);

  const zero = await start(first, 'game-of-life', '42x42');
  assert.equal((await first('roundFinish', { round: zero, score: -1 }, 422)).error, 'invalidScore');
  await first('roundFinish', { round: zero, score: 0 });
  const smallLife = await start(first, 'game-of-life', '20x20');
  await first('roundFinish', { round: smallLife, score: 8 });
  const rivalLife = await start(second, 'game-of-life', '42x42');
  await second('roundFinish', { round: rivalLife, score: 9 });
  const { records: lifeRecords } = await first('records');
  assert.equal(lifeRecords['game-of-life']['20x20'].score, 8);
  assert.equal(lifeRecords['game-of-life']['42x42'].score, 0);
  assert.equal((await first('roundStart', { game: 'game-of-life', category: '40x40', round: nonce() }, 422)).error, 'invalidCategory');
  assert.equal((await first('roundStart', { game: 'game-of-life', category: '31x31', round: nonce() }, 422)).error, 'invalidCategory');
  assert.equal((await first('roundStart', { game: 'snake', category: 'slow', round: nonce() }, 422)).error, 'invalidCategory');
  const rename = `Renamed-${suffix}`;
  const { user: renamed } = await first('profile', {
    changes: { nickname: rename, country: 'DE' },
  });
  assert.equal(renamed.country, 'DE');
  const { leaderboards } = await publicClient('leaderboards');
  assert.deepEqual(leaderboards.dino.standard, [{ nickname: rename, country: 'DE', score: 5 }, { nickname: rival, country: null, score: 5 }]);
  const lifeLeaderboards = leaderboards['game-of-life'];
  const smallLeader = { nickname: rename, country: 'DE', score: 8 };
  const largeLeader = { nickname: rival, country: null, score: 9 };
  assert.deepEqual(lifeLeaderboards['42x42'], [largeLeader, { ...smallLeader, score: 0 }]);
  assert.deepEqual(lifeLeaderboards['20x20'], [smallLeader]);
  assert.deepEqual(lifeLeaderboards.overall, [largeLeader, smallLeader]);
  assert.deepEqual((await loginClients[0]('records')).records.dino.standard, original);
  assert.notEqual((await first('me')).user.lastLoginAt, user.lastLoginAt);

  const lowerParallel = await start(first);
  const higherParallel = await start(loginClients[0]);
  await Promise.all([
    first('roundFinish', { round: lowerParallel, score: 10 }),
    loginClients[0]('roundFinish', { round: higherParallel, score: 25 }),
  ]);
  assert.equal((await first('records')).records.dino.standard.score, 25);

  const previousRound = await start(first, 'tanks', 'solo');
  await first('logout', {});
  await first('login', { identifier: rival, password: rivalPassword });
  assert.equal((await first('roundFinish', { round: previousRound, score: 8 }, 403,
    { 'X-Account-CSRF': firstCsrf })).error, 'sessionChanged');
  assert.equal((await first('roundFinish', { round: previousRound, score: 8 }, 409)).error, 'roundExpired');
  assert.equal((await first('records')).records.tanks, undefined);
  assert.deepEqual((await loginClients[0]('records')).records.tanks.solo, tanksRecord);

  assert.equal((await loginClients[0]('password', { password, confirmation: password }, 422)).error, 'passwordReused');
  await loginClients[0]('password', { password: newPassword, confirmation: newPassword });
  assert.equal((await loginClients[1]('records', undefined, 401)).error, 'signedOut');
  assert.equal((await client()('login', { identifier: email, password }, 401)).error, 'invalidLogin');
  assert.equal((await client()('login', { identifier: email, password: newPassword })).user.nickname, rename);
  assert.equal((await loginClients[0]('deleteAccount', { currentPassword: newPassword }, 422)).error, 'invalidRequest');
  assert.equal((await loginClients[0]('deleteAccount', { currentPassword: password, confirm: true }, 422)).error, 'invalidCurrentPassword');
  assert.equal((await loginClients[0]('deleteAccount', { currentPassword: newPassword, confirm: true })).user, null);
  assert.equal((await loginClients[0]('me')).user, null);
  assert.equal((await client()('login', { identifier: email, password: newPassword }, 401)).error, 'accountNotFound');
  assert.deepEqual((await publicClient('leaderboards')).leaderboards.dino.standard,
    [{ nickname: rival, country: null, score: 5 }]);
});

async function checkLanguagePreferences(nickname, second) {
  const first = client();
  const { user } = await first('login', { identifier: nickname, password });
  assert.deepEqual(user.languageSettings, {});
  await first('languageGoal', { dailyWordGoal: 50, autoplayWords: false });
  const { user: saved } = await first('languageGoal', { languageSettings: [
    { language: 'en', dailyWordGoal: 10, voiceMode: 'female' },
    { language: 'sr', dailyWordGoal: 30, voiceMode: 'combo' },
    { language: 'zh', voiceMode: 'male' },
  ] });
  assert.equal(saved.dailyWordGoal, 50);
  assert.equal(saved.autoplayWords, false);
  assert.deepEqual(saved.languageSettings, {
    en: { dailyWordGoal: 10, voiceMode: 'female' },
    sr: { dailyWordGoal: 30, voiceMode: 'combo' },
    zh: { voiceMode: 'male' },
  });
  await first('languageGoal', { languageSettings: [{ language: 'sr', voiceMode: 'female' }] });
  const { user: muted } = await first('languageGoal', { languageSettings: [
    { language: 'en', autoplay: true },
    { language: 'sr', autoplay: false },
  ] });
  assert.deepEqual(muted.languageSettings.sr, { dailyWordGoal: 30, voiceMode: 'female', autoplay: false });
  await first('languageGoal', { languageSettings: [{ language: 'sr', dailyWordGoal: 20 }] });
  for (const languageSettings of [
    [{ language: 'en', autoplay: null }],
    [{ language: 'fr', autoplay: 'false' }],
    [{ language: 'sr', autoplay: 0 }],
    [{ language: 'ja', voiceMode: 'male' }],
    [{ language: 'en', dailyWordGoal: 40 }],
    [{ language: 'en', voiceMode: 'invalid' }],
    [{ language: 'en', voiceMode: 'male' }, { language: 'en', dailyWordGoal: 20 }],
  ]) await first('languageGoal', { languageSettings }, 422);
  const { user: persisted } = await client()('login', { identifier: nickname, password });
  assert.deepEqual(persisted.languageSettings, {
    ...saved.languageSettings,
    en: { ...saved.languageSettings.en, autoplay: true },
    sr: { dailyWordGoal: 20, voiceMode: 'female', autoplay: false },
  });
  assert.deepEqual((await second('me')).user.languageSettings, {});
}
