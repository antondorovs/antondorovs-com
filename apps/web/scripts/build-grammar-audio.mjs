import { spawn } from 'node:child_process';
import { access, mkdir, rename } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createTrainerVoiceRenderer, trainerGrammarTopics } from './local-trainer-voices.mjs';

const [language, voice, destination, shardNumber = '1', shardCount = '1'] = process.argv.slice(2);
const shard = Number(shardNumber);
const shards = Number(shardCount);
if (!['en', 'fr', 'sr', 'es', 'de', 'zh'].includes(language) || !['male', 'female'].includes(voice)
  || !destination || !Number.isInteger(shard) || !Number.isInteger(shards) || shard < 1 || shard > shards) {
  throw new Error('Usage: node scripts/build-grammar-audio.mjs LANGUAGE VOICE DESTINATION [SHARD SHARD_COUNT]');
}

const renderer = createTrainerVoiceRenderer({ numThreads: 1, reuseGrammarFragments: true });
const topics = await trainerGrammarTopics(language);
const exercises = topics.flatMap(topic => topic.tasks.map(task => ({ topic, task })));
const start = Math.floor(exercises.length * (shard - 1) / shards);
const end = Math.floor(exercises.length * shard / shards);
const ffmpeg = process.env.TRAINER_FFMPEG || 'ffmpeg';

function encode(wav, file) {
  return new Promise((resolveEncode, reject) => {
    const process = spawn(ffmpeg, [
      '-hide_banner', '-loglevel', 'error', '-nostats', '-f', 'wav', '-i', 'pipe:0',
      '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', '48k', '-f', 'mp3', '-y', file,
    ], { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true });
    process.once('error', reject);
    process.stdin.once('error', reject);
    process.once('close', code => code === 0 ? resolveEncode() : reject(new Error('FFmpeg failed with code ' + code)));
    process.stdin.end(wav);
  });
}

for (let index = start; index < end; index++) {
  const { topic, task } = exercises[index];
  if (![topic.id, task.id].every(id => /^[a-z0-9-]+$/.test(id))) throw new Error('Invalid grammar ID: ' + task.id);
  const folder = resolve(destination, language, voice, topic.id);
  await mkdir(folder, { recursive: true });
  const id = encodeURIComponent(topic.id + ':' + task.id);
  for (const part of ['prompt', 'answer']) {
    const output = resolve(folder, task.id + '-' + part + '.mp3');
    if (await access(output).then(() => true, () => false)) continue;
    const wav = await renderer('/__trainer-voice/' + language + '/grammar/' + id + '/' + part + '.wav', voice);
    if (!wav) throw new Error('Missing audio for ' + topic.id + ':' + task.id + '/' + part);
    const pending = output + '.part';
    await encode(wav, pending);
    await rename(pending, output);
  }
  if ((index - start + 1) % 25 === 0) console.log(language, voice, shard + '/' + shards, index - start + 1 + '/' + (end - start));
}
console.log('Rendered ' + ((end - start) * 2) + ' clips for ' + language + '/' + voice + ' shard ' + shard + '/' + shards);
