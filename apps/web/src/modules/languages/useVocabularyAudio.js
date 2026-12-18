import { useEffect, useRef, useState } from 'react';
import { grammarGapMs, grammarPromptParts, sentencePauseMs, spokenSentences, vocabularySpeechLocales } from './vocabularySpeech.js';
import { createVocabularyPlayer } from './vocabularyRecordings.js';
import { firstVoices } from './languagePreferences.js';
import { solution } from '../english/answers.js';

const base = import.meta.env.BASE_URL;
const contexts = import.meta.glob('./decks/*-context.json', { import: 'default' });
const useLocalVoices = import.meta.env.DEV && import.meta.env.MODE === 'trainer-voices';
const devVoiceEndpoint = import.meta.env.VITE_DEV_TRAINER_VOICES === '1' && '/api/trainer-voice.php';

const recordings = import.meta.env.PROD && createVocabularyPlayer();

function vocabularyUrl(language, id, voice) {
  if (!recordings || !id || !Object.hasOwn(vocabularySpeechLocales, language)) return null;
  return base + 'vocabulary-audio/v1/' + language + '/' + (voice ?? firstVoices[language]) + '/' + encodeURIComponent(id) + '.bin';
}

function trainerVoiceUrl(language, id, voice, part, grammar, useRecording = true) {
  if (!Object.hasOwn(vocabularySpeechLocales, language)) return null;
  const selectedVoice = voice ?? firstVoices[language];
  if (import.meta.env.PROD && grammar && useRecording) {
    const [topic, question] = id.split(':');
    const version = language === 'sr' && topic === 'instrumental-vocative' ? 'v2' : 'v1';
    return base + 'grammar-audio/' + version + '/' + [language, selectedVoice, topic, question + '-' + part + '.mp3'].map(encodeURIComponent).join('/');
  }
  if (!useLocalVoices && !devVoiceEndpoint) return null;
  const clip = '__trainer-voice/' + language + '/' + (grammar ? 'grammar/' : '') + encodeURIComponent(id) + '/' + part + '.wav';
  const query = '?v=11&voice=' + selectedVoice;
  return devVoiceEndpoint ? devVoiceEndpoint + query + '&clip=' + encodeURIComponent('/' + clip) : base + clip + query;
}

export function useGrammarAudioPreload({ language, topicId, task, voice, solved, autoplay, nextTask, nextVoice, nextSolved }) {
  const [clips] = useState(() => new Map());
  const queue = useRef(Promise.resolve());
  const current = task && trainerVoiceUrl(language, topicId + ':' + task.id, voice, solved ? 'answer' : 'prompt', true);
  const answer = task && !solved && autoplay && trainerVoiceUrl(language, topicId + ':' + task.id, voice, 'answer', true);
  const next = nextTask && trainerVoiceUrl(language, topicId + ':' + nextTask.id, nextVoice, nextSolved ? 'answer' : 'prompt', true);

  const nextAnswer = nextTask && autoplay && !nextSolved && trainerVoiceUrl(language, topicId + ':' + nextTask.id, nextVoice, 'answer', true);

  useEffect(() => {
    if (recordings) {
      // Both files are static. The correct answer must not wait for the prompt to finish loading.
      for (const url of [answer, current]) if (url) void recordings.prepare(url);
      for (const url of [next, nextAnswer]) if (url) void recordings.prepare(url, 'low');
      return;
    }
    let cancelled = false;
    async function preload() {
      for (const url of [current, answer, next]) {
        if (cancelled) return;
        if (url) await grammarMedia(clips, url).ready;
      }
    }
    // A fast change of topic must not start several speculative renders at once.
    queue.current = queue.current.then(preload);
    return () => { cancelled = true; };
  }, [clips, current, answer, next, nextAnswer]);

  return url => grammarMedia(clips, url).player;
}

function grammarMedia(clips, url) {
  let entry = clips.get(url);
  clips.delete(url);
  if (!entry || entry.player.error) {
    const player = new Audio();
    const ready = new Promise(resolve => {
      function finish() {
        player.removeEventListener('canplay', finish);
        player.removeEventListener('error', finish);
        resolve();
      }
      player.addEventListener('canplay', finish);
      player.addEventListener('error', finish);
    });
    player.preload = 'auto';
    player.src = url;
    entry = { player, ready };
  }
  clips.set(url, entry);
  if (clips.size > 8) clips.delete(clips.keys().next().value);
  return entry;
}

async function clipUrl(audio, signal) {
  if (typeof audio === 'string') return { url: audio, revoke: false };
  if (audio instanceof Blob) return { url: URL.createObjectURL(audio), revoke: true };
  const [file, offset, length] = audio;
  const response = await fetch(base + 'assets/language-audio/' + file, {
    headers: { Range: 'bytes=' + offset + '-' + (offset + length - 1) }, signal,
  });
  if (response.status !== 206 || !response.headers.get('Content-Range')?.startsWith('bytes ' + offset + '-')) {
    void response.body?.cancel();
    throw new Error('Audio range unavailable');
  }
  const bytes = await response.blob();
  if (bytes.size !== length) throw new Error('Incomplete audio clip');
  return { url: URL.createObjectURL(bytes), revoke: true };
}

function matchingVoice(speech, lang) {
  const voices = speech?.getVoices() ?? [];
  const language = lang.split('-')[0].toLowerCase();
  return voices.find(voice => voice.lang.toLowerCase() === lang.toLowerCase())
    ?? voices.find(voice => voice.lang.split('-')[0].toLowerCase() === language);
}

function waitForSpeechPause(signal, delay = sentencePauseMs) {
  if (signal.aborted) return Promise.resolve(false);
  return new Promise(resolve => {
    const finish = played => {
      window.clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
      resolve(played);
    };
    const cancel = () => finish(false);
    const timer = window.setTimeout(() => finish(true), delay);
    signal.addEventListener('abort', cancel, { once: true });
  });
}

function speakUtterance(text, lang, speech, voice, signal) {
  return new Promise(resolve => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = lang;
    utterance.rate = .9;
    const settle = played => {
      signal.removeEventListener('abort', cancel);
      resolve(played);
    };
    const cancel = () => {
      speech.cancel();
      settle(false);
    };
    signal.addEventListener('abort', cancel, { once: true });
    utterance.onend = () => settle(true);
    utterance.onerror = () => settle(false);
    speech.speak(utterance);
  });
}

async function speak(text, lang, signal) {
  const speech = window.speechSynthesis;
  const voice = matchingVoice(speech, lang);
  if (signal.aborted || !voice || !window.SpeechSynthesisUtterance) return false;
  const sentences = spokenSentences(text, lang);
  for (const [index, sentence] of sentences.entries()) {
    if (index && !(await waitForSpeechPause(signal))) return false;
    if (!(await speakUtterance(sentence, lang, speech, voice, signal))) return false;
  }
  return sentences.length > 0;
}

function playMedia(player, signal, onPlaying) {
  if (signal.aborted) return false;
  if (player.currentTime) player.currentTime = 0;
  return new Promise(resolve => {
    let settled = false;
    const finish = played => {
      if (settled) return;
      settled = true;
      player.onended = null;
      player.onerror = null;
      player.onplaying = null;
      signal.removeEventListener('abort', cancel);
      resolve(played);
    };
    const cancel = () => {
      player.pause();
      finish(false);
    };
    player.onplaying = onPlaying ?? null;
    player.onended = () => finish(true);
    player.onerror = () => finish(false);
    signal.addEventListener('abort', cancel, { once: true });
    player.play().catch(() => finish(false));
  });
}

async function playClip(player, audio, signal, onPlaying) {
  const { url, revoke } = await clipUrl(audio, signal);
  try {
    if (signal.aborted) return false;
    player.src = url;
    return await playMedia(player, signal, onPlaying);
  } finally {
    if (revoke) URL.revokeObjectURL(url);
  }
}

export function useVocabularyAudio({ audio, term, definition, example, lang, language, id, autoplay, voice, nextId, nextVoice, grammarTask, prepareGrammarAudio, onListen }) {
  const run = useRef(null);
  const player = useRef(null);
  const prefetched = useRef(null);
  const [audioError, setAudioError] = useState('');
  const [audioLoading, setAudioLoading] = useState(false);
  const recording = !grammarTask && vocabularyUrl(language, id, voice);
  const nextRecording = !grammarTask && vocabularyUrl(language, nextId, nextVoice);
  const sequenceUrl = !grammarTask && trainerVoiceUrl(language, id, voice, 'all', false);

  useEffect(() => {
    window.speechSynthesis?.getVoices();
  }, []);
  useEffect(() => {
    setAudioLoading(false);
    return () => run.current?.abort();
  }, [language, id, voice]);

  useEffect(() => {
    if (!recording) return;
    let cancelled = false;
    void recordings.prepare(recording).then(() => {
      if (!cancelled && nextRecording) void recordings.prepare(nextRecording, 'low');
    });
    return () => { cancelled = true; };
  }, [recording, nextRecording]);

  useEffect(() => {
    if (!useLocalVoices || !sequenceUrl || !autoplay) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const clip = fetch(sequenceUrl, { signal: controller.signal })
        .then(response => response.ok ? response.blob() : null)
        .catch(() => null);
      prefetched.current = { url: sequenceUrl, clip };
    }, 150);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      prefetched.current = null;
    };
  }, [sequenceUrl, autoplay]);

  function stop() {
    run.current?.abort();
    setAudioError('');
    setAudioLoading(false);
  }

  async function play(part = 'word') {
    stop();
    const controller = new AbortController();
    const { signal } = controller;
    run.current = controller;

    async function playback(clip, onPlaying) {
      if (!clip || signal.aborted) return false;
      try {
        player.current ??= new Audio();
        return await playClip(player.current, clip, signal, onPlaying);
      } catch {
        return false;
      }
    }

    const markPlaying = () => { if (!signal.aborted) setAudioLoading(false); };
    const url = part === 'all' ? sequenceUrl : trainerVoiceUrl(language, id, voice, part, Boolean(grammarTask));
    if (recording || (grammarTask && recordings && url)) {
      setAudioLoading(part === 'all' ? 'word' : part);
      const started = await recordings.play(recording || url, grammarTask ? 'sentence' : part, signal);
      if (signal.aborted) return;
      if (started) {
        markPlaying();
        return;
      }
    }

    if (url) {
      const pending = prefetched.current?.url === url ? prefetched.current.clip : null;
      if (grammarTask) setAudioLoading(true);
      const played = grammarTask && prepareGrammarAudio
        ? await playMedia(prepareGrammarAudio(url), signal, markPlaying)
        : await playback(pending ? (await pending) ?? url : url, markPlaying);
      if (played || signal.aborted) return;
      if (grammarTask && devVoiceEndpoint) {
        const generated = await playback(trainerVoiceUrl(language, id, voice, part, true, false), markPlaying);
        if (generated || signal.aborted) return;
      }
      markPlaying();
      if (useLocalVoices) {
        setAudioError(part);
        return;
      }
    }

    if (grammarTask) {
      const fragments = part === 'answer' ? [solution(grammarTask)] : grammarPromptParts(grammarTask);
      for (const [index, fragment] of fragments.entries()) {
        if (index && !(await waitForSpeechPause(signal, grammarGapMs))) return;
        if (fragment && !(await speak(fragment, lang, signal))) {
          if (!signal.aborted) setAudioError(part);
          return;
        }
      }
      return;
    }

    markPlaying();
    const texts = { word: term, definition, example };
    async function playText(name) {
      if (signal.aborted) return;
      const text = texts[name];
      if (!text) return;

      let played;
      if (name === 'word') {
        played = await playback(audio) || (!signal.aborted && await speak(text, lang, signal));
      } else {
        played = await speak(text, lang, signal);
        if (!played && !signal.aborted) {
          try {
            const index = await contexts['./decks/' + language + '-context.json']?.();
            const range = index?.clips[id]?.[name === 'definition' ? 0 : 1];
            played = await playback(range && [index.file, ...range]);
          } catch { /* the interface reports unavailable audio below */ }
        }
      }
      if (!played && !signal.aborted) setAudioError(name);
      return played;
    }

    if (part === 'all') {
      let heard = false;
      for (const item of Object.keys(texts)) {
        if (!texts[item]) continue;
        if (heard && !(await waitForSpeechPause(signal))) break;
        heard = (await playText(item)) || heard;
      }
    } else {
      await playText(part);
    }
  }

  const warmUp = recordings && (recording || grammarTask) ? recordings.warmUp : undefined;
  const speaker = (part = 'word') => ({
    onPlay: () => { if (onListen?.() !== false) void play(part); },
    onPrepare: warmUp,
    busy: audioLoading === part,
  });
  return { play, stop, speaker, prepareAnswer: autoplay ? warmUp : undefined, audioError, audioLoading: Boolean(audioLoading) };
}
