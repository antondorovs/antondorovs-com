import assert from 'node:assert/strict';
import test from 'node:test';
import { createVocabularyPlayer, splitRecording } from '../languages/vocabularyRecordings.js';

function recording() {
  const bytes = new Uint8Array([86, 79, 67, 49, 13, 0, 0, 0, 15, 0, 0, 0, 1, 2, 2, 3, 3, 3]);
  return bytes.buffer;
}

function setup(t) {
  const requests = [];
  const starts = [];
  const stopped = [];
  let resumes = 0;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push([url, options.priority]);
    return new Response(recording());
  });
  class Decoder {
    async decodeAudioData(bytes) { return { duration: bytes.byteLength }; }
  }
  class Output {
    currentTime = 2;
    state = 'suspended';
    async resume() { resumes++; this.state = 'running'; }
    createBufferSource() {
      return {
        connect() {},
        start(at) { starts.push([this.buffer.duration, at]); },
        stop() { stopped.push(this.buffer.duration); },
      };
    }
  }
  const { AudioContext, OfflineAudioContext } = globalThis;
  globalThis.AudioContext = Output;
  globalThis.OfflineAudioContext = Decoder;
  t.after(() => Object.assign(globalThis, { AudioContext, OfflineAudioContext }));
  return { player: createVocabularyPlayer(), requests, starts, stopped, resumes: () => resumes };
}

test('one preloaded card supports all buttons with no extra requests or automatic sound', async t => {
  const { player, requests, starts, resumes } = setup(t);
  await player.prepare('en/male/one');
  assert.equal(resumes(), 0);
  assert.deepEqual(starts, []);
  for (const part of ['example', 'word', 'definition']) {
    assert.ok(await player.play('en/male/one', part, new AbortController().signal));
  }
  assert.deepEqual(starts, [[3, 2], [1, 2], [2, 2]]);
  assert.deepEqual(requests, [['en/male/one', 'high']]);
  assert.equal(resumes(), 1);
});

test('pointer down opens the audio device without playing anything', async t => {
  const { player, starts, requests, resumes } = setup(t);
  await player.warmUp();
  assert.equal(resumes(), 1);
  assert.deepEqual(starts, []);
  assert.deepEqual(requests, []);
  await player.play('en/female/one', 'example', new AbortController().signal);
  assert.equal(resumes(), 1);
  assert.deepEqual(starts, [[3, 2]]);
});

test('autoplay schedules the full sequence and cancels future speech on navigation', async t => {
  const { player, starts, stopped } = setup(t);
  const controller = new AbortController();
  assert.ok(await player.play('sr/female/one', 'all', controller.signal));
  assert.deepEqual(starts.map(([duration, time]) => [duration, Math.round(time * 1000)]), [[1, 2000], [2, 3130], [3, 5260]]);
  controller.abort();
  assert.deepEqual(stopped, [1, 2, 3]);
});

test('a click reuses a pending preload and an interrupted request stays silent', async t => {
  const { player, requests, starts } = setup(t);
  const controller = new AbortController();
  const ready = player.prepare('es/female/one', 'low');
  const pending = player.play('es/female/one', 'all', controller.signal);
  controller.abort();
  await ready;
  assert.equal(await pending, false);
  assert.deepEqual(starts, []);
  await player.play('es/female/one', 'word', new AbortController().signal);
  await player.prepare('es/male/one');
  await player.prepare('fr/male/one');
  assert.deepEqual(requests, [['es/female/one', 'low'], ['es/male/one', 'high'], ['fr/male/one', 'high']]);
  assert.deepEqual(starts, [[1, 2]]);
});

test('failed requests are evicted and invalid recording boundaries are rejected', async t => {
  const { player, starts } = setup(t);
  const bad = recording();
  new DataView(bad).setUint32(4, 16, true);
  assert.throws(() => splitRecording(bad), /Incomplete/);
  assert.throws(() => splitRecording(new ArrayBuffer(30)), /Invalid/);
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response('missing', { status: 404 }));
  assert.equal(await player.play('zh/male/one', 'word', new AbortController().signal), false);
  assert.deepEqual(starts, []);
  assert.ok(await player.play('zh/male/one', 'word', new AbortController().signal));
});

test('grammar uses predecoded prompt and answer MP3s without a second request', async t => {
  const { player, requests, starts } = setup(t);
  const url = 'fr/male/task-answer.mp3';
  await Promise.all([player.prepare('fr/male/task-prompt.mp3'), player.prepare(url)]);
  assert.ok(await player.play(url, 'sentence', new AbortController().signal));
  assert.deepEqual(starts, [[recording().byteLength, 2]]);
  assert.equal(requests.length, 2);
});

test('decoded recordings are bounded and recently used cards are retained', async t => {
  const { player, requests } = setup(t);
  for (const url of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'a', 'i', 'a', 'b']) await player.prepare(url);
  assert.deepEqual(requests.map(([url]) => url), ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'b']);
});
