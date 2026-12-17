import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { grammarGapMs, grammarPromptParts, sentencePauseMs, spokenSentences, vocabularySpeechLocales } from '../src/modules/languages/vocabularySpeech.js';
import { firstVoices } from '../src/modules/languages/languagePreferences.js';
import { solution } from '../src/modules/english/answers.js';
import { finishSerbianSpeech } from './serbian-audio.mjs';

const modelDir = new URL('../node_modules/.trainer-voices/', import.meta.url);
const modelFile = file => fileURLToPath(new URL(file, modelDir));
const requireVoice = createRequire(new URL('package.json', modelDir));
const parts = ['word', 'definition', 'example'];
const voices = {
  en: { male: ['english-joe', 'en_US-joe-medium.onnx', 0.86], female: ['english-amy', 'en_US-amy-medium.onnx', 0.90] },
  fr: { male: ['french-upmc', 'fr_FR-upmc-medium.onnx', 0.92, 1], female: ['french-siwis', 'fr_FR-siwis-medium.onnx', 0.96] },
  sr: { male: ['serbian-marko', 'model.onnx', 0.78], female: ['serbian', 'model.onnx', 0.89] },
  es: { male: ['spanish-davefx', 'es_ES-davefx-medium.onnx', 0.88], female: ['spanish-sharvard', 'es_ES-sharvard-medium.onnx', 0.88, 1] },
  de: { male: ['german-thorsten', 'de_DE-thorsten-medium.onnx', 0.95], female: ['german-dii', 'de_DE-dii-high.onnx', 0.94] },
  zh: { male: ['chinese-fanchen', 'vits-zh-hf-fanchen-wnj.onnx', 0.94], female: ['chinese-huayan', 'zh_CN-huayan-medium.onnx', 0.92] },
};
const loadTopics = {
  en: () => import('../src/modules/english/data/topics.js').then(module => module.topics),
  fr: () => import('../src/modules/languages/grammar/fr.js').then(module => module.default),
  sr: () => import('../src/modules/languages/grammar/sr.js').then(module => module.default),
  es: () => import('../src/modules/languages/grammar/es.js').then(module => module.default),
  de: () => import('../src/modules/languages/grammar/de.js').then(module => module.default),
  zh: () => import('../src/modules/languages/grammar/zh.js').then(module => module.default),
};
const ringingProfiles = {
  sr: { lowerHz: 2850, upperHz: 4750, lowerCut: -4, upperCut: -6, lowerPeakCut: -4, upperPeakCut: -5 },
  es: { lowerHz: 3330, upperHz: 5250, lowerCut: -4.5, upperCut: -2.5, lowerPeakCut: -3.5, upperPeakCut: -2.5 },
};

export async function readDeck(language) {
  if (language === 'en') {
    const [{ vocabulary }, { meanings }] = await Promise.all([
      import('../src/modules/english/data/lessons.js'),
      import('../src/modules/english/data/meanings.js'),
    ]);
    return new Map(vocabulary.map(({ id, term, meaning, example }) =>
      [id, { word: term, definition: meaning || meanings[id], example }]));
  }
  const url = new URL('../src/modules/languages/decks/' + language + '.json', import.meta.url);
  const rows = JSON.parse(await readFile(url, 'utf8'));
  return new Map(rows.map(([id, word, , , , definition, example]) =>
    [id, { word, definition, example }]));
}

function makeEngine(language, voice, numThreads) {
  const { OfflineTts } = requireVoice('sherpa-onnx-node');
  const [folder, file] = voices[language][voice];
  const fanchen = folder === 'chinese-fanchen';
  const vits = { model: modelFile(folder + '/' + file), tokens: modelFile(folder + '/tokens.txt') };
  if (fanchen) vits.lexicon = modelFile(folder + '/lexicon.txt');
  else if (folder !== 'serbian') vits.dataDir = modelFile('phonemes/espeak-ng-data');
  if (language === 'sr') {
    vits.noiseScale = voice === 'female' ? 0.38 : 0.50;
    vits.noiseScaleW = 0.67;
  }
  return OfflineTts.createAsync({
    model: { vits, numThreads, provider: 'cpu' },
    maxNumSentences: 1,
    ...(fanchen && { ruleFsts: ['new_heteronym', 'date', 'phone', 'number'].map(name => modelFile(folder + '/' + name + '.fst')).join(',') }),
  });
}

const ones = ['nula', 'jedan', 'dva', 'tri', 'četiri', 'pet', 'šest', 'sedam', 'osam', 'devet'];
const teens = ['deset', 'jedanaest', 'dvanaest', 'trinaest', 'četrnaest', 'petnaest', 'šesnaest', 'sedamnaest', 'osamnaest', 'devetnaest'];
const tens = ['', '', 'dvadeset', 'trideset', 'četrdeset', 'pedeset', 'šezdeset', 'sedamdeset', 'osamdeset', 'devedeset'];
const hundreds = ['', 'sto', 'dvesta', 'trista', 'četiristo', 'petsto', 'šeststo', 'sedamsto', 'osamsto', 'devetsto'];

function serbianNumber(digits) {
  const number = Number(digits.replaceAll('.', ''));
  if (number < 10) return ones[number];
  if (number < 20) return teens[number - 10];
  if (number < 1000) {
    const remainder = number % 100;
    const tail = remainder < 20 ? (remainder ? serbianNumber(String(remainder)) : '')
      : [tens[Math.floor(remainder / 10)], remainder % 10 ? ones[remainder % 10] : ''].filter(Boolean).join(' ');
    return [hundreds[Math.floor(number / 100)], tail].filter(Boolean).join(' ');
  }
  const names = { 1000: 'hiljadu', 1000000: 'milion', 1000000000: 'milijardu' };
  return names[number] ?? [...String(number)].map(digit => ones[Number(digit)]).join(' ');
}

function prepareText(text, language, voice) {
  let spoken = text.trim();
  if (language === 'sr') {
    spoken = spoken.toLowerCase()
      .replaceAll('1995. godine', 'hiljadu devetsto devedeset pete godine')
      .replaceAll('2015. godine', 'dve hiljade petnaeste godine')
      .replaceAll('1/2', 'jedna polovina')
      .replaceAll('3/4', 'tri četvrtine')
      .replaceAll(/(\d+):(\d+)/g, (_, first, second) => serbianNumber(first) + ' prema ' + serbianNumber(second))
      .replaceAll(/\d+(?:\.\d{3})*/g, serbianNumber)
      .replaceAll(/[“”„"«»()[\]]/g, '')
      .replaceAll(/[–—]/g, ',')
      .normalize(voice === 'female' ? 'NFD' : 'NFC');
  }
  if (/[.!?。！？…][»”’"')\]]*$/u.test(spoken)) return spoken;
  return spoken + (language === 'zh' ? '。' : '.');
}

function lastSpeechFrame(samples, sampleRate, floor) {
  const frame = Math.round(sampleRate * 0.01);
  // Detect the speech boundary by frame energy so quiet release noise can fade out.
  for (let end = samples.length; end > 0; end -= frame) {
    const start = Math.max(0, end - frame);
    let energy = 0;
    for (let index = start; index < end; index += 1) energy += samples[index] ** 2;
    if (energy >= (end - start) * floor ** 2) return end - 1;
  }
  return -1;
}

function peakingFilter(sampleRate, frequency, quality, decibels) {
  const amplitude = 10 ** (decibels / 40);
  const angle = 2 * Math.PI * frequency / sampleRate;
  const width = Math.sin(angle) / (2 * quality);
  const scale = 1 + width / amplitude;
  const b0 = (1 + width * amplitude) / scale;
  const b1 = -2 * Math.cos(angle) / scale;
  const b2 = (1 - width * amplitude) / scale;
  const a2 = (1 - width / amplitude) / scale;
  let first = 0;
  let second = 0;
  return input => {
    const output = b0 * input + first;
    first = b1 * (input - output) + second;
    second = b2 * input - a2 * output;
    return output;
  };
}

function reduceVoiceRinging(sampleRate, profile) {
  // Apply extra reduction only when the resonant bands dominate the signal.
  const lower = peakingFilter(sampleRate, profile.lowerHz, 1.8, profile.lowerCut);
  const upper = peakingFilter(sampleRate, profile.upperHz, 1.6, profile.upperCut);
  const lowerPeak = peakingFilter(sampleRate, profile.lowerHz, 1.5, profile.lowerPeakCut);
  const upperPeak = peakingFilter(sampleRate, profile.upperHz, 1.4, profile.upperPeakCut);
  const detector = 1 - Math.exp(-1 / (sampleRate * 0.006));
  const attack = 1 - Math.exp(-1 / (sampleRate * 0.003));
  const release = 1 - Math.exp(-1 / (sampleRate * 0.03));
  let signalEnergy = 0;
  let ringingEnergy = 0;
  let amount = 0;
  return sample => {
    const softened = upper(lower(sample));
    const damped = upperPeak(lowerPeak(softened));
    signalEnergy += detector * (sample ** 2 - signalEnergy);
    ringingEnergy += detector * ((sample - softened) ** 2 - ringingEnergy);
    const target = Math.max(0, Math.min(1, (ringingEnergy / Math.max(1e-8, signalEnergy) - 0.018) / 0.075));
    amount += (target > amount ? attack : release) * (target - amount);
    return softened + amount * (damped - softened);
  };
}

function speechClip({ samples, sampleRate }, language) {
  const peak = samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
  if (!Number.isFinite(peak) || peak < 0.001) throw new Error('The model returned no usable speech');
  const threshold = Math.min(peak * 0.5, Math.max(0.001, peak * 0.006));
  const first = samples.findIndex(value => Math.abs(value) >= threshold);
  const trimRelease = language !== 'fr';
  const serbian = language === 'sr';
  const lastFrame = trimRelease ? lastSpeechFrame(samples, sampleRate, peak * (serbian ? 0.028 : 0.017)) : -1;
  const last = lastFrame < 0 ? samples.findLastIndex(value => Math.abs(value) >= threshold) : lastFrame;
  // Keep the quiet consonants on either side of the detected speech.
  const start = Math.max(0, first - Math.round(sampleRate * 0.035));
  const release = serbian ? 0.016 : trimRelease ? 0.044 : 0.055;
  const end = Math.min(samples.length, last + 1 + Math.round(sampleRate * release));
  const speech = new Float32Array(end - start);
  const fadeIn = Math.round(sampleRate * 0.004);
  let fadeOut = fadeIn;
  if (serbian) {
    fadeOut = Math.round(sampleRate * 0.02);
  } else if (trimRelease) {
    fadeOut = Math.max(fadeIn, Math.min(end - last, Math.round(sampleRate * 0.04)));
  }
  const blend = language === 'en' ? 0.42 : serbian ? 0.32 : 0;
  const cutoff = language === 'en' ? 3900 : 4400;
  const filter = 1 - Math.exp(-2 * Math.PI * cutoff / sampleRate);
  const profile = ringingProfiles[language];
  const reduceRinging = profile ? reduceVoiceRinging(sampleRate, profile) : null;
  let firstPass = samples[start];
  let smoothed = firstPass;
  for (let index = start; index < end; index += 1) {
    const sample = samples[index];
    firstPass += filter * (sample - firstPass);
    smoothed += filter * (firstPass - smoothed);
    const releaseLevel = Math.min(1, (end - 1 - index) / fadeOut);
    const releaseGain = serbian && releaseLevel < 1
      ? 0.5 - 0.5 * Math.cos(Math.PI * releaseLevel)
      : releaseLevel;
    const edge = Math.min(1, (index - start) / fadeIn, releaseGain);
    let output = sample + blend * (smoothed - sample);
    if (reduceRinging) output = reduceRinging(output);
    speech[index - start] = output * edge;
  }
  if (serbian) finishSerbianSpeech(speech, sampleRate);
  const gain = serbian ? 1 : Math.min(1.6, 0.76 / peak);
  const pcm = Buffer.alloc(speech.length * 2);
  for (let index = 0; index < speech.length; index += 1) {
    const value = Math.max(-1, Math.min(1, speech[index] * gain));
    pcm.writeInt16LE(Math.round(value * 32767), index * 2);
  }
  return { pcm, sampleRate };
}

function joinSpeech(clips, pauseMs = sentencePauseMs) {
  const { sampleRate } = clips[0];
  const gap = Buffer.alloc(Math.round(sampleRate * pauseMs / 1000) * 2);
  const pcm = Buffer.concat(clips.flatMap((clip, index) => index ? [gap, clip.pcm] : [clip.pcm]));
  return { pcm, sampleRate };
}

async function speak(engine, language, voice, text, grammarFragments) {
  if (Array.isArray(text)) {
    const fragments = [];
    for (const fragment of text) {
      if (!fragment) {
        fragments.push(null);
        continue;
      }
      let audio = grammarFragments?.get(fragment);
      if (!audio) {
        audio = await speak(engine, language, voice, fragment);
        grammarFragments?.set(fragment, audio);
      }
      fragments.push(audio);
    }
    const sampleRate = fragments.find(Boolean).sampleRate;
    const silence = { pcm: Buffer.alloc(0), sampleRate };
    return joinSpeech(fragments.map(fragment => fragment ?? silence), grammarGapMs);
  }
  const [, , speed, sid = 0] = voices[language][voice];
  const clips = [];
  for (const sentence of spokenSentences(text, vocabularySpeechLocales[language])) {
    const audio = await engine.generateAsync({
      text: prepareText(sentence, language, voice), sid, speed,
    });
    clips.push(speechClip(audio, language));
  }
  return clips.length === 1 ? clips[0] : joinSpeech(clips);
}

function wavClip(clips) {
  const { pcm, sampleRate } = clips.length === 1 ? clips[0] : joinSpeech(clips);
  const silence = seconds => Math.round(sampleRate * seconds) * 2;
  const lead = silence(0.025);
  const tail = silence(0.045);
  const length = lead + pcm.length + tail;
  const wav = Buffer.alloc(44 + length);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(length, 40);
  pcm.copy(wav, 44 + lead);
  return wav;
}

export function createTrainerVoiceRenderer({ numThreads = 2, reuseGrammarFragments = false } = {}) {
  const decks = new Map();
  const grammar = new Map();
  const engines = new Map();
  const clips = new Map();
  const grammarFragments = new Map();
  // The voices share eSpeak's phonemizer in this process.
  let queue = Promise.resolve();

  async function synthesize(language, voice, text, key) {
    if (clips.has(key)) {
      const clip = clips.get(key);
      clips.delete(key);
      clips.set(key, clip);
      return clip;
    }
    const clip = queue.then(async () => {
      const voiceKey = language + '/' + voice;
      if (!engines.has(voiceKey)) engines.set(voiceKey, await makeEngine(language, voice, numThreads));
      if (reuseGrammarFragments && Array.isArray(text) && !grammarFragments.has(voiceKey)) grammarFragments.set(voiceKey, new Map());
      return speak(engines.get(voiceKey), language, voice, text, grammarFragments.get(voiceKey));
    });
    queue = clip.catch(() => {});
    clips.set(key, clip);
    if (clips.size > 48) clips.delete(clips.keys().next().value);
    try {
      return await clip;
    } catch (error) {
      clips.delete(key);
      throw error;
    }
  }

  return async (path, selectedVoice, cancelled = () => false) => {
    const match = /^\/__trainer-voice\/([a-z]{2})\/(grammar\/)?([^/]+)\/([a-z]+)\.wav$/.exec(path);
    if (!match || !Object.hasOwn(vocabularySpeechLocales, match[1])
      || !(match[2] ? ['prompt', 'answer'] : ['all', ...parts]).includes(match[4])) return null;
    const [, language, grammarPath, encodedId, part] = match;
    const voice = selectedVoice ?? firstVoices[language];
    if (voice !== 'male' && voice !== 'female') return null;
    let id;
    try {
      id = decodeURIComponent(encodedId);
    } catch {
      return null;
    }
    let text;
    if (grammarPath) {
      if (!grammar.has(language)) grammar.set(language, trainerGrammarTopics(language).then(topics => new Map(
        topics.flatMap(topic => topic.tasks.map(task => [topic.id + ':' + task.id, task])),
      )));
      const task = (await grammar.get(language)).get(id);
      if (task) text = { prompt: grammarPromptParts(task), answer: solution(task) };
    } else {
      if (!decks.has(language)) decks.set(language, readDeck(language));
      text = (await decks.get(language)).get(id);
    }
    const requestedParts = (part === 'all' ? parts : [part]).filter(name => text?.[name]?.length);
    if (!requestedParts.length) return null;
    const audio = [];
    for (const name of requestedParts) {
      if (cancelled()) return null;
      audio.push(await synthesize(language, voice, text[name], language + '/' + (grammarPath ?? '') + encodedId + '/' + voice + '/' + name));
    }
    return wavClip(audio);
  };
}

export function trainerGrammarTopics(language) {
  return loadTopics[language]();
}

export function trainerVoiceModel(language, voice) {
  return voices[language]?.[voice]?.[0];
}

export function localTrainerVoices() {
  const renderVoice = createTrainerVoiceRenderer();
  return {
    name: 'local-trainer-voices',
    enforce: 'pre',
    transform(source, id) {
      if (id.endsWith('/shared/i18n/loadInterfaceCopy.js')) {
        // Node tests import JSON directly, while Vite dev serves the same files as JavaScript modules.
        return source.replaceAll(/,\s*\{\s*with:\s*\{\s*type:\s*'json'\s*\}\s*\}/g, '');
      }
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const [path, query] = request.url?.split('?') ?? [];
        if (!path?.startsWith('/__trainer-voice/')) return next();
        if (!['GET', 'HEAD'].includes(request.method)) {
          response.writeHead(404).end();
          return;
        }
        try {
          const voice = new URLSearchParams(query).get('voice');
          const wav = await renderVoice(path, voice, () => response.destroyed);
          if (response.destroyed) return;
          if (!wav) {
            response.writeHead(404).end();
            return;
          }
          response.writeHead(200, {
            'Content-Type': 'audio/wav',
            'Content-Length': wav.length,
            'Cache-Control': 'private, max-age=300',
          }).end(request.method === 'HEAD' ? undefined : wav);
        } catch (error) {
          server.config.logger.error('Local trainer voice: ' + error.message);
          response.writeHead(503).end('Run npm run voices:setup and check the local Vite log.');
        }
      });
    },
  };
}
