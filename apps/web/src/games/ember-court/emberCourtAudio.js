const MUTE_KEY = 'anton-game-muted:ember-court';

export function readCourtMute() {
  try { return window.localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}

export function saveCourtMute(muted) {
  try { window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* Storage is optional. */ }
}

const MELODIES = {
  game: [[440, 0, .12], [554, .08, .17]],
  set: [[392, 0, .15], [523, .1, .15], [659, .2, .24]],
  match: [[392, 0, .18], [494, .11, .19], [587, .22, .23], [784, .37, .32], [988, .37, .29]],
  loss: [[349, 0, .16], [262, .13, .22]],
  bonus: [[659, 0, .1], [988, .07, .17]],
};

export function createCourtAudio() {
  let context;
  let output;
  let impact;

  function unlock() {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return;
    try {
      context ??= new Audio();
      if (context.state === 'suspended') void context.resume().catch(() => {});
    } catch { /* A blocked audio context does not interrupt a rally. */ }
  }

  function stop() {
    output?.disconnect();
    output = null;
  }

  function tone(start, frequency, duration, volume) {
    const source = context.createOscillator();
    const envelope = context.createGain();
    source.type = 'sine';
    source.frequency.value = frequency;
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    source.connect(envelope).connect(output);
    source.start(start);
    source.stop(start + duration);
  }

  function bounce(event, now) {
    if (!impact) {
      impact = context.createBuffer(1, Math.floor(context.sampleRate * .085), context.sampleRate);
      const samples = impact.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * Math.exp(-5 * i / samples.length);
    }
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = impact;
    filter.type = 'lowpass';
    filter.frequency.value = event === 'rail' ? 360 : event === 'return' ? 1090 : 780;
    gain.gain.value = event === 'rail' ? .16 : .38;
    source.connect(filter).connect(gain).connect(output);
    source.start(now);
    if (event !== 'rail') tone(now, event === 'return' ? 187 : 152, .08, .24);
  }

  return {
    unlock,
    stop,
    play(event) {
      if (context?.state !== 'running') return;
      if (!MELODIES[event] && !['return', 'hit', 'rail', 'serve'].includes(event)) return;
      if (!output) {
        output = context.createGain();
        output.gain.value = .22;
        output.connect(context.destination);
      }
      const now = context.currentTime;
      if (MELODIES[event]) {
        for (const [frequency, delay, duration] of MELODIES[event]) tone(now + delay, frequency, duration, .48);
      } else {
        bounce(event, now);
      }
    },
    dispose() {
      stop();
      if (context && context.state !== 'closed') void context.close().catch(() => {});
      context = null;
      impact = null;
    },
  };
}
