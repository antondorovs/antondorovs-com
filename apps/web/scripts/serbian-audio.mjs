const speechRmsTarget = 0.145;

function frameLevels(samples, frameSize) {
  const levels = [];
  for (let start = 0; start < samples.length; start += frameSize) {
    const end = Math.min(start + frameSize, samples.length);
    let energy = 0;
    for (let index = start; index < end; index += 1) energy += samples[index] ** 2;
    levels.push(Math.sqrt(energy / (end - start)));
  }
  return levels;
}

function muteQuietGaps(samples, levels, frameSize, floor, fade) {
  for (let frame = 0; frame < levels.length;) {
    const first = frame;
    while (frame < levels.length && levels[frame] < floor) frame += 1;
    if (frame === first) {
      frame += 1;
      continue;
    }
    // Leave a frame next to speech on each side and ignore short dips within a phoneme.
    if (frame - first < 4) continue;
    const start = (first + 1) * frameSize;
    const end = Math.min((frame - 1) * frameSize, samples.length);
    for (let index = start; index < end; index += 1) {
      const position = Math.min(1, (index - start) / fade, (end - 1 - index) / fade);
      samples[index] *= 0.5 + 0.5 * Math.cos(Math.PI * position);
    }
  }
}

export function finishSerbianSpeech(samples, sampleRate) {
  const frameSize = Math.round(sampleRate * 0.008);
  const levels = frameLevels(samples, frameSize);
  const sorted = [...levels].sort((a, b) => a - b);
  const foreground = sorted[Math.floor((sorted.length - 1) * 0.9)];
  if (!foreground) return;
  muteQuietGaps(samples, levels, frameSize, foreground * 0.085, Math.round(sampleRate * 0.006));

  // Match the level of speech. Silence must not make an entire phrase louder.
  const active = levels.filter(level => level >= foreground * 0.14);
  const rms = Math.sqrt(active.reduce((energy, level) => energy + level ** 2, 0) / active.length);
  const gain = Math.min(4, speechRmsTarget / rms);
  for (let index = 0; index < samples.length; index += 1) {
    const value = samples[index] * gain;
    const peak = Math.abs(value);
    samples[index] = peak <= 0.78 ? value : Math.sign(value) * (0.78 + 0.18 * Math.tanh((peak - 0.78) / 0.18));
  }
}
