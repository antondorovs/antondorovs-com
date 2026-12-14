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

  async function play(part = 'word') {
    stop();
    const controller = new AbortController();
    const { signal } = controller;
    run.current = controller;

    async function playback(clip) {
      if (!clip || signal.aborted) return false;
      try {
        player.current ??= new Audio();
        return await playClip(player.current, clip, signal);
      } catch {
        return false;
      }
    }

    async function playText(name) {
      if (signal.aborted) return;
      const text = name === 'word' ? term : name === 'definition' ? definition : example;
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
    }

    if (part === 'all') {
      for (const item of ['word', 'definition', 'example']) await playText(item);
    } else {
      await playText(part);
    }
  }

  return { play, stop, audioError };
}
