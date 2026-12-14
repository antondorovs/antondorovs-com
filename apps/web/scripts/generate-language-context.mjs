import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import { vocabulary } from '../src/modules/english/data/lessons.js';
import { meanings } from '../src/modules/english/data/meanings.js';

const languages = { en: 'en-us', fr: 'fr-fr', sr: 'sr', es: 'es', de: 'de', zh: 'cmn' };
const textRoot = new URL('../src/modules/languages/decks/', import.meta.url);
const mediaRoot = new URL('../public/assets/language-audio/', import.meta.url);
const sampleRate = 22050;
const frameSamples = 576;
const bitrate = 16;

async function synthesize(language, toolRoot) {
  const { createEspeak } = await import(pathToFileURL(join(toolRoot, '@spelling-creator/spellophone/dist/node.js')));
  const engine = await createEspeak();
  engine.setVoice(languages[language]);
  const cards = language === 'en' ? vocabulary.map(card => [card.id, card.meaning || meanings[card.id], card.example])
    : JSON.parse(await readFile(new URL(language + '.json', textRoot), 'utf8')).map(row => [row[0], row[5], row[6]]);
  const encoder = spawn(join(toolRoot, '@ffmpeg-installer/win32-x64/ffmpeg.exe'), [
    '-loglevel', 'error', '-f', 's16le', '-ar', String(sampleRate), '-ac', '1', '-i', 'pipe:0',
    '-codec:a', 'libmp3lame', '-b:a', bitrate + 'k', '-reservoir', '0', '-write_xing', '0',
    '-id3v2_version', '0', '-f', 'mp3', 'pipe:1',
  ], { stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true });
  const chunks = [];
  encoder.stdout.on('data', chunk => chunks.push(chunk));
  const exit = once(encoder, 'close');
  const ranges = {};
  let frame = 0;
  for (const [id, definition, example] of cards) {
    const clips = [];
    for (const text of [definition, example]) {
      if (!text) {
        clips.push(null);
        continue;
      }
      const { samples, sampleRate: rate } = engine.synthesize(text, { rate: 175 });
      if (rate !== sampleRate || !samples.length) throw new Error('Invalid speech for ' + language + '/' + id);
      // Silence keeps the encoder delay and decoder warm-up outside the speech.
      const frames = Math.ceil(samples.length / frameSamples) + 6;
      const pcm = Buffer.alloc(frames * frameSamples * 2);
      Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength).copy(pcm, 3 * frameSamples * 2);
      clips.push([frame, frame + frames]);
      frame += frames;
      if (!encoder.stdin.write(pcm)) await once(encoder.stdin, 'drain');
    }
    ranges[id] = clips;
  }
  encoder.stdin.end();
  const [code] = await exit;
  if (code !== 0) throw new Error('MP3 encoder exited with ' + code);
  const bytes = Buffer.concat(chunks);
  const frameLength = Math.floor(72000 * bitrate / sampleRate);
  const offsets = [0];
  let pos = 0;
  while (pos < bytes.length) {
    if (bytes[pos] !== 0xff || (bytes[pos + 1] & 0xe0) !== 0xe0) throw new Error('Unexpected MP3 header at ' + pos);
    pos += frameLength + ((bytes[pos + 2] & 2) ? 1 : 0);
    offsets.push(pos);
  }
  if (pos !== bytes.length || offsets.length <= frame) throw new Error('Incomplete MP3 frame index');
  const revision = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  const file = language + '-context-' + revision + '.mp3';
  await writeFile(new URL(file, mediaRoot), bytes);
  const index = Object.fromEntries(Object.entries(ranges).map(([id, clips]) =>
    [id, clips.map(range => range && [offsets[range[0]], offsets[range[1]] - offsets[range[0]]])]));
  await writeFile(new URL(language + '-context.json', textRoot), JSON.stringify({ file, clips: index }) + '\n');
  console.log(language, Object.keys(index).length, file, bytes.length);
}

if (!isMainThread) {
  await synthesize(workerData.language, workerData.toolRoot);
} else {
  const toolRoot = process.argv[2];
  if (!toolRoot) throw new Error('Pass a node_modules directory with Spellophone and the Windows FFmpeg package.');
  await mkdir(mediaRoot, { recursive: true });
  const pending = Object.keys(languages);
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (pending.length) {
      const language = pending.shift();
      const worker = new Worker(new URL(import.meta.url), { workerData: { language, toolRoot } });
      const [code] = await once(worker, 'exit');
      if (code) throw new Error('Speech generation failed: ' + language);
    }
  }));
}
