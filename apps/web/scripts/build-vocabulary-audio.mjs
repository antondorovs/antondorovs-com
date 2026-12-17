import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createTrainerVoiceRenderer, readDeck, trainerVoiceModel } from './local-trainer-voices.mjs';
import { encodeMp3 } from './encode-trainer-mp3.mjs';

const [language, voice, destination, shardNumber = '1', shardCount = '1'] = process.argv.slice(2);
const shard = Number(shardNumber);
const shards = Number(shardCount);
if (!trainerVoiceModel(language, voice) || !destination || !Number.isInteger(shard)
  || !Number.isInteger(shards) || shard < 1 || shard > shards) {
  throw new Error('Usage: node scripts/build-vocabulary-audio.mjs LANGUAGE VOICE OUTPUT_DIR [SHARD SHARD_COUNT]');
}

const deck = await readDeck(language);
const cards = Array.from(deck.keys()).slice(Math.floor(deck.size * (shard - 1) / shards), Math.floor(deck.size * shard / shards));
const folder = resolve(destination, language, voice);
await mkdir(folder, { recursive: true });
const render = createTrainerVoiceRenderer({ numThreads: 1 });
const failures = [];

async function buildCard(id) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid card ID');
  const file = resolve(folder, id + '.bin');
  const temporary = file + '.mp3';
  const parts = [];
  try {
    for (const part of ['word', 'definition', 'example']) {
      const wav = await render('/__trainer-voice/' + language + '/' + id + '/' + part + '.wav', voice);
      if (!wav) throw new Error('Missing ' + part);
      await encodeMp3(wav, temporary);
      parts.push(await readFile(temporary));
    }
  } finally {
    await rm(temporary, { force: true });
  }

  // One request per card. Each MP3 remains independently decodable with its own gapless metadata.
  const header = Buffer.alloc(12);
  header.write('VOC1');
  header.writeUInt32LE(header.length + parts[0].length, 4);
  header.writeUInt32LE(header.length + parts[0].length + parts[1].length, 8);
  await writeFile(file + '.part', Buffer.concat([header, ...parts]));
  await rename(file + '.part', file);
}

for (const [index, id] of cards.entries()) {
  try {
    await buildCard(id);
  } catch (error) {
    console.error(language, voice, id, error.message);
    failures.push(id);
    if (failures.length >= 10) throw error;
  }
  if ((index + 1) % 50 === 0) console.log(language, voice, shard, index + 1, '/', cards.length);
}
console.log('Rendered', cards.length - failures.length, 'cards for', language, voice, shard, '/', shards);
if (failures.length) throw new Error('Failed cards: ' + failures.join(', '));
