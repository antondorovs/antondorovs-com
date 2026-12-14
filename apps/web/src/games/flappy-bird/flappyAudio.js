import { createFlappyAmbience } from './flappyAmbience.js';

const MUTE_KEY = 'anton-game-muted:flappy-bird';

const CUES = {
  flap: [{ wave: 'triangle', from: 280, to: 520, duration: 0.075, volume: 0.085 }],
  pass: [{ wave: 'sine', from: 660, to: 820, duration: 0.068, volume: 0.065 }],
  streak: [
    { wave: 'sine', from: 780, duration: 0.12, volume: 0.075 },
    { wave: 'triangle', from: 1180, delay: 0.08, duration: 0.14, volume: 0.09 },
  ],
  crash: [{ wave: 'triangle', from: 172, to: 54, duration: 0.18, volume: 0.13 }],
  feather: [
    { wave: 'sine', from: 880, duration: 0.07, volume: 0.13 },
    { wave: 'sine', from: 1320, delay: 0.055, duration: 0.11, volume: 0.1 },
  ],
  heart: [
    { wave: 'triangle', from: 523.25, duration: 0.1, volume: 0.1 },
    { wave: 'triangle', from: 659.25, delay: 0.065, duration: 0.11, volume: 0.1 },
    { wave: 'sine', from: 783.99, delay: 0.13, duration: 0.18, volume: 0.13 },
  ],
  rescue: [
    { wave: 'triangle', from: 205, to: 82, duration: 0.16, volume: 0.18 },
    { wave: 'sine', from: 392, to: 660, delay: 0.07, duration: 0.25, volume: 0.12 },
  ],
};

export function readFlappyMute() {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveFlappyMute(muted) {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Muting is still available for this session.
  }
}

function playNote(context, output, time, { wave, from, to = from, delay = 0, duration, volume }) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const start = time + delay;
  const end = start + duration;

  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, end);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(envelope);
  envelope.connect(output);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
  oscillator.start(start);
  oscillator.stop(end);
}

export function createFlappyAudio(muted) {
  let context;
  let output;
  let ambience;
  let ambienceRegion;
  let resumePending;
  let queuedFlap = false;

  const silence = () => {
    queuedFlap = false;
    output?.disconnect();
    output = undefined;
    ambience?.stop();
  };

  const syncAmbience = () => {
    if (!output || !ambienceRegion || context.state !== 'running') return;
    try {
      ambience ??= createFlappyAmbience(context);
      ambience.playRegion(ambienceRegion, output);
    } catch {
      // An unavailable background track leaves the game playable.
    }
  };

  const play = (cue) => {
    if (!output) return;
    if (context.state !== 'running') {
      if (cue === 'flap' && resumePending) queuedFlap = true;
      return;
    }
    const now = context.currentTime;
    for (const note of CUES[cue]) playNote(context, output, now, note);
  };

  const prepare = () => {
    if (muted) return;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;

    try {
      context ??= new AudioContext();
      if (!output) {
        output = context.createGain();
        output.connect(context.destination);
      }
      if (context.state === 'running') {
        syncAmbience();
        return;
      }
      if (resumePending) return;

      const pending = context.resume();
      resumePending = pending;
      pending.catch(() => {}).then(() => {
        if (resumePending !== pending) return;
        resumePending = undefined;
        if (queuedFlap) {
          queuedFlap = false;
          play('flap');
        }
        syncAmbience();
      });
    } catch {
      // An unavailable audio device must not interrupt the round.
    }
  };

  return {
    prepare,
    play,
    setAmbienceRegion(region) {
      ambienceRegion = region;
      if (region) syncAmbience();
      else ambience?.stop();
    },
    setMuted(value) {
      muted = value;
      if (muted) silence();
      else prepare();
    },
    dispose() {
      silence();
      resumePending = undefined;
      if (context && context.state !== 'closed') context.close().catch(() => {});
      context = undefined;
      ambience = undefined;
      ambienceRegion = undefined;
    },
  };
}
