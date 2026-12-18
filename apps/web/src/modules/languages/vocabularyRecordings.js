import { sentencePauseMs } from './vocabularySpeech.js';

const names = ['word', 'definition', 'example'];

// Opt-in browser diagnostics. No card text or measurements are sent to the server.
const traceAudio = globalThis.location?.hash === '#audio-timing';
let clickTime;
if (traceAudio) {
  document.addEventListener('click', event => {
    clickTime = event.timeStamp;
    requestAnimationFrame(() => console.debug('Trainer frame ms', Math.round(performance.now() - event.timeStamp)));
  }, { capture: true, passive: true });
}

function traceStart(context, source, when, part, clicked) {
  const samples = source.buffer.getChannelData(0);
  const first = samples.findIndex(sample => Math.abs(sample) >= 0.01);
  const lead = first < 0 ? null : Math.round(first * 1000 / source.buffer.sampleRate);
  const delay = Math.round(performance.now() - clicked + (when - context.currentTime) * 1000);
  console.debug('Trainer audio ms', JSON.stringify({ part, delay, lead, duration: Math.round(source.buffer.duration * 1000),
    output: Math.round(1000 * ((context.baseLatency || 0) + (context.outputLatency || 0))) }));
}

// build-vocabulary-audio.mjs stores three independent MP3s behind a 12-byte header.
export function splitRecording(bytes) {
  const view = new DataView(bytes);
  if (view.byteLength < 12 || view.getUint32(0) !== 0x564f4331) throw new Error('Invalid VOC1 recording');
  const definition = view.getUint32(4, true);
  const example = view.getUint32(8, true);
  if (!(12 < definition && definition < example && example < bytes.byteLength)) throw new Error('Incomplete recording');
  return [bytes.slice(12, definition), bytes.slice(definition, example), bytes.slice(example)];
}

export function createVocabularyPlayer() {
  const cache = new Map();
  let decoder;
  let output;

  async function load(url, priority) {
    const response = await fetch(url, { priority });
    if (!response.ok) throw new Error('Recording unavailable');
    const bytes = await response.arrayBuffer();
    // Decode both grammar clips and vocabulary bundles before the first interaction.
    decoder ??= new OfflineAudioContext(1, 1, 44100);
    if (url.endsWith('.mp3')) return { sentence: await decoder.decodeAudioData(bytes) };
    const clips = splitRecording(bytes);
    const buffers = await Promise.all(clips.map(clip => decoder.decodeAudioData(clip)));
    return Object.fromEntries(names.map((name, i) => [name, buffers[i]]));
  }

  function prepare(url, priority = 'high') {
    let ready = cache.get(url);
    if (ready) cache.delete(url);
    else {
      ready = load(url, priority).catch(() => {
        if (cache.get(url) === ready) cache.delete(url);
        return null;
      });
    }
    cache.set(url, ready);
    if (cache.size > 8) cache.delete(cache.keys().next().value);
    return ready;
  }

  function wake() {
    output ??= new AudioContext({ latencyHint: 'interactive' });
    return output.state === 'running' ? Promise.resolve() : output.resume();
  }

  // Start opening the audio device on pointer down. A click still works on its own.
  async function warmUp() {
    try { await wake(); } catch { /* Retry in the click handler. */ }
  }

  async function play(url, part, signal) {
    if (signal.aborted) return false;
    const sources = [];
    const clicked = clickTime;
    const stop = () => sources.forEach(source => source.stop());
    try {
      // Resume inside the click handler, even when the download is still in flight.
      const [clips] = await Promise.all([prepare(url), wake()]);
      if (!clips || signal.aborted) return false;
      let when = output.currentTime;
      for (const name of part === 'all' ? names : [part]) {
        const source = output.createBufferSource();
        source.buffer = clips[name];
        source.connect(output.destination);
        source.start(when);
        sources.push(source);
        if (traceAudio) traceStart(output, source, when, name, clicked);
        // Individual WAVs already contain 25 ms of lead-in and 45 ms of release padding.
        when += source.buffer.duration + (sentencePauseMs - 70) / 1000;
      }
      signal.addEventListener('abort', stop, { once: true });
      sources.at(-1).onended = () => signal.removeEventListener('abort', stop);
      return true;
    } catch {
      stop();
      return false;
    }
  }

  return { prepare, warmUp, play };
}
