import { useCallback, useEffect, useState } from 'react';
import { useGameSession } from './GameSession.jsx';

// Notes are [frequency, duration, delay, waveform, gain, frequency ramps].
// Each ramp is [seconds after onset, frequency].
const CUES = {
  dino: {
    jump: [[205, .16, 0, 'triangle', .1, [[.065, 470], [.16, 305]]]],
    land: [[114, .065, 0, 'triangle', .035, [[.06, 67]]]],
    pass: [[570, .06, 0, 'sine', .09], [825, .08, .047, 'sine', .08]],
    crash: [[170, .19, 0, 'square', .075, [[.19, 48]]]],
  },
  snake: {
    turn: [[270, .044, 0, 'triangle', .04]],
    fruit: [[630, .095], [840, .12, .068]],
    coin: [[740, .08], [990, .09, .064], [1320, .14, .128]],
    crash: [[188, .21, 0, 'square', .075, [[.21, 49]]]],
    win: [[523, .11], [659, .13, .085], [880, .24, .17]],
  },
  'game-of-life': {
    cell: [[490, .058, 0, 'sine', .055]],
    pattern: [[420, .095], [620, .13, .076]],
    clear: [[290, .1, 0, 'triangle', .05, [[.1, 168]]]],
    start: [[310, .1], [465, .14, .085]],
    cycle: [[520, .052, 0, 'sine', .024]],
    end: [[370, .16], [280, .23, .105]],
  },
  'night-circuit': {
    steer: [[162, .085, 0, 'triangle', .055, [[.075, 255]]]],
    pass: [[450, .07, 0, 'sine', .08], [610, .08, .06, 'sine', .065]],
    battery: [[615, .08], [815, .1, .065], [1040, .14, .13]],
    slowdown: [[1000, .24, 0, 'sine', .095, [[.24, 450]]], [390, .16, .14, 'triangle', .08]],
    shield: [[260, .12, 0, 'triangle', .095, [[.12, 105]]], [690, .1, .04, 'sine', .055]],
    crash: [[145, .28, 0, 'sawtooth', .08, [[.23, 49]]]],
  },
  'prism-foundry': {
    rotate: [[315, .053, 0, 'triangle', .052, [[.05, 480]]]],
    reserve: [[370, .07, 0, 'triangle', .06], [554, .088, .046, 'sine', .062]],
    place: [[155, .097, 0, 'triangle', .095, [[.09, 95]]]],
    clear: [[475, .09], [630, .1, .07], [810, .15, .14]],
    chain: [[510, .085], [680, .09, .065], [910, .1, .13], [1230, .18, .21]],
    crash: [[215, .22, 0, 'square', .075, [[.22, 51]]]],
  },
  'signal-yard': {
    switch: [[315, .052, 0, 'square', .042], [178, .065, .047, 'triangle', .047]],
    dispatch: [[225, .11, 0, 'triangle', .055], [285, .12, .08, 'triangle', .055]],
    dock: [[523, .1], [695, .12, .08], [880, .16, .17]],
    miss: [[284, .12, 0, 'triangle', .095], [159, .18, .09, 'triangle', .095]],
    crash: [[140, .25, 0, 'square', .075, [[.24, 54]]]],
  },
  'lantern-relay': {
    wait: [[310, .055, 0, 'sine', .055], [257, .065, .045, 'sine', .05]],
    gather: [[584, .075, 0, 'sine', .078], [850, .12, .055, 'sine', .06]],
    light: [[392, .13], [587, .16, .09], [784, .26, .18, 'sine', .08]],
    fade: [[423, .18, 0, 'triangle', .065, [[.17, 239]]]],
    hit: [[145, .21, 0, 'square', .07, [[.2, 59]]], [245, .1, .02, 'triangle', .04]],
  },
};

function createPlayer(cues, initiallyMuted) {
  let muted = initiallyMuted;
  let context;
  let output;
  let pending;
  let resuming;
  const lastPlayed = new Map();

  const playNow = (cue) => {
    if (!cue || muted || context?.state !== 'running') return;
    const now = context.currentTime;
    if (now - (lastPlayed.get(cue) ?? -Infinity) < .065) return;
    lastPlayed.set(cue, now);
    if (!output) {
      output = context.createGain();
      output.gain.value = .75;
      output.connect(context.destination);
    }
    for (const [frequency, duration, delay = 0, type = 'triangle', gain = .1, ramps = []] of cues[cue]) {
      const source = context.createOscillator();
      const envelope = context.createGain();
      const start = now + delay;
      source.type = type;
      source.frequency.setValueAtTime(frequency, start);
      for (const [at, value] of ramps) source.frequency.exponentialRampToValueAtTime(value, start + at);
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.exponentialRampToValueAtTime(gain, start + .012);
      envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
      source.connect(envelope).connect(output);
      source.onended = () => { source.disconnect(); envelope.disconnect(); };
      source.start(start);
      source.stop(start + duration);
    }
  };

  const flush = () => {
    const cue = pending;
    pending = undefined;
    playNow(cue);
  };
  const unlock = () => {
    if (muted) return;
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return;
    try {
      context ??= new Audio();
      if (context.state === 'running') flush();
      else if (!resuming) {
        const request = context.resume();
        resuming = request;
        void request.then(() => {
          if (resuming === request) flush();
        }).catch(() => {
          if (resuming === request) pending = undefined;
        }).finally(() => {
          if (resuming === request) resuming = undefined;
        });
      }
    } catch {
      pending = undefined;
    }
  };
  const silence = () => {
    pending = undefined;
    output?.disconnect();
    output = undefined;
  };
  return {
    unlock,
    play(cue) {
      if (muted || !cues[cue]) return;
      pending = cue;
      unlock();
    },
    toggle() {
      muted = !muted;
      if (muted) silence();
      else unlock();
      return muted;
    },
    dispose() {
      silence();
      resuming = undefined;
      lastPlayed.clear();
      if (context && context.state !== 'closed') void context.close().catch(() => {});
      context = undefined;
    },
  };
}

export function useArcadeAudio(gameKey) {
  const key = `anton-game-muted:${gameKey}`;
  const { soundUnlockRef } = useGameSession();
  const [muted, setMuted] = useState(() => {
    try { return window.localStorage.getItem(key) === '1'; } catch { return false; }
  });
  const [player] = useState(() => createPlayer(CUES[gameKey], muted));
  useEffect(() => {
    soundUnlockRef.current = player.unlock;
    return () => {
      soundUnlockRef.current = null;
      player.dispose();
    };
  }, [player, soundUnlockRef]);
  const toggle = useCallback(() => {
    const next = player.toggle();
    setMuted(next);
    try { window.localStorage.setItem(key, next ? '1' : '0'); } catch { /* Storage is optional. */ }
  }, [key, player]);
  return { muted, toggle, play: player.play };
}
