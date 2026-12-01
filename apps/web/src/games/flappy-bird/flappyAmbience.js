export const SCENERY_FADE_SECONDS = 1;

const SAMPLE_RATE = 12000;
const LOOP_SECONDS = 16;
const LOOP_OVERLAP = 1800;
const CIRCLE = 2 * Math.PI;

const VOLUME = { valley: 0.045, waterfall: 0.065, gorge: 0.06 };

const BIRD_CALLS = [
  [0.34, 0.13, 1940, 680, 0.48], [0.53, 0.11, 2220, -340, 0.36],
  [2.9, 0.16, 1660, 400, 0.24], [3.14, 0.12, 1870, -420, 0.21],
  [5.55, 0.11, 2490, -590, 0.37], [5.72, 0.11, 2390, -540, 0.34], [5.95, 0.14, 2090, -380, 0.26],
  [9.1, 0.19, 1780, 740, 0.48], [9.36, 0.13, 2180, -280, 0.31],
  [12.4, 0.12, 2330, 330, 0.31], [12.6, 0.13, 2140, -460, 0.29],
  [14.26, 0.17, 1720, 440, 0.22],
];

function makeNoise(region) {
  let seed = 314159;
  let low = 0;
  let mid = 0;

  return (phase) => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    const noise = seed / 0x80000000 - 1;
    low += (noise - low) * 0.035;
    mid += (noise - mid) * 0.32;

    if (region === 'waterfall') {
      const swell = 0.92 + 0.08 * Math.sin(phase * 7) + 0.05 * Math.sin(phase * 11);
      return (0.85 * low + 0.48 * mid) * swell;
    }
    if (region === 'gorge') {
      const gust = 0.25 + 0.66 * (0.5 + 0.5 * Math.sin(phase * 3)) ** 2 + 0.09 * Math.sin(phase * 8);
      return (1.6 * low + 0.22 * mid) * gust;
    }
    return (0.24 * low + 0.09 * mid) * (0.8 + 0.2 * Math.sin(phase * 4));
  };
}

function addBirdCalls(samples) {
  for (const [startTime, duration, frequency, glide, volume] of BIRD_CALLS) {
    const start = Math.round(startTime * SAMPLE_RATE);
    const length = Math.round(duration * SAMPLE_RATE);
    let phase = 0;

    for (let index = 0; index < length; index += 1) {
      const progress = index / length;
      const pitch = frequency + glide * progress + 110 * Math.sin(CIRCLE * progress);
      phase += CIRCLE * pitch / SAMPLE_RATE;
      const envelope = Math.sin(Math.PI * progress) ** 2;
      samples[start + index] += volume * envelope * (Math.sin(phase) + 0.18 * Math.sin(2 * phase));
    }
  }
}

function makeLoop(context, region) {
  const buffer = context.createBuffer(1, LOOP_SECONDS * SAMPLE_RATE, SAMPLE_RATE);
  const samples = buffer.getChannelData(0);
  const noise = makeNoise(region);
  const phaseStep = CIRCLE / samples.length;

  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = noise(index * phaseStep);
  }
  // Blend the continuation of the noise into the start to hide the loop seam.
  for (let index = 0; index < LOOP_OVERLAP; index += 1) {
    const blend = index / LOOP_OVERLAP;
    samples[index] = noise(index * phaseStep) * (1 - blend) + samples[index] * blend;
  }
  if (region === 'valley') addBirdCalls(samples);
  return buffer;
}

export function createFlappyAmbience(context) {
  const buffers = new Map();
  const tracks = new Set();
  let current;

  return {
    playRegion(region, output) {
      if (current?.region === region) return;

      if (!buffers.has(region)) buffers.set(region, makeLoop(context, region));
      const now = context.currentTime;
      const fadeIn = current ? SCENERY_FADE_SECONDS : 0.2;
      if (current) {
        const { gain, source, start, duration, level } = current;
        const currentLevel = level * Math.min(1, (now - start) / duration);
        const fadeEnd = now + SCENERY_FADE_SECONDS;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(currentLevel, now);
        gain.gain.linearRampToValueAtTime(0, fadeEnd);
        source.stop(fadeEnd);
      }

      const source = context.createBufferSource();
      const gain = context.createGain();
      const level = VOLUME[region];
      const track = { source, gain, region, start: now, duration: fadeIn, level };
      source.buffer = buffers.get(region);
      source.loop = true;
      source.connect(gain);
      gain.connect(output);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + fadeIn);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        tracks.delete(track);
      };
      source.start(now);
      tracks.add(track);
      current = track;
    },
    stop() {
      for (const { source, gain } of tracks) {
        source.onended = null;
        source.stop();
        source.disconnect();
        gain.disconnect();
      }
      tracks.clear();
      current = undefined;
    },
  };
}
