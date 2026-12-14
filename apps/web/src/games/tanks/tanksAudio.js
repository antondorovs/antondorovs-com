const MUTE_KEY = 'anton-game-muted:tanks';
const QUIET = 0.0001;

const CUES = {
  shot: [{ wave: 'square', from: 310, to: 105, length: 0.09, gain: 0.105 }],
  enemyShot: [{ wave: 'triangle', from: 220, to: 85, length: 0.08, gain: 0.065 }],
  brick: [{ noise: 'bandpass', from: 1210, to: 420, length: 0.12, gain: 0.18 }],
  impact: [
    { wave: 'triangle', from: 980, to: 430, length: 0.085, gain: 0.09 },
    { noise: 'highpass', from: 1100, to: 800, length: 0.055, gain: 0.10 },
  ],
  clash: [
    { wave: 'square', from: 830, to: 630, length: 0.04, gain: 0.07 },
    { wave: 'triangle', from: 1180, to: 790, delay: 0.04, length: 0.07, gain: 0.08 },
  ],
  explosion: [
    { noise: 'lowpass', from: 2100, to: 135, length: 0.28, gain: 0.25 },
    { wave: 'triangle', from: 148, to: 44, length: 0.22, gain: 0.12 },
  ],
  bonus: [
    { wave: 'triangle', from: 740, length: 0.08, gain: 0.085 },
    { wave: 'square', from: 990, delay: 0.075, length: 0.105, gain: 0.065 },
  ],
  pickup: [
    { wave: 'triangle', from: 520, length: 0.065, gain: 0.10 },
    { wave: 'triangle', from: 780, delay: 0.06, length: 0.075, gain: 0.09 },
    { wave: 'triangle', from: 1040, delay: 0.12, length: 0.12, gain: 0.09 },
  ],
  respawn: [{ wave: 'triangle', from: 224, to: 460, length: 0.18, gain: 0.1 }],
  stage: [
    { wave: 'triangle', from: 392, length: 0.1, gain: 0.09 },
    { wave: 'triangle', from: 523, delay: 0.095, length: 0.13, gain: 0.09 },
    { wave: 'triangle', from: 659, delay: 0.19, length: 0.19, gain: 0.09 },
  ],
  victory: [
    { wave: 'triangle', from: 523, length: 0.15, gain: 0.09 },
    { wave: 'triangle', from: 659, delay: 0.115, length: 0.16, gain: 0.09 },
    { wave: 'triangle', from: 784, delay: 0.23, length: 0.25, gain: 0.1 },
  ],
};

const MOTORS = {
  off: { pitch: 52, cutoff: 190, gain: 0 },
  idle: { pitch: 52, cutoff: 210, gain: 0.045 },
  driving: { pitch: 75, cutoff: 365, gain: 0.075 },
};

export function readTanksMute() {
  try { return window.localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}

export function saveTanksMute(muted) {
  try { window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {
    // The current session can still change its volume.
  }
}

function buildNoise(context) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.32), context.sampleRate);
  const samples = buffer.getChannelData(0);
  let state = 76319;
  for (let index = 0; index < samples.length; index++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    samples[index] = state / 0x80000000 - 1;
  }
  return buffer;
}

function playVoice(context, output, noiseBuffer, voice) {
  const start = context.currentTime + (voice.delay ?? 0);
  const end = start + voice.length;
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(QUIET, start);
  envelope.gain.exponentialRampToValueAtTime(voice.gain, start + 0.005);
  envelope.gain.exponentialRampToValueAtTime(QUIET, end);
  envelope.connect(output);

  const source = voice.noise ? context.createBufferSource() : context.createOscillator();
  let filter;
  if (voice.noise) {
    source.buffer = noiseBuffer;
    filter = context.createBiquadFilter();
    filter.type = voice.noise;
    filter.frequency.setValueAtTime(voice.from, start);
    filter.frequency.exponentialRampToValueAtTime(voice.to, end);
    source.connect(filter);
    filter.connect(envelope);
  } else {
    source.type = voice.wave;
    source.frequency.setValueAtTime(voice.from, start);
    source.frequency.exponentialRampToValueAtTime(voice.to ?? voice.from, end);
    source.connect(envelope);
  }
  source.onended = () => {
    source.disconnect();
    filter?.disconnect();
    envelope.disconnect();
  };
  source.start(start);
  source.stop(end);
}

export function createTanksAudio(muted) {
  let context;
  let output;
  let noise;
  let motor;
  let motorMode = 'off';
  let pendingResume;

  function syncMotor() {
    if (!motor) return;
    const { pitch, cutoff, gain } = MOTORS[motorMode];
    const now = context.currentTime;
    motor.source.frequency.setTargetAtTime(pitch, now, 0.04);
    motor.filter.frequency.setTargetAtTime(cutoff, now, 0.04);
    motor.volume.gain.setTargetAtTime(gain, now, 0.02);
  }

  function prepare() {
    if (muted) return;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      if (!context) {
        context = new AudioContext();
        output = context.createGain();
        output.gain.value = 0.7;
        output.connect(context.destination);
        noise = buildNoise(context);
        const source = context.createOscillator();
        const filter = context.createBiquadFilter();
        const volume = context.createGain();
        source.type = 'square';
        filter.type = 'lowpass';
        volume.gain.value = 0;
        source.connect(filter);
        filter.connect(volume);
        volume.connect(output);
        motor = { source, filter, volume };
        syncMotor();
        source.start();
      }
      if (context.state !== 'running' && !pendingResume) {
        const resume = context.resume().catch(() => {});
        pendingResume = resume;
        resume.then(() => { if (pendingResume === resume) pendingResume = null; });
      }
    } catch {
      // Audio can be unavailable while the game itself remains playable.
    }
  }

  return {
    prepare,
    play(cue) {
      if (muted || !motor || context?.state !== 'running') return;
      for (const voice of CUES[cue]) playVoice(context, output, noise, voice);
    },
    setMotor(mode) {
      if (mode === motorMode) return;
      motorMode = mode;
      syncMotor();
    },
    setMuted(value) {
      muted = value;
      if (!muted) prepare();
      if (output) output.gain.setTargetAtTime(muted ? 0 : 0.7, context.currentTime, 0.015);
    },
    dispose() {
      if (context && context.state !== 'closed') context.close().catch(() => {});
      motorMode = 'off';
      context = output = noise = motor = pendingResume = null;
    },
  };
}
