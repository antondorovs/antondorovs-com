import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { appendFile, copyFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { trainerVoiceModel } from './local-trainer-voices.mjs';

const voiceRoot = fileURLToPath(new URL('../node_modules/.trainer-voices/', import.meta.url));
const runtimeVersion = '1.13.8';
const [language, voice] = process.argv.slice(2);
const selectedModel = language && trainerVoiceModel(language, voice);
if (language && !selectedModel) throw new Error('Usage: npm run voices:setup -- [LANGUAGE VOICE]');
const models = [
  {
    folder: 'phonemes',
    source: 'csukuangfj/kokoro-int8-multi-lang-v1_0/resolve/57adb37fc0e8d4bd430cfc1b8f8c2294945b9af2',
    files: [
      ['espeak-ng-data/en_dict', 166944],
      ['espeak-ng-data/fr_dict', 63727],
      ['espeak-ng-data/sr_dict', 46832],
      ['espeak-ng-data/es_dict', 49252],
      ['espeak-ng-data/de_dict', 68276],
      ['espeak-ng-data/cmn_dict', 1566335],
      ['espeak-ng-data/intonations', 2040],
      ['espeak-ng-data/lang/gmw/en', 140],
      ['espeak-ng-data/lang/gmw/en-US', 257],
      ['espeak-ng-data/lang/roa/fr', 79],
      ['espeak-ng-data/lang/zls/sr', 250],
      ['espeak-ng-data/lang/roa/es', 63],
      ['espeak-ng-data/lang/gmw/de', 42],
      ['espeak-ng-data/lang/sit/cmn', 686],
      ['espeak-ng-data/phondata', 550424],
      ['espeak-ng-data/phonindex', 39074],
      ['espeak-ng-data/phontab', 55796],
    ],
  },
  {
    folder: 'english-joe',
    source: 'csukuangfj/vits-piper-en_US-joe-medium/resolve/cda0697165d154bb152754dcdf4ea4ad13650e37',
    files: [
      ['en_US-joe-medium.onnx', 63201425, 'c9dc0dd883bd662937e8986af97efb25636c557469bde904dc4fcc9344cd2918'],
      ['tokens.txt', 899],
      ['MODEL_CARD', 280],
    ],
  },
  {
    folder: 'french-siwis',
    source: 'csukuangfj/vits-piper-fr_FR-siwis-medium/resolve/6b956227093bc8f9c05e5549508c4a510e97ef26',
    files: [
      ['fr_FR-siwis-medium.onnx', 63201421, '830f55d861ce7c8a442fd5593890ff5ee50c9d5efd4c4f42d24d537fe46d2d52'],
      ['tokens.txt', 921],
      ['MODEL_CARD', 284],
    ],
  },
  {
    folder: 'serbian-marko',
    source: 'phantom9623/piper-serbian-tts/resolve/a71694f9ec3480f132dffaf7eb422d43aebd69e0',
    files: [
      ['sr_Marko_medium.onnx', 63516051, '2d009fe6d43e25b9516b23f5e64f65af202e76f0e6940e452dfb45852a412a68'],
      ['sr_Marko_medium.onnx.json', 4855],
      ['MODEL_CARD', 143],
    ],
  },
  {
    folder: 'spanish-davefx',
    source: 'csukuangfj/vits-piper-es_ES-davefx-medium/resolve/d5cddb304d484989611c1684db8878d4ef2fc506',
    files: [
      ['es_ES-davefx-medium.onnx', 63201422, '329fc723ef304f8688df9ef819eea169a4181f60a77f53e087b19dbca07b09f8'],
      ['tokens.txt', 907],
      ['MODEL_CARD', 275],
    ],
  },
  {
    folder: 'german-thorsten',
    source: 'csukuangfj/vits-piper-de_DE-thorsten-medium/resolve/da8bed7888b27d17e1aa8fbd53e6703ab939583a',
    files: [
      ['de_DE-thorsten-medium.onnx', 63201421, '1c305abe13dda2f50a9783da3e7645396833cdf2d09f24fa9a823c91293d65a6'],
      ['tokens.txt', 907],
      ['MODEL_CARD', 285],
    ],
  },
  {
    folder: 'chinese-huayan',
    source: 'csukuangfj/vits-piper-zh_CN-huayan-medium/resolve/8baec97632a57257b09073b7986f4d319efdc29a',
    files: [
      ['zh_CN-huayan-medium.onnx', 63201423, '04234ec24907e9efa7e153669e07d4e0cf6d260adc005323aa929386dae53f86'],
      ['tokens.txt', 907],
      ['MODEL_CARD', 276],
    ],
  },
  {
    folder: 'english-amy',
    source: 'csukuangfj/vits-piper-en_US-amy-medium/resolve/79936839cc9409b1a752a45c629fe21639e1c1b2',
    files: [
      ['en_US-amy-medium.onnx', 63201425, 'fbaa8e36d8f26fe6f3ebb65cab461e629d8b37a5b7c5fb78fb64317db73e1c25'],
      ['tokens.txt', 921], ['MODEL_CARD', 281],
    ],
  },
  {
    folder: 'french-upmc',
    source: 'csukuangfj/vits-piper-fr_FR-upmc-medium/resolve/282bacef30b429ca30676bdd0eec155ea8d1b402',
    files: [
      ['fr_FR-upmc-medium.onnx', 76733742, 'a2c792f2be60d403f5d2e379b97eff26a32299435e75f9d65c8f59421957fff0'],
      ['tokens.txt', 940], ['MODEL_CARD', 316],
    ],
  },
  {
    folder: 'serbian',
    source: 'wozymandias/vidim-voice-sr-dragana/resolve/98a1deb6416be00e59b9042e6c05bf9085766c63',
    files: [
      ['model.onnx', 63516291, '35c44303cd8606d35da6b719d008c6f0ece4a296c13e28b548575a83f38052a0'],
      ['tokens.txt', 191], ['README.md', 2022],
    ],
  },
  {
    folder: 'spanish-sharvard',
    source: 'csukuangfj/vits-piper-es_ES-sharvard-medium/resolve/2306b73bae558eddfdaee0a7ef3048a966a291d4',
    files: [
      ['es_ES-sharvard-medium.onnx', 76733743, 'f26006cd03e2d558966fa3c49cfa9361dfa22d72197d74b6b50437cb02b8faaf'],
      ['tokens.txt', 921], ['MODEL_CARD', 392],
    ],
  },
  {
    folder: 'german-dii',
    source: 'csukuangfj/vits-piper-de_DE-dii-high/resolve/380aaa4751e6a98156c4b885923e576797843841',
    files: [
      ['de_DE-dii-high.onnx', 63153773, '5c7651b27528698f4d2c2dee443fbe1f8765eef166daba85c147480ef143652a'],
      ['tokens.txt', 954], ['README.md', 853],
    ],
  },
  {
    folder: 'chinese-fanchen',
    source: 'csukuangfj/vits-zh-hf-fanchen-wnj/resolve/75a59ed26f999226f412eb9e1dff31c86b42f082',
    files: [
      ['vits-zh-hf-fanchen-wnj.onnx', 121076185, 'ccd592a5f6fa3f7e8840405c3422ffed9eba58db253d4abd82c75280db98c644'],
      ['tokens.txt', 331], ['lexicon.txt', 2457843],
      ['date.fst', 59154], ['new_heteronym.fst', 21974], ['number.fst', 64482], ['phone.fst', 88630],
    ],
  },
];

async function matches(path, size, checksum) {
  if ((await stat(path).catch(() => null))?.size !== size) return false;
  if (!checksum) return true;
  const digest = createHash('sha256');
  for await (const chunk of createReadStream(path)) digest.update(chunk);
  return digest.digest('hex') === checksum;
}

function shortProtobufField(tag, bytes) {
  if (bytes.length >= 128) throw new Error('Unexpected length in Piper model metadata');
  return Buffer.concat([Buffer.from([tag, bytes.length]), bytes]);
}

async function prepareMarkoModel() {
  const folder = join(voiceRoot, 'serbian-marko');
  const source = join(folder, 'sr_Marko_medium.onnx');
  const config = JSON.parse(await readFile(source + '.json', 'utf8'));
  // Piper's export has no metadata_props entries. Add the ones read by sherpa-onnx.
  const fields = {
    model_type: 'vits', comment: 'piper', language: 'Serbian', voice: config.espeak.voice,
    has_espeak: 1, n_speakers: config.num_speakers, sample_rate: config.audio.sample_rate,
  };
  const metadata = Buffer.concat(Object.entries(fields).map(([key, value]) => {
    const entry = Buffer.concat([
      shortProtobufField(0x0a, Buffer.from(key)),
      shortProtobufField(0x12, Buffer.from(String(value))),
    ]);
    return shortProtobufField(0x72, entry);
  }));
  const model = join(folder, 'model.onnx');
  if (!(await matches(model, (await stat(source)).size + metadata.length))) {
    const temporary = model + '.part';
    try {
      await copyFile(source, temporary);
      await appendFile(temporary, metadata);
      await rename(temporary, model);
    } finally {
      await rm(temporary, { force: true });
    }
  }
  const tokens = Object.entries(config.phoneme_id_map).sort(([, [first]], [, [second]]) => first - second)
    .map(([symbol, [id]]) => symbol + ' ' + id).join('\n');
  await writeFile(join(folder, 'tokens.txt'), tokens + '\n');
}

await mkdir(voiceRoot, { recursive: true });
const installedRuntime = await readFile(join(voiceRoot, 'node_modules/sherpa-onnx-node/package.json'), 'utf8')
  .then(JSON.parse).catch(() => null);
if (installedRuntime?.version !== runtimeVersion) {
  const install = spawnSync(process.execPath, [
    process.env.npm_execpath, 'install', '--prefix', voiceRoot, '--no-save', '--no-package-lock',
    '--no-audit', '--no-fund', 'sherpa-onnx-node@' + runtimeVersion,
  ], { stdio: 'inherit' });
  if (install.error) throw install.error;
  if (install.status !== 0) process.exit(install.status ?? 1);
}

for (const { folder, source, files } of models) {
  if (selectedModel && folder !== selectedModel && folder !== 'phonemes') continue;
  for (const [file, size, checksum] of files) {
    const target = join(voiceRoot, folder, file);
    if (await matches(target, size, checksum)) continue;
    console.log('Downloading ' + folder + '/' + file);
    await mkdir(dirname(target), { recursive: true });
    const response = await fetch('https://huggingface.co/' + source + '/' + file, {
      signal: AbortSignal.timeout(300_000),
    });
    if (!response.ok) throw new Error(response.status + ' downloading ' + file);
    const temporary = target + '.part';
    try {
      await pipeline(response.body, createWriteStream(temporary));
      if (!(await matches(temporary, size, checksum))) throw new Error('Invalid file: ' + file);
      await rename(temporary, target);
    } finally {
      await rm(temporary, { force: true });
    }
  }
}
if (!selectedModel || selectedModel === 'serbian-marko') await prepareMarkoModel();
console.log('Trainer voices are ready. Run npm run dev:voices.');
