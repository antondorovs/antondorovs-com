const MUTE_KEY = 'anton-game-muted:dino';

export function readDinoMute() {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveDinoMute(muted) {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Sound can still be toggled without storage.
  }
}

function playJump(context, output) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const start = context.currentTime;
  const end = start + .16;
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(205, start);
  oscillator.frequency.exponentialRampToValueAtTime(470, start + .065);
  oscillator.frequency.exponentialRampToValueAtTime(305, end);
  envelope.gain.setValueAtTime(.0001, start);
  envelope.gain.exponentialRampToValueAtTime(.1, start + .012);
  envelope.gain.exponentialRampToValueAtTime(.0001, end);
  oscillator.connect(envelope);
  envelope.connect(output);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
  oscillator.start(start);
  oscillator.stop(end);
}

export function createDinoAudio() {
  let context;
  let output;
  let active = false;
  let queuedJump = false;
  let resumePending;

  const silence = () => {
    queuedJump = false;
    output?.disconnect();
    output = undefined;
  };

  const playQueuedJump = () => {
    if (!active || !queuedJump || context?.state !== 'running') return;
    queuedJump = false;
    if (!output) {
      output = context.createGain();
      output.connect(context.destination);
    }
    playJump(context, output);
  };

  const unlock = () => {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state === 'running') {
        playQueuedJump();
      } else if (!resumePending) {
        const pending = context.resume();
        resumePending = pending;
        void pending.then(() => {
          if (resumePending !== pending) return;
          resumePending = undefined;
          playQueuedJump();
        }).catch(() => {
          if (resumePending === pending) resumePending = undefined;
        });
      }
    } catch {
      // Sound is optional even when Web Audio is unavailable.
    }
  };

  return {
    unlock,
    setActive(value) {
      active = value;
      if (!active) silence();
    },
    jump() {
      if (!active) return;
      queuedJump = true;
      unlock();
    },
    dispose() {
      active = false;
      silence();
      resumePending = undefined;
      if (context && context.state !== 'closed') context.close().catch(() => {});
      context = undefined;
    },
  };
}
