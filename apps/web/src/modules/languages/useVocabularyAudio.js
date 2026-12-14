import { useEffect, useRef, useState } from 'react';

const base = import.meta.env.BASE_URL;
const contexts = import.meta.glob('./decks/*-context.json', { import: 'default' });

async function clipUrl(audio, signal) {
  if (typeof audio === 'string') return { url: audio, revoke: false };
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

function speak(text, lang, signal) {
  const speech = window.speechSynthesis;
  const voice = matchingVoice(speech, lang);
  if (!voice || !window.SpeechSynthesisUtterance) return Promise.resolve(false);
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

async function playClip(player, audio, signal) {
  const { url, revoke } = await clipUrl(audio, signal);
  try {
    if (signal.aborted) return false;
    player.src = url;
    return await new Promise(resolve => {
      const finish = played => {
        player.onended = null;
        player.onerror = null;
        signal.removeEventListener('abort', cancel);
        resolve(played);
      };
      const cancel = () => {
        player.pause();
        finish(false);
      };
      player.onended = () => finish(true);
      player.onerror = () => finish(false);
      signal.addEventListener('abort', cancel, { once: true });
      player.play().catch(() => finish(false));
    });
  } finally {
    if (revoke) URL.revokeObjectURL(url);
  }
}

export function useVocabularyAudio({ audio, term, definition, example, lang, language, id }) {
  const run = useRef(null);
  const player = useRef(null);
  const [audioError, setAudioError] = useState('');

  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return () => run.current?.abort();
  }, []);

  function stop() {
    run.current?.abort();
    setAudioError('');
  }

  async function play(withContext = false) {
    stop();
    const controller = new AbortController();
    const { signal } = controller;
    run.current = controller;
    let wordPlayed = false;
    try {
      if (audio) {
        player.current ??= new Audio();
        wordPlayed = await playClip(player.current, audio, signal);
      }
    } catch { /* a matching browser voice can play the word */ }

    if (!signal.aborted && !wordPlayed) wordPlayed = await speak(term, lang, signal);
    if (signal.aborted) return;
    if (!wordPlayed) setAudioError('word');

    const context = [definition, example].filter(Boolean).join(' ');
    if (!withContext || !context || await speak(context, lang, signal) || signal.aborted) return;
    try {
      const index = await contexts['./decks/' + language + '-context.json']?.();
      const clip = index?.clips[id];
      if (signal.aborted) return;
      if (clip) {
        player.current ??= new Audio();
        if (await playClip(player.current, [index.file, ...clip], signal)) return;
      }
    } catch { /* playback errors are shown below */ }
    if (!signal.aborted && wordPlayed) setAudioError('context');
  }

  return { play, stop, audioError };
}
